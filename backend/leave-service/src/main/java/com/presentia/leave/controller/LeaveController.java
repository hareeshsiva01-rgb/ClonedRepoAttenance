package com.presentia.leave.controller;

import com.presentia.leave.entity.LeaveRequest;
import com.presentia.leave.model.ApiResponse;
import com.presentia.leave.repository.LeaveRequestRepository;
import com.presentia.leave.security.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@RestController
@RequestMapping("/api/leaves")
@RequiredArgsConstructor
public class LeaveController {

    private final LeaveRequestRepository repository;
    private final JwtService jwtService;

    @PostMapping
    @PreAuthorize("hasAnyRole('USER','MANAGER','ADMIN')")
    public ResponseEntity<ApiResponse<LeaveRequest>> create(
            Authentication authentication,
            HttpServletRequest request,
            @Valid @RequestBody CreateLeaveRequest body) {

        String token = extractToken(request);
        String employeeId = jwtService.extractEmployeeId(token);

        int days = (int) ChronoUnit.DAYS.between(body.getStartDate(), body.getEndDate()) + 1;

        LeaveRequest leaveRequest = LeaveRequest.builder()
                .employeeId(employeeId)
                .type(body.getType())
                .startDate(body.getStartDate())
                .endDate(body.getEndDate())
                .days(days)
                .reason(body.getReason())
                .status(LeaveRequest.RequestStatus.PENDING)
                .appliedOn(Instant.now())
                .build();

        LeaveRequest saved = repository.save(leaveRequest);
        return ResponseEntity.ok(ApiResponse.ok(saved, "Leave request submitted"));
    }

    @GetMapping("/me/balance")
    @PreAuthorize("hasAnyRole('USER','MANAGER','ADMIN')")
    public ResponseEntity<ApiResponse<LeaveBalance>> getMyBalance(
            Authentication authentication,
            HttpServletRequest request) {

        String token = extractToken(request);
        String employeeId = jwtService.extractEmployeeId(token);

        // Leave quotas per year
        int casualTotal = 10;
        int sickTotal = 7;
        int privilegeTotal = 5;

        // Count approved leaves this year per type
        List<LeaveRequest> allApproved = repository.findByEmployeeIdAndStatusOrderByAppliedOnDesc(
                employeeId, LeaveRequest.RequestStatus.APPROVED);

        int currentYear = java.time.LocalDate.now().getYear();
        int casualUsed = 0, sickUsed = 0, privilegeUsed = 0;
        for (LeaveRequest leave : allApproved) {
            if (leave.getStartDate() != null && leave.getStartDate().getYear() == currentYear) {
                int d = leave.getDays();
                if (leave.getType() == LeaveRequest.LeaveType.CASUAL)
                    casualUsed += d;
                else if (leave.getType() == LeaveRequest.LeaveType.SICK)
                    sickUsed += d;
                else if (leave.getType() == LeaveRequest.LeaveType.PRIVILEGE)
                    privilegeUsed += d;
            }
        }

        LeaveBalance balance = new LeaveBalance();
        balance.setCasualTotal(casualTotal);
        balance.setCasualUsed(casualUsed);
        balance.setCasualRemaining(Math.max(0, casualTotal - casualUsed));
        balance.setSickTotal(sickTotal);
        balance.setSickUsed(sickUsed);
        balance.setSickRemaining(Math.max(0, sickTotal - sickUsed));
        balance.setPrivilegeTotal(privilegeTotal);
        balance.setPrivilegeUsed(privilegeUsed);
        balance.setPrivilegeRemaining(Math.max(0, privilegeTotal - privilegeUsed));

        return ResponseEntity.ok(ApiResponse.ok(balance, "Leave balance"));
    }

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('USER','MANAGER','ADMIN')")
    public ResponseEntity<ApiResponse<List<LeaveRequest>>> getMyLeaves(
            Authentication authentication,
            HttpServletRequest request,
            @RequestParam(required = false) String status) {

        String token = extractToken(request);
        String employeeId = jwtService.extractEmployeeId(token);

        List<LeaveRequest> leaves;
        if (status != null && !status.equals("ALL")) {
            LeaveRequest.RequestStatus requestStatus = LeaveRequest.RequestStatus.valueOf(status.toUpperCase());
            leaves = repository.findByEmployeeIdAndStatusOrderByAppliedOnDesc(employeeId, requestStatus);
        } else {
            leaves = repository.findByEmployeeIdOrderByAppliedOnDesc(employeeId);
        }

        return ResponseEntity.ok(ApiResponse.ok(leaves, "My leave requests"));
    }

    @GetMapping("/manager/requests")
    @PreAuthorize("hasAnyRole('MANAGER','ADMIN')")
    public ResponseEntity<ApiResponse<List<LeaveRequest>>> getManagerRequests(
            @RequestParam(defaultValue = "PENDING") String status) {

        LeaveRequest.RequestStatus requestStatus = LeaveRequest.RequestStatus.valueOf(status.toUpperCase());
        List<LeaveRequest> requests = repository.findByStatusOrderByAppliedOnAsc(requestStatus);
        return ResponseEntity.ok(ApiResponse.ok(requests, "Leave requests"));
    }

    @PostMapping("/manager/requests/{id}/approve")
    @PreAuthorize("hasAnyRole('MANAGER','ADMIN')")
    public ResponseEntity<ApiResponse<LeaveRequest>> approve(
            @PathVariable String id,
            @RequestBody(required = false) ActionBody body) {

        LeaveRequest request = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));
        request.setStatus(LeaveRequest.RequestStatus.APPROVED);
        if (body != null && body.getComments() != null) {
            request.setManagerComments(body.getComments());
        }
        LeaveRequest saved = repository.save(request);
        return ResponseEntity.ok(ApiResponse.ok(saved, "Leave request approved"));
    }

    @PostMapping("/manager/requests/bulk-approve")
    @PreAuthorize("hasAnyRole('MANAGER','ADMIN')")
    public ResponseEntity<ApiResponse<BulkActionResult>> bulkApprove(@RequestBody BulkActionRequest body) {

        int approved = 0;
        String comments = body.getComments() != null ? body.getComments() : "";
        for (String id : body.getIds()) {
            LeaveRequest req = repository.findById(id).orElse(null);
            if (req != null && req.getStatus() == LeaveRequest.RequestStatus.PENDING) {
                req.setStatus(LeaveRequest.RequestStatus.APPROVED);
                req.setManagerComments(comments);
                repository.save(req);
                approved++;
            }
        }
        BulkActionResult result = new BulkActionResult();
        result.setProcessed(approved);
        result.setTotal(body.getIds().size());
        return ResponseEntity.ok(ApiResponse.ok(result, "Bulk approved: " + approved));
    }

    @PostMapping("/manager/requests/bulk-reject")
    @PreAuthorize("hasAnyRole('MANAGER','ADMIN')")
    public ResponseEntity<ApiResponse<BulkActionResult>> bulkReject(@RequestBody BulkActionRequest body) {

        int rejected = 0;
        String comments = body.getComments() != null ? body.getComments() : "";
        for (String id : body.getIds()) {
            LeaveRequest req = repository.findById(id).orElse(null);
            if (req != null && req.getStatus() == LeaveRequest.RequestStatus.PENDING) {
                req.setStatus(LeaveRequest.RequestStatus.REJECTED);
                req.setManagerComments(comments);
                repository.save(req);
                rejected++;
            }
        }
        BulkActionResult result = new BulkActionResult();
        result.setProcessed(rejected);
        result.setTotal(body.getIds().size());
        return ResponseEntity.ok(ApiResponse.ok(result, "Bulk rejected: " + rejected));
    }

    @PostMapping("/manager/requests/{id}/reject")
    @PreAuthorize("hasAnyRole('MANAGER','ADMIN')")
    public ResponseEntity<ApiResponse<LeaveRequest>> reject(
            @PathVariable String id,
            @RequestBody ActionBody body) {

        LeaveRequest request = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));
        request.setStatus(LeaveRequest.RequestStatus.REJECTED);
        request.setManagerComments(body.getComments());
        LeaveRequest saved = repository.save(request);
        return ResponseEntity.ok(ApiResponse.ok(saved, "Leave request rejected"));
    }

    @GetMapping("/admin/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<LeaveRequest>>> getAdminAllLeaves(
            @RequestParam int year,
            @RequestParam int month) {

        LocalDate monthStart = LocalDate.of(year, month, 1);
        LocalDate monthEnd = monthStart.withDayOfMonth(monthStart.lengthOfMonth());
        List<LeaveRequest> leaves = repository.findByStartDateLessThanEqualAndEndDateGreaterThanEqual(monthEnd,
                monthStart);
        return ResponseEntity.ok(ApiResponse.ok(leaves, "Leave requests"));
    }

    // --- Internal Endpoints ---

    @GetMapping("/internal/user/{employeeId}")
    public ResponseEntity<ApiResponse<List<LeaveRequest>>> checkUserLeaveInternal(
            @PathVariable String employeeId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {

        List<LeaveRequest> leaves = repository
                .findByEmployeeIdAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                        employeeId, LeaveRequest.RequestStatus.APPROVED, date, date);

        return ResponseEntity.ok(ApiResponse.ok(leaves, "Leave status for date " + date));
    }

    private String extractToken(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }
        throw new RuntimeException("No token found");
    }

    @Data
    public static class CreateLeaveRequest {
        @NotBlank
        private LeaveRequest.LeaveType type;
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
        private LocalDate startDate;
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
        private LocalDate endDate;
        @NotBlank
        private String reason;
    }

    @Data
    public static class ActionBody {
        private String comments;
    }

    @Data
    public static class BulkActionRequest {
        private List<String> ids;
        private String comments;
    }

    @Data
    public static class BulkActionResult {
        private int processed;
        private int total;
    }

    @Data
    public static class LeaveBalance {
        private int casualTotal;
        private int casualUsed;
        private int casualRemaining;
        private int sickTotal;
        private int sickUsed;
        private int sickRemaining;
        private int privilegeTotal;
        private int privilegeUsed;
        private int privilegeRemaining;
    }
}
