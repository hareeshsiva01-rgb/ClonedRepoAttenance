package com.presentia.report.client;

import lombok.Data;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;

@Component
public class AttendanceClient {

    private final WebClient webClient;

    public AttendanceClient(WebClient.Builder builder) {
        this.webClient = builder.baseUrl("http://attendance-service").build();
    }

    public List<AttendanceRecordDto> getRecords(String authHeader, int year, int month) {
        try {
            ApiResponse<List<AttendanceRecordDto>> res = webClient.get()
                    .uri("/api/attendance/admin/records?year={year}&month={month}", year, month)
                    .header("Authorization", "Bearer " + (authHeader != null && authHeader.startsWith("Bearer ") ? authHeader.substring(7) : authHeader))
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<ApiResponse<List<AttendanceRecordDto>>>() {})
                    .block();
            return res != null && res.getData() != null ? res.getData() : java.util.Collections.emptyList();
        } catch (Exception e) {
            return java.util.Collections.emptyList();
        }
    }

    @Data
    public static class AttendanceRecordDto {
        private String id;
        private String employeeId;
        private String date;
        private String checkInTime;
        private String checkOutTime;
        private Long workDurationMinutes;
        private String status;
        private Boolean isLate;
    }

    @Data
    private static class ApiResponse<T> {
        private T data;
    }
}
