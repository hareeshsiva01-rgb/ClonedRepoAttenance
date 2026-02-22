package com.presentia.geofence.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "geofence_areas")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GeoFenceArea {

    @Id
    private String id;

    private String name;
    private double latitude;
    private double longitude;
    private double radiusMeters;
    private String shiftId;
    private boolean active;
}

