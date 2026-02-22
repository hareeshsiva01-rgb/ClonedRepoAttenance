package com.presentia.attendance.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.time.LocalDate;

@Document(collection = "regularization_requests")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RegularizationRequest {

    @Id
    private String id;

    private String employeeId;
    private LocalDate date;
    private String reason;
    private RequestStatus status;
    private String managerComments;
    private Instant createdAt;

    public enum RequestStatus {
        PENDING, APPROVED, REJECTED
    }
}
