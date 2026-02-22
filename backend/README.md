## Presentia Backend

This folder contains the Spring Boot microservices backend for the Presentia Attendance Record System.

Services:
- `discovery-server` (Eureka, port 8761)
- `gateway-service` (Spring Cloud Gateway, port 9000)
- `auth-service` (JWT auth, SQL/H2 dev, port 9001)
- `attendance-service` (MongoDB, port 9002)
- `leave-service` (MongoDB, port 9003)
- `report-service` (MongoDB/aggregation, port 9004)
- `geofence-service` (MongoDB, port 9005)

### Prerequisites

- Java 17+
- Maven 3.9+

For full stack (including persistence via Docker):
- Docker + Docker Compose

### Running core services with Maven

From the `backend/` directory:

- **Discovery Server**

```bash
mvn -pl discovery-server spring-boot:run
```

- **Gateway Service**

```bash
mvn -pl gateway-service spring-boot:run
```

- **Auth Service**

```bash
mvn -pl auth-service spring-boot:run
```

Additional services (after they are fully implemented):

```bash
mvn -pl attendance-service spring-boot:run
mvn -pl leave-service spring-boot:run
mvn -pl geofence-service spring-boot:run
mvn -pl report-service spring-boot:run
```

### Run all services (Windows PowerShell)

Use `run-all.ps1` in this directory:

```powershell
cd backend
.\run-all.ps1
```

This will start:
- `discovery-server` on port 8761
- `gateway-service` on port 9000
- `auth-service` on port 9001
- `attendance-service` on port 9002
- `leave-service` on port 9003
- `report-service` on port 9004
- `geofence-service` on port 9005
and is ready for the frontend to call via `http://localhost:9000/api/...`.

### Docker Compose

`docker-compose.yml` (in this folder) defines:
- PostgreSQL
- MongoDB
- All microservices

After building service jars/images you can run:

```bash
cd backend
docker-compose up
```

