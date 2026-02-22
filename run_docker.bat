@echo off
echo ============================================
echo  Presentia - Start Application
echo ============================================
docker-compose up -d
echo.
echo Application is running!
echo  Frontend:         http://localhost:3000
echo  API Gateway:      http://localhost:8080
echo  Discovery Server: http://localhost:8761
echo ============================================
pause
