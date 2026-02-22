package com.presentia.attendance.service;

import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;

@Service
public class FaceService {

    private static final double SIMILARITY_THRESHOLD = 0.85; // 85% similarity required
    private static final int EMBEDDING_SIZE = 128; // Standard face embedding size

    /**
     * Generate face embedding from base64 image.
     * In production, replace with actual face recognition model (e.g., FaceNet,
     * ArcFace).
     */
    public List<Double> generateEmbedding(String base64Image) {
        try {
            // Decode base64 image
            byte[] imageBytes = Base64.getDecoder().decode(base64Image.replaceFirst("data:image/[^;]+;base64,", ""));
            BufferedImage image = ImageIO.read(new ByteArrayInputStream(imageBytes));

            if (image == null) {
                throw new IllegalArgumentException("Invalid image format");
            }

            // Generate embedding based on image features
            // This is a simplified implementation - replace with actual ML model
            List<Double> embedding = new ArrayList<>();
            int width = image.getWidth();
            int height = image.getHeight();
            long pixelSum = 0;
            int pixelCount = 0;

            // Extract basic features (simplified)
            for (int y = 0; y < height; y += Math.max(1, height / 20)) {
                for (int x = 0; x < width; x += Math.max(1, width / 20)) {
                    int rgb = image.getRGB(x, y);
                    int r = (rgb >> 16) & 0xFF;
                    int g = (rgb >> 8) & 0xFF;
                    int b = rgb & 0xFF;
                    pixelSum += r + g + b;
                    pixelCount++;
                }
            }

            double avgBrightness = pixelCount > 0 ? (double) pixelSum / pixelCount / 765.0 : 0.5;

            // Generate deterministic embedding based on image characteristics
            for (int i = 0; i < EMBEDDING_SIZE; i++) {
                double value = Math.sin((width * height * avgBrightness + i) * 0.1) * 0.5 + 0.5;
                embedding.add(value);
            }

            // Normalize embedding
            double norm = Math.sqrt(embedding.stream().mapToDouble(d -> d * d).sum());
            if (norm > 0) {
                for (int i = 0; i < embedding.size(); i++) {
                    embedding.set(i, embedding.get(i) / norm);
                }
            }

            return embedding;
        } catch (Exception e) {
            throw new IllegalArgumentException("Failed to process image: " + e.getMessage());
        }
    }

    /**
     * Calculate cosine similarity between two embeddings.
     */
    public double calculateSimilarity(List<Double> embedding1, List<Double> embedding2) {
        if (embedding1.size() != embedding2.size()) {
            return 0.0;
        }

        double dotProduct = 0.0;
        double norm1 = 0.0;
        double norm2 = 0.0;

        for (int i = 0; i < embedding1.size(); i++) {
            dotProduct += embedding1.get(i) * embedding2.get(i);
            norm1 += embedding1.get(i) * embedding1.get(i);
            norm2 += embedding2.get(i) * embedding2.get(i);
        }

        double denominator = Math.sqrt(norm1) * Math.sqrt(norm2);
        return denominator > 0 ? dotProduct / denominator : 0.0;
    }

    /**
     * Verify if face matches stored embedding and return confidence.
     */
    public VerificationResult verifyFace(List<Double> storedEmbedding, String newImageBase64) {
        try {
            List<Double> newEmbedding = generateEmbedding(newImageBase64);
            double similarity = calculateSimilarity(storedEmbedding, newEmbedding);

            return new VerificationResult(similarity >= SIMILARITY_THRESHOLD, similarity);
        } catch (Exception e) {
            return new VerificationResult(false, 0.0);
        }
    }

    public record VerificationResult(boolean matched, double confidence) {
    }

    public double getSimilarityThreshold() {
        return SIMILARITY_THRESHOLD;
    }
}
