package com.presentia.attendance.client;

import lombok.Data;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

@Component
public class AuthClient {

    private final WebClient webClient;

    public AuthClient(WebClient.Builder builder) {
        this.webClient = builder.baseUrl("http://auth-service").build();
    }

    public UserInfo getUserInfo(String authHeader) {
        try {
            String token = authHeader != null && authHeader.startsWith("Bearer ")
                    ? authHeader.substring(7)
                    : authHeader;

            ApiResponse<UserInfo> res = webClient.get()
                    .uri("/api/auth/me")
                    .header("Authorization", "Bearer " + token)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<ApiResponse<UserInfo>>() {
                    })
                    .block();

            return res != null && res.getData() != null ? res.getData() : null;
        } catch (Exception e) {
            return null;
        }
    }

    public boolean updateFaceRegistered(String authHeader, boolean faceRegistered) {
        try {
            String token = authHeader != null && authHeader.startsWith("Bearer ")
                    ? authHeader.substring(7)
                    : authHeader;

            UpdateFaceRequest request = new UpdateFaceRequest();
            request.setFaceRegistered(faceRegistered);

            ApiResponse<UserInfo> res = webClient.put()
                    .uri("/api/auth/face-registered")
                    .header("Authorization", "Bearer " + token)
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<ApiResponse<UserInfo>>() {
                    })
                    .block();

            return res != null && res.getData() != null;
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * Internal update (no auth header needed if called between services,
     * though here we call the /internal endpoint).
     */
    public boolean updateFaceStatusInternal(String employeeId, boolean registered) {
        try {
            webClient.put()
                    .uri(uriBuilder -> uriBuilder
                            .path("/api/auth/internal/users/{employeeId}/face-status")
                            .queryParam("registered", registered)
                            .build(employeeId))
                    .retrieve()
                    .toBodilessEntity()
                    .block();
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    @Data
    public static class UserInfo {
        private String id;
        private String email;
        private String employeeId;
        private Boolean faceRegistered;
    }

    @Data
    private static class UpdateFaceRequest {
        private Boolean faceRegistered;
    }

    @Data
    private static class ApiResponse<T> {
        private T data;
    }
}
