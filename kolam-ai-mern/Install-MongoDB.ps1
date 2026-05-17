# MongoDB Installation Script for Windows
# Run as Administrator

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  MongoDB Installation for Kolam AI" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if running as Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Write-Host "[WARNING] Not running as Administrator" -ForegroundColor Yellow
    Write-Host "[INFO] Some features may require admin privileges" -ForegroundColor Yellow
    Write-Host ""
}

# Check if MongoDB is already installed
$mongoInstalled = Get-Command mongod -ErrorAction SilentlyContinue
if ($mongoInstalled) {
    Write-Host "[OK] MongoDB is already installed!" -ForegroundColor Green
    mongod --version
    Write-Host ""
    
    $response = Read-Host "MongoDB is installed. Start MongoDB service? (Y/N)"
    if ($response -eq 'Y' -or $response -eq 'y') {
        & "$PSScriptRoot\Start-MongoDB.ps1"
    }
    exit 0
}

Write-Host "[INFO] MongoDB not found. Starting installation..." -ForegroundColor Yellow
Write-Host ""

# Method 1: Try Chocolatey
Write-Host "[METHOD 1] Trying Chocolatey installation..." -ForegroundColor Cyan
$chocoInstalled = Get-Command choco -ErrorAction SilentlyContinue

if ($chocoInstalled) {
    Write-Host "[INFO] Chocolatey found. Installing MongoDB..." -ForegroundColor Yellow
    choco install mongodb -y
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] MongoDB installed via Chocolatey!" -ForegroundColor Green
        & "$PSScriptRoot\Start-MongoDB.ps1"
        exit 0
    }
}

# Method 2: Try winget
Write-Host ""
Write-Host "[METHOD 2] Trying winget installation..." -ForegroundColor Cyan
$wingetInstalled = Get-Command winget -ErrorAction SilentlyContinue

if ($wingetInstalled) {
    Write-Host "[INFO] winget found. Installing MongoDB..." -ForegroundColor Yellow
    winget install MongoDB.Server -e --silent
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] MongoDB installed via winget!" -ForegroundColor Green
        & "$PSScriptRoot\Start-MongoDB.ps1"
        exit 0
    }
}

# Method 3: Manual download instructions
Write-Host ""
Write-Host "[METHOD 3] Manual Installation Required" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Yellow
Write-Host ""
Write-Host "Please install MongoDB manually:" -ForegroundColor White
Write-Host "1. Visit: https://www.mongodb.com/try/download/community" -ForegroundColor White
Write-Host "2. Download MongoDB Community Server for Windows" -ForegroundColor White
Write-Host "3. Run the installer (choose 'Complete' installation)" -ForegroundColor White
Write-Host "4. Check 'Install MongoDB as a Service'" -ForegroundColor White
Write-Host "5. Run this script again after installation" -ForegroundColor White
Write-Host ""

$openBrowser = Read-Host "Open MongoDB download page in browser? (Y/N)"
if ($openBrowser -eq 'Y' -or $openBrowser -eq 'y') {
    Start-Process "https://www.mongodb.com/try/download/community"
}

Write-Host ""
Write-Host "Alternative: Use MongoDB Atlas (Cloud)" -ForegroundColor Cyan
Write-Host "Visit: https://www.mongodb.com/cloud/atlas" -ForegroundColor White
Write-Host ""

pause
exit 1
