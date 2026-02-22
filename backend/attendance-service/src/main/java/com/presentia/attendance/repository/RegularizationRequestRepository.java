package com.presentia.attendance.repository;

import com.presentia.attendance.entity.RegularizationRequest;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface RegularizationRequestRepository extends MongoRepository<RegularizationRequest, String> {

    List<RegularizationRequest> findByStatus(RegularizationRequest.RequestStatus status);
}
