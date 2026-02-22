package com.presentia.geofence.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "location_change_requests")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LocationChangeRequest {

    @Id
    private String id;

    private String employeeId;
    private String newLocation;
    private String reason;
    private String status; // PENDING / APPROVED / REJECTED
    private String comments;
    private Instant createdAt;
}

