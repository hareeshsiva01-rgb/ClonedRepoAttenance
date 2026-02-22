package com.presentia.auth.controller;

import com.presentia.auth.entity.UserEntity;
import com.presentia.auth.model.ApiResponse;
import com.presentia.auth.model.Role;
import com.presentia.auth.model.dto.AuthDtos.*;
import com.presentia.auth.model.dto.AuthDtos.UpdateFaceRegisteredRequest;
import com.presentia.auth.repository.UserRepository;
import com.presentia.auth.security.JwtService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<UserResponse>> register(@Valid @RequestBody RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Email already registered", "EMAIL_EXISTS"));
        }

        String employeeId = generateEmployeeId();
        UserEntity user = UserEntity.builder()
                .name(request.getName())
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(Role.USER)
                .employeeId(employeeId)
                .faceIdStatus("NONE")
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();
        userRepository.save(user);

        String token = jwtService.generateToken(user);
        UserResponse body = toUserResponse(user, token);
        return ResponseEntity.ok(ApiResponse.ok(body, "Registered successfully"));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<UserResponse>> login(@Valid @RequestBody LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));
        SecurityContextHolder.getContext().setAuthentication(authentication);

        UserEntity user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));
        String token = jwtService.generateToken(user);

        UserResponse body = toUserResponse(user, token);
        return ResponseEntity.ok(ApiResponse.ok(body, "Login successful"));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(@RequestBody(required = false) LoginRequest body) {
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message("If this email exists, a reset link has been (mock) sent.")
                .timestamp(Instant.now())
                .build());
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<Void>> resetPassword() {
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message("Password reset flow is stubbed for now.")
                .timestamp(Instant.now())
                .build());
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> me(Principal principal) {
        UserEntity user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        UserResponse body = toUserResponse(user, null);
        return ResponseEntity.ok(ApiResponse.ok(body, "Current user"));
    }

    @PutMapping("/face-registered")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<UserResponse>> updateFaceRegistered(
            Principal principal,
            @RequestBody UpdateFaceRegisteredRequest request) {
        UserEntity user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (request.getFaceRegistered() != null) {
            user.setFaceRegistered(request.getFaceRegistered());
            user.setUpdatedAt(Instant.now());
            userRepository.save(user);
        }

        UserResponse body = toUserResponse(user, null);
        return ResponseEntity.ok(ApiResponse.ok(body, "Face registration status updated"));
    }

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> updateMe(
            Principal principal,
            @Valid @RequestBody UserProfileUpdateRequest request) {
        UserEntity user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (request.getName() != null)
            user.setName(request.getName());
        if (request.getPhone() != null)
            user.setPhone(request.getPhone());
        if (request.getDepartment() != null)
            user.setDepartment(request.getDepartment());
        if (request.getDesignation() != null)
            user.setDesignation(request.getDesignation());

        user.setUpdatedAt(Instant.now());
        userRepository.save(user);

        UserResponse body = toUserResponse(user, null);
        return ResponseEntity.ok(ApiResponse.ok(body, "Profile updated"));
    }

    @PostMapping("/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            Principal principal,
            @Valid @RequestBody ChangePasswordRequest request) {
        UserEntity user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Current password is incorrect", "INVALID_CURRENT_PASSWORD"));
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);

        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message("Password changed successfully")
                .timestamp(Instant.now())
                .build());
    }

    // ===================== FACE-ID ENDPOINTS =====================

    /**
     * User requests Face-ID registration by submitting their face data.
     * Sets status to PENDING, awaiting admin approval.
     */
    @PostMapping("/me/face-id/register")
    public ResponseEntity<ApiResponse<UserResponse>> registerFaceId(
            Principal principal,
            @Valid @RequestBody FaceIdRegisterRequest request) {
        UserEntity user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setFaceIdData(request.getFaceIdData());
        user.setFaceIdStatus("PENDING");
        user.setFaceIdRequestedAt(Instant.now());
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);

        return ResponseEntity
                .ok(ApiResponse.ok(toUserResponse(user, null), "Face ID registration submitted for approval"));
    }

    /**
     * User can check their own Face-ID status.
     */
    @GetMapping("/me/face-id/status")
    public ResponseEntity<ApiResponse<UserResponse>> getFaceIdStatus(Principal principal) {
        UserEntity user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(ApiResponse.ok(toUserResponse(user, null), "Face ID status"));
    }

    /**
     * Admin lists all pending Face-ID registration requests.
     */
    @GetMapping("/admin/face-id/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<UserResponse>>> getPendingFaceIdRequests() {
        List<UserResponse> pending = userRepository.findAll().stream()
                .filter(u -> "PENDING".equals(u.getFaceIdStatus()))
                .map(u -> toUserResponse(u, null))
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.ok(pending, "Pending Face ID requests"));
    }

    /**
     * Admin approves a Face-ID registration request.
     */
    @PostMapping("/admin/face-id/{userId}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<UserResponse>> approveFaceId(@PathVariable String userId) {
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setFaceIdStatus("APPROVED");
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.ok(toUserResponse(user, null), "Face ID approved"));
    }

    /**
     * Admin rejects a Face-ID registration request.
     */
    @PostMapping("/admin/face-id/{userId}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<UserResponse>> rejectFaceId(@PathVariable String userId) {
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setFaceIdStatus("NONE");
        user.setFaceIdData(null);
        user.setFaceIdRequestedAt(null);
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.ok(toUserResponse(user, null), "Face ID rejected"));
    }

    // --- Internal Endpoints (Service-to-Service) ---

    @PutMapping("/internal/users/{employeeId}/face-status")
    public ResponseEntity<ApiResponse<Void>> updateFaceStatusInternal(
            @PathVariable String employeeId,
            @RequestParam boolean registered) {
        UserEntity user = userRepository.findByEmployeeId(employeeId)
                .orElseThrow(() -> new RuntimeException("User not found: " + employeeId));

        user.setFaceRegistered(registered);
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);

        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message("Face status updated internally")
                .timestamp(Instant.now())
                .build());
    }

    // --- Admin user management ---

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<UserResponse>>> listUsers() {
        List<UserResponse> users = userRepository.findAll().stream()
                .map(u -> toUserResponse(u, null))
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.ok(users, "Users"));
    }

    @PostMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<UserResponse>> createUser(@Valid @RequestBody RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Email already registered", "EMAIL_EXISTS"));
        }

        String employeeId = generateEmployeeId();
        UserEntity user = UserEntity.builder()
                .name(request.getName())
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(Role.USER)
                .employeeId(employeeId)
                .faceIdStatus("NONE")
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();
        userRepository.save(user);

        return ResponseEntity.ok(ApiResponse.ok(toUserResponse(user, null), "User created"));
    }

    @PutMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<UserResponse>> updateUser(
            @PathVariable String id,
            @RequestBody UserProfileUpdateRequest request) {
        UserEntity user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (request.getName() != null)
            user.setName(request.getName());
        if (request.getPhone() != null)
            user.setPhone(request.getPhone());
        if (request.getDepartment() != null)
            user.setDepartment(request.getDepartment());
        if (request.getDesignation() != null)
            user.setDesignation(request.getDesignation());

        user.setUpdatedAt(Instant.now());
        userRepository.save(user);

        return ResponseEntity.ok(ApiResponse.ok(toUserResponse(user, null), "User updated"));
    }

    @DeleteMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable String id) {
        userRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message("User deleted")
                .timestamp(Instant.now())
                .build());
    }

    private String generateEmployeeId() {
        long count = userRepository.count() + 1;
        return "EMP" + String.format("%03d", count);
    }

    private UserResponse toUserResponse(UserEntity user, String token) {
        UserResponse dto = new UserResponse();
        dto.setId(user.getId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole());
        dto.setEmployeeId(user.getEmployeeId());
        dto.setDepartment(user.getDepartment());
        dto.setDesignation(user.getDesignation());
        dto.setPhone(user.getPhone());
        dto.setToken(token);
        dto.setFaceIdStatus(user.getFaceIdStatus() != null ? user.getFaceIdStatus() : "NONE");
        dto.setFaceIdRequestedAt(user.getFaceIdRequestedAt());
        dto.setFaceRegistered(user.getFaceRegistered() != null ? user.getFaceRegistered() : false);
        return dto;
    }
}
