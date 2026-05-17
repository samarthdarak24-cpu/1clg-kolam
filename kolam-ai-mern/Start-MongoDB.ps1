# Start MongoDB Server

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Starting MongoDB Server" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Create data directory if it doesn't exist
$dataPath = "C:\data\db"
if (-not (Test-Path $dataPath)) {
    Write-Host "[INFO] Creating MongoDB data directory..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path $dataPath -Force | Out-Null
    Write-Host "[OK] Data directory created: $dataPath" -ForegroundColor Green
}

# Check if MongoDB is already running
$mongoProcess = Get-Process mongod -ErrorAction SilentlyContinue
if ($mongoProcess) {
    Write-Host "[OK] MongoDB is already running!" -ForegroundColor Green
    Write-Host "Process ID: $($mongoProcess.Id)" -ForegroundColor White
    Write-Host "Connection: mongodb://localhost:27017" -ForegroundColor White
    Write-Host ""
    pause
    exit 0
}

# Try to start MongoDB service
Write-Host "[INFO] Attempting to start MongoDB service..." -ForegroundColor Yellow
try {
    Start-Service MongoDB -ErrorAction Stop
    Write-Host "[OK] MongoDB service started successfully!" -ForegroundColor Green
    Write-Host "Connection: mongodb://localhost:27017" -ForegroundColor White
    Write-Host ""
    pause
    exit 0
} catch {
    Write-Host "[INFO] MongoDB service not found. Starting manually..." -ForegroundColor Yellow
}

# Start MongoDB manually
Write-Host "[INFO] Starting MongoDB server..." -ForegroundColor Yellow
$mongoCmd = Get-Command mongod -ErrorAction SilentlyContinue

if ($mongoCmd) {
    Start-Process -FilePath "mongod" -ArgumentList "--dbpath `"$dataPath`"" -WindowStyle Normal
    Start-Sleep -Seconds 3
    
    # Verify MongoDB started
    $mongoProcess = Get-Process mongod -ErrorAction SilentlyContinue
    if ($mongoProcess) {
        Write-Host "[OK] MongoDB is now running!" -ForegroundColor Green
        Write-Host "Process ID: $($mongoProcess.Id)" -ForegroundColor White
        Write-Host "Connection: mongodb://localhost:27017" -ForegroundColor White
        Write-Host ""
        Write-Host "Keep the MongoDB window open while using the app." -ForegroundColor Yellow
    } else {
        Write-Host "[ERROR] Failed to start MongoDB" -ForegroundColor Red
        Write-Host "Please check if MongoDB is installed correctly" -ForegroundColor Yellow
    }
} else {
    Write-Host "[ERROR] MongoDB (mongod) not found in PATH" -ForegroundColor Red
    Write-Host "Please install MongoDB first using Install-MongoDB.ps1" -ForegroundColor Yellow
}

Write-Host ""
pause
