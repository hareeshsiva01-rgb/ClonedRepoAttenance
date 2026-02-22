package com.presentia.attendance.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Document(collection = "attendance_records")
@CompoundIndex(name = "employee_date_idx", def = "{'employeeId': 1, 'date': 1}", unique = true)
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceRecord {

    @Id
    private String id;

    private String employeeId;
    private LocalDate date;
    private LocalDateTime checkInTime;
    private LocalDateTime checkOutTime;
    private Long workDurationMinutes;
    private AttendanceStatus status;
    private boolean isLate;
    private Double latitude;
    private Double longitude;
    private String locationAddress;
    private List<String> verifiedBy; // ["FACE", "LOCATION"]
    private Instant createdAt;
    private Instant updatedAt;

    public enum AttendanceStatus {
        PRESENT, LATE, ABSENT, LEAVE, HOLIDAY, IN_PROGRESS
    }
}
