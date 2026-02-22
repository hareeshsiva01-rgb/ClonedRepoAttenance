# Lightweight Dockerfile - uses pre-built JAR from local Maven build
# Run: mvn package -pl discovery-server -am -DskipTests  (before docker build)
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY discovery-server/target/*.jar app.jar
EXPOSE 8761
ENTRYPOINT ["java", "-jar", "app.jar"]
