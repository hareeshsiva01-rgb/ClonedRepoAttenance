package com.presentia.geofence.controller;

import com.presentia.geofence.entity.GeoFenceArea;
import com.presentia.geofence.repository.GeoFenceAreaRepository;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/internal/geofence")
@RequiredArgsConstructor
public class InternalGeofenceController {

    private final GeoFenceAreaRepository areaRepository;

    @PostMapping("/validate")
    public ResponseEntity<ValidationResponse> validate(@RequestBody ValidationRequest request) {
        List<GeoFenceArea> activeAreas = areaRepository.findAll()
                .stream()
                .filter(GeoFenceArea::isActive)
                .collect(Collectors.toList()); // ✅ Java 8 compatible

        for (GeoFenceArea area : activeAreas) {
            double distance = distanceMeters(
                    request.getLatitude(), request.getLongitude(),
                    area.getLatitude(), area.getLongitude());

            if (distance <= area.getRadiusMeters()) {
                ValidationResponse resp = new ValidationResponse();
                resp.setAllowed(true);
                resp.setAreaName(area.getName());
                resp.setMessage("Within geofence");
                return ResponseEntity.ok(resp);
            }
        }

        ValidationResponse resp = new ValidationResponse();
        resp.setAllowed(false);
        resp.setMessage("Outside all configured geofences");
        return ResponseEntity.ok(resp);
    }

    // Haversine formula (approximate) for meters
    private double distanceMeters(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371000;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
                        Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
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
}
