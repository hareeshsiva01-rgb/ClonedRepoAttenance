package com.presentia.attendance.repository;

import com.presentia.attendance.entity.AttendanceRecord;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceRecordRepository extends MongoRepository<AttendanceRecord, String> {

    Optional<AttendanceRecord> findByEmployeeIdAndDate(String employeeId, LocalDate date);

    boolean existsByEmployeeIdAndDate(String employeeId, LocalDate date);

    List<AttendanceRecord> findByEmployeeIdOrderByDateDesc(String employeeId);

    List<AttendanceRecord> findByEmployeeIdAndDateBetween(String employeeId, LocalDate start, LocalDate end);

    List<AttendanceRecord> findByDate(LocalDate date);

    List<AttendanceRecord> findByDateBetween(LocalDate start, LocalDate end);

    List<AttendanceRecord> findByDateAndCheckInTimeIsNotNullAndCheckOutTimeIsNull(LocalDate date);
}
