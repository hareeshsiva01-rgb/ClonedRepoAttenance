package com.presentia.attendance.repository;

import com.presentia.attendance.entity.Shift;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface ShiftRepository extends MongoRepository<Shift, String> {

    Optional<Shift> findByActiveTrue();
}
