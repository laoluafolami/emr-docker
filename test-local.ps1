# PowerShell script to test local deployment

Write-Host "Starting local Patient EMR test..." -ForegroundColor Green

# Check if Docker is running
try {
    docker --version | Out-Null
    Write-Host "✓ Docker is available" -ForegroundColor Green
} catch {
    Write-Host "✗ Docker is not running. Please start Docker Desktop." -ForegroundColor Red
    exit 1
}

# Build and start services
Write-Host "Building and starting services..." -ForegroundColor Yellow
docker compose up -d --build

# Wait for services to start
Write-Host "Waiting for services to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 30

# Check service status
Write-Host "Checking service status..." -ForegroundColor Yellow
docker compose ps

# Test endpoints
Write-Host "Testing endpoints..." -ForegroundColor Yellow

try {
    $response = Invoke-WebRequest -Uri "http://localhost/health" -UseBasicParsing
    Write-Host "✓ Main health check: $($response.StatusCode)" -ForegroundColor Green
} catch {
    Write-Host "✗ Main health check failed: $($_.Exception.Message)" -ForegroundColor Red
}

try {
    $response = Invoke-WebRequest -Uri "http://localhost" -UseBasicParsing
    Write-Host "✓ Frontend accessible: $($response.StatusCode)" -ForegroundColor Green
} catch {
    Write-Host "✗ Frontend not accessible: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "Local test completed. Check the output above for any issues." -ForegroundColor Green
Write-Host "Access your application at: http://localhost" -ForegroundColor Cyan