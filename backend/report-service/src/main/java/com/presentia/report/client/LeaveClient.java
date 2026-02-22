package com.presentia.report.client;

import lombok.Data;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;

@Component
public class LeaveClient {

    private final WebClient webClient;

    public LeaveClient(WebClient.Builder builder) {
        this.webClient = builder.baseUrl("http://leave-service").build();
    }

    public List<LeaveRequestDto> getAllLeaves(String authHeader, int year, int month) {
        try {
            String token = authHeader != null && authHeader.startsWith("Bearer ") ? authHeader.substring(7) : authHeader;
            ApiResponse<List<LeaveRequestDto>> res = webClient.get()
                    .uri("/api/leaves/admin/all?year={year}&month={month}", year, month)
                    .header("Authorization", "Bearer " + token)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<ApiResponse<List<LeaveRequestDto>>>() {})
                    .block();
            return res != null && res.getData() != null ? res.getData() : java.util.Collections.emptyList();
        } catch (Exception e) {
            return java.util.Collections.emptyList();
        }
    }

    @Data
    public static class LeaveRequestDto {
        private String id;
        private String employeeId;
        private String type;
        private String startDate;
        private String endDate;
        private int days;
        private String status;
    }

    @Data
    private static class ApiResponse<T> {
        private T data;
    }
}
