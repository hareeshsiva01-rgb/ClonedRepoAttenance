package com.presentia.geofence.controller;

import com.presentia.geofence.entity.LocationChangeRequest;
import com.presentia.geofence.model.ApiResponse;
import com.presentia.geofence.repository.LocationChangeRequestRepository;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/geofence/location-requests")
@RequiredArgsConstructor
public class LocationRequestController {

    private final LocationChangeRequestRepository repository;

    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<LocationChangeRequest>> create(Authentication authentication,
            @RequestBody CreateRequest body) {
        String employeeId = body.getEmployeeId(); // from frontend; could also be from token in future
        LocationChangeRequest req = LocationChangeRequest.builder()
                .employeeId(employeeId)
                .newLocation(body.getNewLocation())
                .reason(body.getReason())
                .status("PENDING")
                .createdAt(Instant.now())
                .build();
        LocationChangeRequest saved = repository.save(req);
        return ResponseEntity.ok(ApiResponse.ok(saved, "Location change request created"));
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<List<LocationChangeRequest>>> myRequests(@RequestParam String employeeId) {
        List<LocationChangeRequest> list = repository.findByEmployeeIdOrderByCreatedAtDesc(employeeId);
        return ResponseEntity.ok(ApiResponse.ok(list, "My location change requests"));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('MANAGER','ADMIN')")
    public ResponseEntity<ApiResponse<List<LocationChangeRequest>>> listPending(
            @RequestParam(defaultValue = "PENDING") String status) {
        List<LocationChangeRequest> list = repository.findByStatusOrderByCreatedAtAsc(status);
        return ResponseEntity.ok(ApiResponse.ok(list, "Location change requests"));
    }

    @PostMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('MANAGER','ADMIN')")
    public ResponseEntity<ApiResponse<LocationChangeRequest>> approve(@PathVariable String id,
            @RequestBody(required = false) ActionBody body) {
        LocationChangeRequest req = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Location change request not found"));
        req.setStatus("APPROVED");
        if (body != null && body.getComments() != null) {
            req.setComments(body.getComments());
        }
        LocationChangeRequest saved = repository.save(req);
        return ResponseEntity.ok(ApiResponse.ok(saved, "Location change approved"));
    }

    @PostMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('MANAGER','ADMIN')")
    public ResponseEntity<ApiResponse<LocationChangeRequest>> reject(@PathVariable String id,
            @RequestBody ActionBody body) {
        LocationChangeRequest req = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Location change request not found"));
        req.setStatus("REJECTED");
        req.setComments(body.getComments());
        LocationChangeRequest saved = repository.save(req);
        return ResponseEntity.ok(ApiResponse.ok(saved, "Location change rejected"));
    }

    @Data
    public static class CreateRequest {
        @NotBlank
        private String employeeId;
        @NotBlank
        private String newLocation;
        @NotBlank
        private String reason;
    }

    @Data
    public static class ActionBody {
        private String comments;
    }
}
