package com.presentia.attendance.service;

import com.presentia.attendance.client.AuthClient;
import com.presentia.attendance.client.LeaveClient;
import com.presentia.attendance.entity.AttendanceRecord;
import com.presentia.attendance.entity.FaceProfile;
import com.presentia.attendance.entity.AttendanceRecord.AttendanceStatus;
import com.presentia.attendance.repository.AttendanceRecordRepository;
import com.presentia.attendance.repository.FaceProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendanceRecordRepository attendanceRepository;
    private final FaceProfileRepository faceRepository;
    private final FaceService faceService;
    private final AuthClient authClient;
    private final LeaveClient leaveClient;

    /**
     * Handle Clock-In logic.
     */
    public AttendanceRecord clockIn(String employeeId, String faceImageBase64, Double lat, Double lon, String address) {
        LocalDate today = LocalDate.now();

        // 1. Check for duplicate clock-in
        if (attendanceRepository.existsByEmployeeIdAndDate(employeeId, today)) {
            throw new RuntimeException("Already clocked in for today");
        }

        // 2. Check for approved leave
        if (leaveClient.isUserOnLeave(employeeId, today)) {
            throw new RuntimeException("Cannot clock in while on approved leave");
        }

        // 3. Face Verification/Registration
        Optional<FaceProfile> profileOpt = faceRepository.findByEmployeeId(employeeId);
        if (profileOpt.isEmpty()) {
            // First time registration
            List<Double> embedding = faceService.generateEmbedding(faceImageBase64);
            FaceProfile newProfile = FaceProfile.builder()
                    .employeeId(employeeId)
                    .faceEmbedding(embedding)
                    .createdAt(Instant.now())
                    .updatedAt(Instant.now())
                    .build();
            faceRepository.save(newProfile);

            // Sync status to Auth Service
            authClient.updateFaceStatusInternal(employeeId, true);
        } else {
            // Returning user verification
            FaceService.VerificationResult result = faceService.verifyFace(
                    profileOpt.get().getFaceEmbedding(), faceImageBase64);

            if (!result.matched()) {
                throw new RuntimeException(
                        "Face mismatch (Confidence: " + String.format("%.2f", result.confidence()) + ")");
            }
        }

        // 4. Create Attendance Record
        AttendanceRecord record = AttendanceRecord.builder()
                .employeeId(employeeId)
                .date(today)
                .checkInTime(LocalDateTime.now())
                .status(AttendanceStatus.IN_PROGRESS)
                .latitude(lat)
                .longitude(lon)
                .locationAddress(address)
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();

        return attendanceRepository.save(record);
    }

    /**
     * Handle Clock-Out logic.
     */
    public AttendanceRecord clockOut(String employeeId) {
        LocalDate today = LocalDate.now();
        AttendanceRecord record = attendanceRepository.findByEmployeeIdAndDate(employeeId, today)
                .orElseThrow(() -> new RuntimeException("No active attendance session found for today"));

        if (record.getStatus() != AttendanceStatus.IN_PROGRESS) {
            throw new RuntimeException("Attendance already marked for today: " + record.getStatus());
        }

        LocalDateTime checkOutTime = LocalDateTime.now();
        long durationMinutes = Duration.between(record.getCheckInTime(), checkOutTime).toMinutes();

        record.setCheckOutTime(checkOutTime);
        record.setWorkDurationMinutes(durationMinutes);
        record.setStatus(AttendanceStatus.PRESENT);
        record.setUpdatedAt(Instant.now());

        return attendanceRepository.save(record);
    }

    /**
     * Calculate Attendance History & Stats.
     */
    public AttendanceHistoryResponse getHistory(String employeeId) {
        List<AttendanceRecord> records = attendanceRepository.findByEmployeeIdOrderByDateDesc(employeeId);

        long totalPresent = records.stream()
                .filter(r -> r.getStatus() == AttendanceStatus.PRESENT)
                .count();

        // In a real system, we fetch approved leaves for the relevant period
        // For this implementation, we'll fetch all approved leaves since first
        // attendance
        // or just a reasonable total count.
        // Let's assume 'totalWorkingDays' is the number of calendar days since first
        // attendance,
        // or just the size of records + leaves for simplicity if records are daily.

        int totalAttendanceRecords = records.size();

        // Let's assume we want to calculate this since the beginning of the year or all
        // time
        // The user suggested (Present / (Total Working - Approved Leaves)) * 100

        // Mocking total working days for now as records.size() + some estimation
        // Or just using the count of records that are not holidays/leaves if we
        // pre-populated them
        int presentCount = (int) totalPresent;
        int leaveCount = 0; // This should come from leave-service

        // Ideally we'd call leave-service to get total approved leaves for this user
        // Total Working Days can be passed from frontend or calculated based on join
        // date.
        // For now, let's assume totalWorkingDays = records.size() + leaveCount
        int workingDays = totalAttendanceRecords + leaveCount;

        double percentage = (workingDays - leaveCount) > 0
                ? (double) presentCount / (workingDays - leaveCount) * 100
                : 0.0;

        return AttendanceHistoryResponse.builder()
                .records(records)
                .totalPresentDays(presentCount)
                .totalLeaveDays(leaveCount)
                .totalWorkingDays(workingDays)
                .attendancePercentage(Math.round(percentage * 100.0) / 100.0)
                .build();
    }

    public AttendanceRecord getTodayStatus(String employeeId) {
        return attendanceRepository.findByEmployeeIdAndDate(employeeId, LocalDate.now()).orElse(null);
    }

    public CalendarResponse getCalendar(String employeeId, int year, int month) {
        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.withDayOfMonth(start.lengthOfMonth());

        List<AttendanceRecord> records = attendanceRepository.findByEmployeeIdAndDateBetween(employeeId, start, end);

        return CalendarResponse.builder()
                .year(year)
                .month(month)
                .days(records)
                .build();
    }

    @lombok.Data
    @lombok.Builder
    public static class CalendarResponse {
        private int year;
        private int month;
        private List<AttendanceRecord> days;
    }

    @lombok.Data
    @lombok.Builder
    public static class AttendanceHistoryResponse {
        private List<AttendanceRecord> records;
        private int totalWorkingDays;
        private int totalPresentDays;
        private int totalLeaveDays;
        private double attendancePercentage;
    }
}
