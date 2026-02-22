package com.presentia.leave.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.time.LocalDate;

@Document(collection = "leave_requests")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LeaveRequest {

    @Id
    private String id;

    private String employeeId;
    private LeaveType type;
    private LocalDate startDate;
    private LocalDate endDate;
    private int days;
    private String reason;
    private RequestStatus status;
    private Instant appliedOn;
    private String managerComments;

    public enum LeaveType {
        CASUAL, SICK, PRIVILEGE
    }

    public enum RequestStatus {
        PENDING, APPROVED, REJECTED
    }
}
