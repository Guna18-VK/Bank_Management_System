@echo off
echo Starting Bank Management System...
title Bank Management System Setup

echo.
echo ========================================
echo Starting Backend API Server (Port 3000)...
echo ========================================
start "Backend Server" cmd /k "cd backend && echo Starting Node.js backend... && node server.js"

echo.
echo ========================================
echo Starting Frontend UI (Port 8080)...
echo ========================================
start "Frontend Web Server" cmd /k "cd frontend && echo Starting local web server... && npx --yes http-server -p 8080 -c-1 -o"

echo.
echo Servers have been launched in separate windows!
echo Please check the new terminal windows that popped up.
echo Ensure your MySQL Database (XAMPP usually) is running!
echo.
pause
