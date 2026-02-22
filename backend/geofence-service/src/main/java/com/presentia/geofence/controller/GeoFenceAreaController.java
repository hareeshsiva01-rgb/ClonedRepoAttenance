package com.presentia.geofence.controller;

import com.presentia.geofence.entity.GeoFenceArea;
import com.presentia.geofence.model.ApiResponse;
import com.presentia.geofence.repository.GeoFenceAreaRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/geofence/areas")
@RequiredArgsConstructor
public class GeoFenceAreaController {

    private final GeoFenceAreaRepository repository;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<GeoFenceArea>>> list() {
        return ResponseEntity.ok(ApiResponse.ok(repository.findAll(), "Geo-fence areas"));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<GeoFenceArea>> create(@Valid @RequestBody GeoFenceArea area) {
        area.setId(null);
        GeoFenceArea saved = repository.save(area);
        return ResponseEntity.ok(ApiResponse.ok(saved, "Geo-fence area created"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<GeoFenceArea>> update(@PathVariable String id,
                                                            @Valid @RequestBody GeoFenceArea area) {
        area.setId(id);
        GeoFenceArea saved = repository.save(area);
        return ResponseEntity.ok(ApiResponse.ok(saved, "Geo-fence area updated"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable String id) {
        repository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message("Geo-fence area deleted")
                .build());
    }
}

