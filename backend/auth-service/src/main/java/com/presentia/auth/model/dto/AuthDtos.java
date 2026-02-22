package com.presentia.auth.model.dto;

import com.presentia.auth.model.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.Instant;

public class AuthDtos {

    @Data
    public static class RegisterRequest {
        @NotBlank
        private String name;

        @Email
        @NotBlank
        private String email;

        @NotBlank
        @Size(min = 6)
        private String password;
    }

    @Data
    public static class LoginRequest {
        @Email
        @NotBlank
        private String email;

        @NotBlank
        private String password;
    }

    @Data
    public static class ChangePasswordRequest {
        @NotBlank
        private String currentPassword;
        @NotBlank
        @Size(min = 6)
        private String newPassword;
    }

    @Data
    public static class UserProfileUpdateRequest {
        private String name;
        private String phone;
        private String department;
        private String designation;
        private String language;
        private String timezone;
    }

    @Data
    public static class UserResponse {
        private String id;
        private String name;
        private String email;
        private Role role;
        private String employeeId;
        private String department;
        private String designation;
        private String phone;
        private String token;
        private String faceIdStatus;
        private Instant faceIdRequestedAt;
        private Boolean faceRegistered;
    }

    @Data
    public static class FaceIdRegisterRequest {
        @NotBlank
        private String faceIdData; // Base64-encoded face image/descriptor
    }

    @Data
    public static class UpdateFaceRegisteredRequest {
        private Boolean faceRegistered;
    }
}
