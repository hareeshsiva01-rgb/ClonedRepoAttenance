package com.presentia.attendance.client;

import lombok.Data;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import java.time.LocalDate;
import java.util.List;

@Component
public class LeaveClient {

    private final WebClient webClient;

    public LeaveClient(WebClient.Builder builder) {
        this.webClient = builder.baseUrl("http://leave-service").build();
    }

    public boolean isUserOnLeave(String employeeId, LocalDate date) {
        try {
            // In a real scenario, we might have an internal endpoint to check explicitly
            // for a date
            // For now, let's assume we can fetch user's leaves and check locally,
            // or if there is an endpoint like
            // /api/leaves/internal/check?employeeId=...&date=...

            ApiResponse<List<LeaveInfo>> res = webClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/api/leaves/internal/user/{employeeId}")
                            .queryParam("date", date.toString())
                            .build(employeeId))
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<ApiResponse<List<LeaveInfo>>>() {
                    })
                    .block();

            if (res != null && res.getData() != null) {
                return !res.getData().isEmpty(); // If any approved leave covers this date
            }
            return false;
        } catch (Exception e) {
            // Fail-safe: if leave service is down, we might allow clock-in but log a
            // warning
            return false;
        }
    }

    @Data
    public static class LeaveInfo {
        private String id;
        private String employeeId;
        private LocalDate startDate;
        private LocalDate endDate;
        private String status; // APPROVED, PENDING, REJECTED
    }

    @Data
    private static class ApiResponse<T> {
        private boolean success;
        private T data;
    }
}
