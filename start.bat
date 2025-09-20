@echo off
echo Starting Assessment Management System...
echo.

echo Installing backend dependencies...
call npm install
if %errorlevel% neq 0 (
    echo Failed to install backend dependencies
    pause
    exit /b 1
)

echo.
echo Installing frontend dependencies...
cd client
call npm install
if %errorlevel% neq 0 (
    echo Failed to install frontend dependencies
    pause
    exit /b 1
)
cd ..

echo.
echo Starting development servers...
echo Backend will run on http://localhost:3001
echo Frontend will run on http://localhost:3000
echo.

start "Backend Server" cmd /k "npm run server:dev"
timeout /t 3 /nobreak > nul
start "Frontend Server" cmd /k "cd client && npm start"

echo.
echo Both servers are starting...
echo Check the opened command windows for any errors.
echo.
echo Press any key to exit this window...
pause > nul
