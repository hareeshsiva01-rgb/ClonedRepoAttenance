package com.presentia.leave.repository;

import com.presentia.leave.entity.LeaveRequest;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.LocalDate;
import java.util.List;

public interface LeaveRequestRepository extends MongoRepository<LeaveRequest, String> {

    List<LeaveRequest> findByEmployeeIdOrderByAppliedOnDesc(String employeeId);

    List<LeaveRequest> findByEmployeeIdAndStatusOrderByAppliedOnDesc(String employeeId,
            LeaveRequest.RequestStatus status);

    List<LeaveRequest> findByStatusOrderByAppliedOnAsc(LeaveRequest.RequestStatus status);

    List<LeaveRequest> findByEmployeeIdAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
            String employeeId, LeaveRequest.RequestStatus status, LocalDate date1, LocalDate date2);

    List<LeaveRequest> findByStartDateLessThanEqualAndEndDateGreaterThanEqual(LocalDate monthEnd, LocalDate monthStart);
}
