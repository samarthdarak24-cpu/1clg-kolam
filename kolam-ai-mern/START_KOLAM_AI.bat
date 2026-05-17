@echo off
color 0A
title Kolam AI - MERN Stack Application

cls
echo.
echo  ========================================
echo    KOLAM AI - Pattern Analysis Platform
echo  ========================================
echo.
echo  Starting your application...
echo.
echo  Backend:  http://localhost:5000
echo  Frontend: http://localhost:3000
echo.
echo  ========================================
echo.
echo  Press Ctrl+C to stop the servers
echo.
echo  ========================================
echo.

cd /d "%~dp0"

REM Start the application
npm run dev

pause
