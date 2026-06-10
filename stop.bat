@echo off
title DailyProjectManage Stop

echo ============================================
echo    DailyProjectManage Stop
echo ============================================
echo.

for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8091.*LISTENING"') do (
    echo [STOP] Process PID: %%a
    taskkill /f /pid %%a >nul 2>&1
)

echo [DONE] Service stopped
echo.
pause
