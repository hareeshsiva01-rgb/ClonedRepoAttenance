# ============================================================
# Presentia - Full Build & Deploy Script
# ============================================================
# Step 1: Build all Java JARs locally with Maven (fast, no Docker)
# Step 2: Build lightweight Docker images (just copy JARs, very fast)
# Step 3: Start all containers
# ============================================================

$ErrorActionPreference = "Stop"

Write-Host "============================================" -ForegroundColor Cyan
Write-Host " Presentia - Build & Deploy" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# ----- STEP 1: Build JARs with local Maven -----
Write-Host "STEP 1: Building Java JARs with Maven..." -ForegroundColor Yellow
Write-Host "(This uses your local Maven, no Docker needed)"
Write-Host ""

Set-Location backend

mvn clean package -DskipTests
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Maven build failed!" -ForegroundColor Red
    Set-Location ..
    exit 1
}

Set-Location ..
Write-Host ""
Write-Host "Maven build complete!" -ForegroundColor Green
Write-Host ""

# ----- STEP 2: Build Docker images (lightweight) -----
Write-Host "STEP 2: Building Docker images..." -ForegroundColor Yellow
Write-Host "(No compilation - just packaging JARs into containers)"
Write-Host ""

$services = @(
    "discovery-server",
    "gateway-service",
    "auth-service",
    "attendance-service",
    "geofence-service",
    "leave-service",
    "report-service",
    "frontend"
)

foreach ($service in $services) {
    Write-Host "  Packaging $service..." -ForegroundColor Cyan
    docker-compose build $service
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: Docker build failed for $service" -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "All Docker images built!" -ForegroundColor Green
Write-Host ""

# ----- STEP 3: Start containers -----
Write-Host "STEP 3: Starting all containers..." -ForegroundColor Yellow
docker-compose up -d

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host " Application is RUNNING!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Frontend:         http://localhost:3000" -ForegroundColor White
Write-Host "  API Gateway:      http://localhost:8080" -ForegroundColor White
Write-Host "  Discovery Server: http://localhost:8761" -ForegroundColor White
Write-Host ""
