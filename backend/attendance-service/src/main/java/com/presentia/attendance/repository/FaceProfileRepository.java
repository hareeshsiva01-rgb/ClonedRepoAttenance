package com.presentia.attendance.repository;

import com.presentia.attendance.entity.FaceProfile;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface FaceProfileRepository extends MongoRepository<FaceProfile, String> {
    Optional<FaceProfile> findByEmployeeId(String employeeId);
}
