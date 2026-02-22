package com.presentia.report.client;

import lombok.Data;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;

@Component
public class AuthClient {

    private final WebClient webClient;

    public AuthClient(WebClient.Builder builder) {
        this.webClient = builder.baseUrl("http://auth-service").build();
    }

    public List<UserDto> getUsers(String authHeader) {
        try {
            String token = authHeader != null && authHeader.startsWith("Bearer ") ? authHeader.substring(7) : authHeader;
            ApiResponse<List<UserDto>> res = webClient.get()
                    .uri("/api/auth/users")
                    .header("Authorization", "Bearer " + token)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<ApiResponse<List<UserDto>>>() {})
                    .block();
            return res != null && res.getData() != null ? res.getData() : java.util.Collections.emptyList();
        } catch (Exception e) {
            return java.util.Collections.emptyList();
        }
    }

    @Data
    public static class UserDto {
        private String id;
        private String name;
        private String email;
        private String role;
        private String employeeId;
        private String department;
        private String designation;
    }

    @Data
    private static class ApiResponse<T> {
        private T data;
    }
}
