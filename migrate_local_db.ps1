# Script to migrate local MongoDB data to Docker container
Write-Host "Migrating local MongoDB data to Docker container..."

# Check if Docker is running
docker info > $null 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Error "Docker is not running. Please start Docker Desktop."
    exit 1
}

# Step 1: Dump local data using a temporary container (connecting to host machine)
Write-Host "`nStep 1: Dumping local MongoDB data..."
Write-Host "Make sure your local MongoDB service is RUNNING on port 27017."
Write-Host "If it's not running, please start it now."
Read-Host -Prompt "Press Enter to continue dumping data (or Ctrl+C to cancel)"

# Use docker to run mongodump against the HOST
# host.docker.internal allows container to access host's localhost
docker run --rm -v ${PWD}/mongo-data-dump:/dump mongo:7 mongodump --uri="mongodb://host.docker.internal:27017" --out=/dump

if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to dump local data. Is your local MongoDB running on port 27017?"
    exit 1
}
Write-Host "Data dumped successfully to ./mongo-data-dump folder."

# Step 2: Stop local MongoDB to free up port 27017 for Docker
Write-Host "`nStep 2: Preparing Docker environment..."
Write-Host "IMPORTANT: You must STOP your local MongoDB service now so Docker can use port 27017."
Write-Host "To stop it: Open Task Manager -> Services -> Right-click MongoDB -> Stop."
Read-Host -Prompt "Press Enter after you have STOPPED your local MongoDB service"

# Step 3: Start Docker containers
Write-Host "`nStep 3: Starting Docker containers..."
# Use the safe run script or docker-compose directly
docker-compose up -d

if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to start Docker containers. Is port 27017 still in use?"
    exit 1
}

# Wait for Mongo container to be ready
Write-Host "Waiting for MongoDB container to initialize (10 seconds)..."
Start-Sleep -Seconds 10

# Step 4: Restore data to Docker container
Write-Host "`nStep 4: Restoring data to Docker container..."

# Copy dump folder into container
docker cp ./mongo-data-dump presentia-mongo:/tmp/mongo-data-dump

# Run restore command inside container
docker exec presentia-mongo mongorestore --drop /tmp/mongo-data-dump

if ($LASTEXITCODE -eq 0) {
    Write-Host "`nSUCCESS! Your local data has been imported into the Docker container."
} else {
    Write-Error "`nFailed to restore data."
}

Write-Host "Cleaning up temporary files..."
docker exec presentia-mongo rm -rf /tmp/mongo-data-dump
Remove-Item -Recurse -Force ./mongo-data-dump

pause
