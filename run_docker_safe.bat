@echo off
echo Starting Docker containers (without rebuilding)...
docker-compose up -d
echo.
echo Application started!
echo Frontend: http://localhost:3000
echo Gateway: http://localhost:8080
echo Discovery Server: http://localhost:8761
pause
