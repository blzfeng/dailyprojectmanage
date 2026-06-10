@echo off
title DailyProjectManage

echo ============================================
echo    DailyProjectManage Start
echo ============================================
echo.

cd /d "%~dp0backend"

:: Check Java
where java >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Java not found. Please install JDK 17+
    echo Download: https://adoptium.net/
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('java -version 2^>^&1 ^| findstr /i "version"') do echo [INFO] %%i

:: Check Maven
where mvn >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Maven not found. Please install Maven 3.6+
    pause
    exit /b 1
)

:: Kill port 8091
echo.
echo [CHECK] Port 8091 ...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8091.*LISTENING"') do (
    echo [INFO] Port 8091 in use by PID %%a - closing...
    taskkill /f /pid %%a >nul 2>&1
    echo [OK] Port 8091 released
)

:: Build and run
echo.
echo [START] Building and launching project...
echo [INFO] First build downloads dependencies, please wait...
echo.

call mvn spring-boot:run

pause
