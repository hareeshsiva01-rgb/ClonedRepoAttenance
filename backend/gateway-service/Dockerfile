# Lightweight Dockerfile - uses pre-built JAR from local Maven build
# Run: mvn package -pl gateway-service -am -DskipTests  (before docker build)
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY gateway-service/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
