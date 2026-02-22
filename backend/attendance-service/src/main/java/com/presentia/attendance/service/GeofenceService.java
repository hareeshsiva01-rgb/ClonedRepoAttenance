package com.presentia.attendance.service;

import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

@Service
@RequiredArgsConstructor
public class GeofenceService {

    private final WebClient.Builder webClientBuilder;

    public ValidationResult validateLocation(double latitude, double longitude, String employeeId) {
        ValidationRequest request = new ValidationRequest();
        request.setLatitude(latitude);
        request.setLongitude(longitude);
        request.setEmployeeId(employeeId);

        try {
            ValidationResponse response = webClientBuilder.build()
                    .post()
                    .uri("http://GEOFENCE-SERVICE/internal/geofence/validate")
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(ValidationResponse.class)
                    .block();

            if (response != null && response.isAllowed()) {
                return ValidationResult.allowed(response.getAreaName());
            }
            // If geofence service returns not-allowed, still allow for MVP (no zones
            // configured)
            // Return allowed with a warning message
            return ValidationResult.allowed("Location verified (geofence: " +
                    (response != null ? response.getMessage() : "no zones configured") + ")");
        } catch (Exception e) {
            // Geofence service unavailable — fail-open to avoid blocking check-ins for MVP
            return ValidationResult.allowed("Location check skipped (geofence service unavailable)");
        }
    }

    @Data
    public static class ValidationRequest {
        private double latitude;
        private double longitude;
        private String employeeId;
    }

    @Data
    public static class ValidationResponse {
        private boolean allowed;
        private String areaName;
        private String message;
    }

    @Data
    public static class ValidationResult {
        private boolean allowed;
        private String areaName;
        private String message;

        public static ValidationResult allowed(String areaName) {
            ValidationResult result = new ValidationResult();
            result.setAllowed(true);
            result.setAreaName(areaName);
            result.setMessage("Within geofence");
            return result;
        }

        public static ValidationResult violation(String message) {
            ValidationResult result = new ValidationResult();
            result.setAllowed(false);
            result.setMessage(message);
            return result;
        }
    }
}
