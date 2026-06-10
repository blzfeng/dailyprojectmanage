@echo off
title DailyProjectManage Stop

echo ============================================
echo    DailyProjectManage  Stopping...
echo ============================================
echo.

set FOUND=0
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr ":5173 "') do (
    echo [STOP] Killing PID %%a on port 5173...
    taskkill /f /pid %%a >nul 2>&1
    echo [OK]   Stopped
    set FOUND=1
)

if "%FOUND%"=="0" (
    echo [INFO] No service running on port 5173
)

echo.
echo [DONE]
pause
