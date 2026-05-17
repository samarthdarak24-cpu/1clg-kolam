@echo off
color 0A
echo ========================================
echo   KOLAM AI - Quick Start (No MongoDB)
echo ========================================
echo.
echo Starting application WITHOUT MongoDB...
echo (MongoDB is optional - app will work fine without it)
echo.
echo The application will start in a few seconds...
echo.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Press Ctrl+C in this window to stop the servers.
echo.
pause

echo Starting servers...
npm run dev
