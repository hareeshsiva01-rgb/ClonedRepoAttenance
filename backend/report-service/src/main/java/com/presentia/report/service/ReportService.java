package com.presentia.report.service;

import com.presentia.report.client.AttendanceClient;
import com.presentia.report.client.AuthClient;
import com.presentia.report.client.LeaveClient;
import com.presentia.report.controller.ReportController.DepartmentSummaryResponse;
import com.presentia.report.controller.ReportController.LopResponse;
import com.presentia.report.controller.ReportController.MonthlySummaryResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final AttendanceClient attendanceClient;
    private final LeaveClient leaveClient;
    private final AuthClient authClient;
    private final ExportService exportService;

    public MonthlySummaryResponse getMonthlySummary(String authHeader, int year, int month) {
        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.withDayOfMonth(start.lengthOfMonth());
        int workingDays = (int) java.time.temporal.ChronoUnit.DAYS.between(start, end) + 1;

        List<AttendanceClient.AttendanceRecordDto> records = attendanceClient.getRecords(authHeader, year, month);
        List<LeaveClient.LeaveRequestDto> leaves = leaveClient.getAllLeaves(authHeader, year, month);
        List<AuthClient.UserDto> users = authClient.getUsers(authHeader);

        Map<String, String> empDept = users.stream()
                .collect(Collectors.toMap(AuthClient.UserDto::getEmployeeId, u -> u.getDepartment() != null ? u.getDepartment() : "Unassigned", (a, b) -> a));

        long totalPresentDays = records.stream()
                .filter(r -> "PRESENT".equals(r.getStatus()) || "LATE".equals(r.getStatus()))
                .count();
        long totalLeaveDays = leaves.stream()
                .filter(l -> "APPROVED".equals(l.getStatus()))
                .mapToInt(LeaveClient.LeaveRequestDto::getDays)
                .sum();
        long totalAbsentDays = 0;
        long totalLopDays = 0;
        int empCount = (int) users.stream().filter(u -> u.getEmployeeId() != null).count();

        for (AuthClient.UserDto user : users) {
            String empId = user.getEmployeeId();
            if (empId == null) continue;
            long presentForEmp = records.stream()
                    .filter(r -> empId.equals(r.getEmployeeId()) && ("PRESENT".equals(r.getStatus()) || "LATE".equals(r.getStatus())))
                    .count();
            long leaveForEmp = leaves.stream()
                    .filter(l -> empId.equals(l.getEmployeeId()) && "APPROVED".equals(l.getStatus()))
                    .mapToInt(LeaveClient.LeaveRequestDto::getDays)
                    .sum();
            long absentForEmp = workingDays - presentForEmp - leaveForEmp;
            if (absentForEmp > 0) {
                totalAbsentDays += absentForEmp;
                totalLopDays += absentForEmp;
            }
        }

        long totalManHours = records.stream()
                .filter(r -> r.getWorkDurationMinutes() != null)
                .mapToLong(AttendanceClient.AttendanceRecordDto::getWorkDurationMinutes)
                .sum() / 60;

        double avgAttendancePercent = empCount > 0 && workingDays > 0
                ? (totalPresentDays * 100.0) / (empCount * workingDays)
                : 0.0;

        MonthlySummaryResponse res = new MonthlySummaryResponse();
        res.setTotalEmployees(empCount);
        res.setTotalPresentDays((int) totalPresentDays);
        res.setTotalPresent((int) totalPresentDays);
        res.setTotalAbsentDays((int) totalAbsentDays);
        res.setTotalAbsent((int) totalAbsentDays);
        res.setTotalLeaveDays((int) totalLeaveDays);
        res.setTotalLeave((int) totalLeaveDays);
        res.setAvgAttendancePercent(avgAttendancePercent);
        res.setAvgAttendance(avgAttendancePercent);
        res.setTotalLopDays((int) totalLopDays);
        res.setTotalLOP((int) totalLopDays);
        res.setWorkingDays(workingDays);
        res.setTotalManHours((int) totalManHours);
        return res;
    }

    public List<DepartmentSummaryResponse> getDepartmentSummary(String authHeader, int year, int month) {
        MonthlySummaryResponse monthly = getMonthlySummary(authHeader, year, month);
        List<AttendanceClient.AttendanceRecordDto> records = attendanceClient.getRecords(authHeader, year, month);
        List<LeaveClient.LeaveRequestDto> leaves = leaveClient.getAllLeaves(authHeader, year, month);
        List<AuthClient.UserDto> users = authClient.getUsers(authHeader);

        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.withDayOfMonth(start.lengthOfMonth());
        int workingDays = (int) java.time.temporal.ChronoUnit.DAYS.between(start, end) + 1;

        Map<String, List<AuthClient.UserDto>> byDept = users.stream()
                .filter(u -> u.getEmployeeId() != null)
                .collect(Collectors.groupingBy(u -> u.getDepartment() != null ? u.getDepartment() : "Unassigned"));

        List<DepartmentSummaryResponse> result = new ArrayList<>();
        for (Map.Entry<String, List<AuthClient.UserDto>> e : byDept.entrySet()) {
            String dept = e.getKey();
            List<AuthClient.UserDto> emps = e.getValue();
            int deptSize = emps.size();
            long presentDays = 0;
            long leaveDays = 0;
            int lopDays = 0;
            for (AuthClient.UserDto u : emps) {
                String empId = u.getEmployeeId();
                long p = records.stream().filter(r -> empId.equals(r.getEmployeeId()) && ("PRESENT".equals(r.getStatus()) || "LATE".equals(r.getStatus()))).count();
                long l = leaves.stream().filter(lev -> empId.equals(lev.getEmployeeId()) && "APPROVED".equals(lev.getStatus())).mapToInt(LeaveClient.LeaveRequestDto::getDays).sum();
                presentDays += p;
                leaveDays += l;
                long absent = workingDays - p - l;
                if (absent > 0) lopDays += (int) absent;
            }
            double pct = (deptSize * workingDays) > 0 ? (presentDays * 100.0) / (deptSize * workingDays) : 0;
            result.add(new DepartmentSummaryResponse(dept, deptSize, pct, lopDays));
        }
        return result;
    }

    public List<LopResponse> getLopReport(String authHeader, int year, int month) {
        List<AttendanceClient.AttendanceRecordDto> records = attendanceClient.getRecords(authHeader, year, month);
        List<LeaveClient.LeaveRequestDto> leaves = leaveClient.getAllLeaves(authHeader, year, month);
        List<AuthClient.UserDto> users = authClient.getUsers(authHeader);

        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.withDayOfMonth(start.lengthOfMonth());
        int workingDays = (int) java.time.temporal.ChronoUnit.DAYS.between(start, end) + 1;

        Map<String, AuthClient.UserDto> userMap = users.stream()
                .filter(u -> u.getEmployeeId() != null)
                .collect(Collectors.toMap(AuthClient.UserDto::getEmployeeId, u -> u, (a, b) -> a));

        List<LopResponse> result = new ArrayList<>();
        for (AuthClient.UserDto u : users) {
            String empId = u.getEmployeeId();
            if (empId == null) continue;
            long present = records.stream().filter(r -> empId.equals(r.getEmployeeId()) && ("PRESENT".equals(r.getStatus()) || "LATE".equals(r.getStatus()))).count();
            long leave = leaves.stream().filter(l -> empId.equals(l.getEmployeeId()) && "APPROVED".equals(l.getStatus())).mapToInt(LeaveClient.LeaveRequestDto::getDays).sum();
            int lop = (int) (workingDays - present - leave);
            if (lop > 0) {
                double amount = lop * 500.0;
                result.add(new LopResponse(u.getName(), empId, u.getDepartment() != null ? u.getDepartment() : "Unassigned", lop, amount));
            }
        }
        return result;
    }

    public byte[] exportReport(String authHeader, String type, String format, int year, int month) {
        if ("pdf".equalsIgnoreCase(format)) {
            return exportService.exportPdf(this, authHeader, year, month, type);
        }
        return exportService.exportExcel(this, authHeader, year, month, type);
    }
}
