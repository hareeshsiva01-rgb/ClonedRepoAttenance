# Lightweight Dockerfile - uses pre-built JAR from local Maven build
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY auth-service/target/*.jar app.jar
EXPOSE 8081
ENTRYPOINT ["java", "-jar", "app.jar"]
