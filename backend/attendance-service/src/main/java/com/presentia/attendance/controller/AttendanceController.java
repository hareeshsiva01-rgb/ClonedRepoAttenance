package com.presentia.attendance.controller;

import com.presentia.attendance.entity.AttendanceRecord;
import com.presentia.attendance.entity.Holiday;
import com.presentia.attendance.entity.Shift;
import com.presentia.attendance.model.ApiResponse;
import com.presentia.attendance.repository.HolidayRepository;
import com.presentia.attendance.repository.ShiftRepository;
import com.presentia.attendance.security.JwtService;
import com.presentia.attendance.service.AttendanceService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;
    private final JwtService jwtService;
    private final ShiftRepository shiftRepository;
    private final HolidayRepository holidayRepository;

    @PostMapping("/clock-in")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<AttendanceRecord>> clockIn(
            HttpServletRequest request,
            @Valid @RequestBody ClockInRequest body) {

        String employeeId = jwtService.extractEmployeeId(extractToken(request));

        try {
            AttendanceRecord record = attendanceService.clockIn(
                    employeeId,
                    body.getFaceImageBase64(),
                    body.getLatitude(),
                    body.getLongitude(),
                    body.getLocationAddress());
            return ResponseEntity.ok(ApiResponse.ok(record, "Clock-in successful"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage(), "CLOCK_IN_FAILED"));
        }
    }

    @PostMapping("/clock-out")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<AttendanceRecord>> clockOut(HttpServletRequest request) {
        String employeeId = jwtService.extractEmployeeId(extractToken(request));

        try {
            AttendanceRecord record = attendanceService.clockOut(employeeId);
            return ResponseEntity.ok(ApiResponse.ok(record, "Clock-out successful"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage(), "CLOCK_OUT_FAILED"));
        }
    }

    @GetMapping("/history")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<AttendanceService.AttendanceHistoryResponse>> getHistory(
            HttpServletRequest request) {
        String employeeId = jwtService.extractEmployeeId(extractToken(request));
        AttendanceService.AttendanceHistoryResponse history = attendanceService.getHistory(employeeId);
        return ResponseEntity.ok(ApiResponse.ok(history, "Attendance history fetched"));
    }

    @GetMapping("/me/today")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<AttendanceRecord>> getTodayStatus(HttpServletRequest request) {
        String employeeId = jwtService.extractEmployeeId(extractToken(request));
        AttendanceRecord record = attendanceService.getTodayStatus(employeeId);
        return ResponseEntity.ok(ApiResponse.ok(record, "Today's status fetched"));
    }

    @GetMapping("/calendar")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<AttendanceService.CalendarResponse>> getCalendar(
            HttpServletRequest request,
            @RequestParam int year,
            @RequestParam int month) {
        String employeeId = jwtService.extractEmployeeId(extractToken(request));
        AttendanceService.CalendarResponse calendar = attendanceService.getCalendar(employeeId, year, month);
        return ResponseEntity.ok(ApiResponse.ok(calendar, "Calendar data fetched"));
    }

    // --- Shift & Holiday Management (Simplified for now) ---

    @GetMapping("/shifts")
    public ResponseEntity<ApiResponse<List<Shift>>> listShifts() {
        return ResponseEntity.ok(ApiResponse.ok(shiftRepository.findAll(), "Shifts fetched"));
    }

    @GetMapping("/holidays")
    public ResponseEntity<ApiResponse<List<Holiday>>> listHolidays() {
        return ResponseEntity.ok(ApiResponse.ok(holidayRepository.findAll(), "Holidays fetched"));
    }

    private String extractToken(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }
        return null;
    }

    @Data
    public static class ClockInRequest {
        @jakarta.validation.constraints.NotBlank
        private String faceImageBase64;
        private Double latitude;
        private Double longitude;
        private String locationAddress;
    }
}
