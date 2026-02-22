# Docker Containerization Setup

## Overview
The application is fully containerized using Docker and Docker Compose.
It includes all backend microservices, the frontend (served via Nginx), and a MongoDB instance.

## Prerequisites
- Docker Desktop installed and running.
- At least 8-16GB RAM allocated to Docker (recommended for building java projects).

## How to Run
1. **Ensure Docker Desktop is running.** If it crashed during a previous attempt, restart it.
2. **Build the Application**:
   Running `docker-compose build` might crash Docker due to high resource usage (building 8 services in parallel).
   Instead, use the included sequential build script:
   ```powershell
   .\build_sequential.ps1
   ```
   This builds each service one by one, which is safer.

3. **Start the Application**:
   Once built, start the containers:
   ```powershell
   .\run_docker.bat
   ```
   Or manually:
   ```bash
   docker-compose up -d
   ```

## Services
- **Frontend**: http://localhost:3000
- **Gateway**: http://localhost:8080
- **Discovery Server**: http://localhost:8761
- **MongoDB**: localhost:27017

## Troubleshooting
- **Docker Crash**: If Docker crashes during build, restart Docker Desktop and use `.\build_sequential.ps1`.
- **Backend Startup Failure**: Check logs with `docker-compose logs <service-name>`. Services depend on Discovery Server and MongoDB, so give them a minute to initialize.
