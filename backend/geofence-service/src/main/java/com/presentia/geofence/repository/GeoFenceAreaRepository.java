package com.presentia.geofence.repository;

import com.presentia.geofence.entity.GeoFenceArea;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface GeoFenceAreaRepository extends MongoRepository<GeoFenceArea, String> {
}

