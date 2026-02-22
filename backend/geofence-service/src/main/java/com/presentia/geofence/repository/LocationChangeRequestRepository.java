package com.presentia.geofence.repository;

import com.presentia.geofence.entity.LocationChangeRequest;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface LocationChangeRequestRepository extends MongoRepository<LocationChangeRequest, String> {

    List<LocationChangeRequest> findByEmployeeIdOrderByCreatedAtDesc(String employeeId);

    List<LocationChangeRequest> findByStatusOrderByCreatedAtAsc(String status);
}

