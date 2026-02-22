package com.presentia.auth.entity;

import com.presentia.auth.model.Role;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Document(collection = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserEntity {

    @Id
    private String id;

    private String name;

    @Indexed(unique = true)
    private String email;

    private String passwordHash;

    private Role role;

    @Indexed(unique = true)
    private String employeeId;

    private String phone;
    private String department;
    private String designation;

    // Face-ID biometric fields
    private String faceIdData; // Base64-encoded face descriptor/image
    private String faceIdStatus; // NONE | PENDING | APPROVED
    private Instant faceIdRequestedAt; // When registration was requested
    private Boolean faceRegistered; // Whether face is registered in attendance-service

    private Instant createdAt;
    private Instant updatedAt;
}
