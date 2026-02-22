# Lightweight Dockerfile - uses pre-built JAR from local Maven build
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY attendance-service/target/*.jar app.jar
EXPOSE 8082
ENTRYPOINT ["java", "-jar", "app.jar"]
