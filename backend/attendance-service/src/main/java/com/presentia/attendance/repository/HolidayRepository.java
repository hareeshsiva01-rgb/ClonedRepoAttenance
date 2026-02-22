package com.presentia.attendance.repository;

import com.presentia.attendance.entity.Holiday;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.LocalDate;
import java.util.Optional;

public interface HolidayRepository extends MongoRepository<Holiday, String> {

    Optional<Holiday> findByDate(LocalDate date);
}
