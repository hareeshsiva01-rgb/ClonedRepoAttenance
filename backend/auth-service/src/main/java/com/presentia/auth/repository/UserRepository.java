package com.presentia.auth.repository;

import com.presentia.auth.entity.UserEntity;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface UserRepository extends MongoRepository<UserEntity, String> {

    Optional<UserEntity> findByEmail(String email);

    Optional<UserEntity> findByEmployeeId(String employeeId);

    boolean existsByEmail(String email);
}
