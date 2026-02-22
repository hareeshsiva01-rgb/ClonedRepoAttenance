package com.presentia.report.controller;

import com.presentia.report.model.ApiResponse;
import com.presentia.report.service.ReportService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/admin/monthly-summary")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<MonthlySummaryResponse>> getMonthlySummary(
            HttpServletRequest request,
            @RequestParam int year,
            @RequestParam int month) {

        String authHeader = request.getHeader(HttpHeaders.AUTHORIZATION);
        MonthlySummaryResponse response = reportService.getMonthlySummary(authHeader, year, month);
        return ResponseEntity.ok(ApiResponse.ok(response, "Monthly summary"));
    }

    @GetMapping("/admin/department-summary")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DepartmentSummaryWrapper>> getDepartmentSummary(
            HttpServletRequest request,
            @RequestParam int year,
            @RequestParam int month) {

        String authHeader = request.getHeader(HttpHeaders.AUTHORIZATION);
        List<DepartmentSummaryResponse> departments = reportService.getDepartmentSummary(authHeader, year, month);
        DepartmentSummaryWrapper wrapper = new DepartmentSummaryWrapper();
        wrapper.setDepartments(departments);
        return ResponseEntity.ok(ApiResponse.ok(wrapper, "Department summary"));
    }

    @GetMapping("/admin/lop")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<LopWrapper>> getLopReport(
            HttpServletRequest request,
            @RequestParam int year,
            @RequestParam int month) {

        String authHeader = request.getHeader(HttpHeaders.AUTHORIZATION);
        List<LopResponse> employees = reportService.getLopReport(authHeader, year, month);
        LopWrapper wrapper = new LopWrapper();
        wrapper.setEmployees(employees);
        return ResponseEntity.ok(ApiResponse.ok(wrapper, "LOP report"));
    }

    @GetMapping("/export")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<byte[]> export(
            HttpServletRequest request,
            @RequestParam String type,
            @RequestParam(defaultValue = "excel") String format,
            @RequestParam int year,
            @RequestParam int month) {

        String authHeader = request.getHeader(HttpHeaders.AUTHORIZATION);
        byte[] bytes = reportService.exportReport(authHeader, type, format, year, month);
        String contentType = "excel".equalsIgnoreCase(format) || "xlsx".equalsIgnoreCase(format)
                ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                : "application/pdf";
        String ext = "excel".equalsIgnoreCase(format) || "xlsx".equalsIgnoreCase(format) ? "xlsx" : "pdf";
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + type + "-report-" + year + "-" + month + "." + ext + "\"")
                .body(bytes);
    }

    @Data
    public static class MonthlySummaryResponse {
        private int totalEmployees;
        private int totalPresentDays;
        private int totalPresent;
        private int totalAbsentDays;
        private int totalAbsent;
        private int totalLeaveDays;
        private int totalLeave;
        private double avgAttendancePercent;
        private double avgAttendance;
        private int totalLopDays;
        private int totalLOP;
        private int workingDays;
        private int totalManHours;
    }

    @Data
    public static class DepartmentSummaryWrapper {
        private List<DepartmentSummaryResponse> departments;
    }

    @Data
    public static class LopWrapper {
        private List<LopResponse> employees;
    }

    @Data
    public static class DepartmentSummaryResponse {
        private String department;
        private int employees;
        private double attendancePercent;
        private double attendance;
        private int lopDays;
        private int lop;

        public DepartmentSummaryResponse(String department, int employees, double attendancePercent, int lopDays) {
            this.department = department;
            this.employees = employees;
            this.attendancePercent = attendancePercent;
            this.attendance = attendancePercent;
            this.lopDays = lopDays;
            this.lop = lopDays;
        }
    }

    @Data
    public static class LopResponse {
        private String name;
        private String employeeId;
        private String department;
        private int lopDays;
        private double amount;

        public LopResponse(String name, String employeeId, String department, int lopDays, double amount) {
            this.name = name;
            this.employeeId = employeeId;
            this.department = department;
            this.lopDays = lopDays;
            this.amount = amount;
        }
    }
}
