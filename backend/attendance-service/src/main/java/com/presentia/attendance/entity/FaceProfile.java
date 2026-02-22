package com.presentia.attendance.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.List;

@Document(collection = "face_profiles")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FaceProfile {

    @Id
    private String id;

    @Indexed(unique = true)
    private String employeeId;

    private List<Double> faceEmbedding; // Normalized embedding vector

    private Instant createdAt;
    private Instant updatedAt;
}
