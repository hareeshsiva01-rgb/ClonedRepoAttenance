param(
    [switch]$NoAuth
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Starting Presentia Backend Services" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Set environment variables
$env:MONGO_URI_BASE = "mongodb+srv://bharani:1234@cluster0.1fx68pg.mongodb.net/?retryWrites=true&w=majority"
$env:SECURITY_JWT_SECRET = "cHJlc2VudGlhLXN1cGVyLXNlY3JldC1qd3Qtc2lnbmluZy1rZXk="

# Get script directory
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -Path $scriptDir

function Start-ServiceInWindow {
    param(
        [string]$ModuleName,
        [string]$ServiceName,
        [int]$Port,
        [hashtable]$EnvVars = @{}
    )
    
    Write-Host "Starting $ServiceName on port $Port..." -ForegroundColor Yellow
    
    # Build environment variable string
    $envArgs = @()
    foreach ($key in $EnvVars.Keys) {
        $value = $EnvVars[$key]
        $envArgs += "`$env:$key='$value'"
    }
    
    # Build the command
    $envString = if ($envArgs.Count -gt 0) { $envArgs -join "; " } else { "" }
    $command = if ($envString) {
        "$envString; mvn -pl $ModuleName spring-boot:run"
    } else {
        "mvn -pl $ModuleName spring-boot:run"
    }
    
    # Start in new PowerShell window
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$scriptDir'; $command"
    
    Write-Host "  ✓ $ServiceName started in new window" -ForegroundColor Green
}

# Step 1: Start Discovery Server
Write-Host "Step 1: Starting Discovery Server..." -ForegroundColor Cyan
Start-ServiceInWindow -ModuleName "discovery-server" -ServiceName "Discovery Server" -Port 8761
Write-Host "Waiting for Discovery Server to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 15

# Check if discovery server is up
$discoveryReady = $false
$maxAttempts = 30
$attempt = 0
while (-not $discoveryReady -and $attempt -lt $maxAttempts) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:8761" -TimeoutSec 2 -ErrorAction SilentlyContinue
        if ($response.StatusCode -eq 200) {
            $discoveryReady = $true
            Write-Host "  ✓ Discovery Server is ready!" -ForegroundColor Green
        }
    } catch {
        $attempt++
        Start-Sleep -Seconds 2
    }
}

if (-not $discoveryReady) {
    Write-Host "  ⚠ Warning: Discovery Server may not be ready, but continuing..." -ForegroundColor Yellow
}

Write-Host ""
Start-Sleep -Seconds 3

# Step 2: Start Gateway Service
Write-Host "Step 2: Starting Gateway Service..." -ForegroundColor Cyan
Start-ServiceInWindow -ModuleName "gateway-service" -ServiceName "Gateway Service" -Port 9000
Start-Sleep -Seconds 5

# Step 3: Start Auth Service
if (-not $NoAuth) {
    Write-Host "Step 3: Starting Auth Service..." -ForegroundColor Cyan
    Start-ServiceInWindow -ModuleName "auth-service" -ServiceName "Auth Service" -Port 9001 `
        -EnvVars @{
            SECURITY_JWT_SECRET = $env:SECURITY_JWT_SECRET
        }
    Start-Sleep -Seconds 3
}

# Step 4: Start Geofence Service
Write-Host "Step 4: Starting Geofence Service..." -ForegroundColor Cyan
Start-ServiceInWindow -ModuleName "geofence-service" -ServiceName "Geofence Service" -Port 9005 `
    -EnvVars @{
        MONGO_URI_BASE = $env:MONGO_URI_BASE
        SECURITY_JWT_SECRET = $env:SECURITY_JWT_SECRET
    }
Start-Sleep -Seconds 3

# Step 5: Start Attendance Service
Write-Host "Step 5: Starting Attendance Service..." -ForegroundColor Cyan
Start-ServiceInWindow -ModuleName "attendance-service" -ServiceName "Attendance Service" -Port 9002 `
    -EnvVars @{
        MONGO_URI_BASE = $env:MONGO_URI_BASE
        SECURITY_JWT_SECRET = $env:SECURITY_JWT_SECRET
    }
Start-Sleep -Seconds 3

# Step 6: Start Leave Service
Write-Host "Step 6: Starting Leave Service..." -ForegroundColor Cyan
Start-ServiceInWindow -ModuleName "leave-service" -ServiceName "Leave Service" -Port 9003 `
    -EnvVars @{
        MONGO_URI_BASE = $env:MONGO_URI_BASE
        SECURITY_JWT_SECRET = $env:SECURITY_JWT_SECRET
    }
Start-Sleep -Seconds 3

# Step 7: Start Report Service
Write-Host "Step 7: Starting Report Service..." -ForegroundColor Cyan
Start-ServiceInWindow -ModuleName "report-service" -ServiceName "Report Service" -Port 9004 `
    -EnvVars @{
        MONGO_URI_BASE = $env:MONGO_URI_BASE
        SECURITY_JWT_SECRET = $env:SECURITY_JWT_SECRET
    }

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "All Services Started!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Service URLs:" -ForegroundColor Cyan
Write-Host "  • Discovery Server: http://localhost:8761" -ForegroundColor White
Write-Host "  • Gateway Service:  http://localhost:9000" -ForegroundColor White
Write-Host "  • Auth Service:     http://localhost:9001" -ForegroundColor White
Write-Host "  • Attendance:       http://localhost:9002" -ForegroundColor White
Write-Host "  • Leave:            http://localhost:9003" -ForegroundColor White
Write-Host "  • Report:           http://localhost:9004" -ForegroundColor White
Write-Host "  • Geofence:         http://localhost:9005" -ForegroundColor White
Write-Host ""
Write-Host "Swagger UI:" -ForegroundColor Cyan
Write-Host "  • Gateway:  http://localhost:9000/swagger-ui.html" -ForegroundColor White
Write-Host "  • Auth:     http://localhost:9001/swagger-ui.html" -ForegroundColor White
Write-Host "  • Attendance: http://localhost:9002/swagger-ui.html" -ForegroundColor White
Write-Host ""
Write-Host "Check Eureka Dashboard to verify all services are registered:" -ForegroundColor Yellow
Write-Host "  http://localhost:8761" -ForegroundColor White
Write-Host ""
Write-Host "Note: Each service runs in its own PowerShell window." -ForegroundColor Gray
Write-Host "      Close individual windows to stop specific services." -ForegroundColor Gray
Write-Host ""