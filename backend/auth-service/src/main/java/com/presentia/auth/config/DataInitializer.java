package com.presentia.auth.config;

import com.presentia.auth.entity.UserEntity;
import com.presentia.auth.model.Role;
import com.presentia.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;

@Configuration
@RequiredArgsConstructor
public class DataInitializer {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    public CommandLineRunner seedUsers() {
        return args -> {
            seedUser("admin@presentia.com", "Admin@123", "Admin User", Role.ADMIN, "EMP001");
            seedUser("manager@presentia.com", "Manager@123", "Manager User", Role.MANAGER, "EMP002");
            seedUser("user@presentia.com", "User@123", "Regular User", Role.USER, "EMP003");
        };
    }

    private void seedUser(String email, String rawPassword, String name, Role role, String employeeId) {
        if (userRepository.existsByEmail(email)) {
            return;
        }
        UserEntity user = UserEntity.builder()
                .name(name)
                .email(email)
                .passwordHash(passwordEncoder.encode(rawPassword))
                .role(role)
                .employeeId(employeeId)
                .department("Engineering")
                .designation(role == Role.ADMIN ? "Administrator" : role == Role.MANAGER ? "Manager" : "Employee")
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();
        userRepository.save(user);
    }
}
