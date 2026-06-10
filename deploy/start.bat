@echo off
title DailyProjectManage

echo ============================================
echo    DailyProjectManage  Starting...
echo ============================================
echo.

:: Check Java
where java >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Java not found. Please install JDK 17+
    echo Download: https://adoptium.net/
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('java -version 2^>^&1 ^| findstr /i "version"') do echo [INFO] %%i

:: Check JAR
if not exist "%~dp0daily-project-manage-1.0.0.jar" (
    echo [ERROR] daily-project-manage-1.0.0.jar not found
    echo Please put the jar file in the same folder as this script
    pause
    exit /b 1
)

:: Kill port 5173 if occupied
echo.
echo [CHECK] Port 5173...
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr ":5173 "') do (
    echo [INFO] Port 5173 used by PID %%a - stopping...
    taskkill /f /pid %%a >nul 2>&1
    echo [OK] Port 5173 released
)

:: Use external application.properties if exists
set EXTRA_OPTS=
if exist "%~dp0application.properties" (
    set EXTRA_OPTS=--spring.config.location=file:%~dp0application.properties
    echo [INFO] External application.properties detected, will override internal config
)

:: Start service
echo.
echo [START] Launching service on port 5173...
echo [INFO]  Log file: %~dp0server.log
echo.

start /B "" java -Xms256m -Xmx512m -jar "%~dp0daily-project-manage-1.0.0.jar" %EXTRA_OPTS% > "%~dp0server.log" 2>&1

:: Wait for startup
echo [WAIT] Waiting for service to start (up to 60s)...
set /a cnt=0
:wait_loop
timeout /t 2 /nobreak >nul
set /a cnt+=2
netstat -aon 2>nul | findstr ":5173 " >nul 2>&1
if %errorlevel% equ 0 goto started
if %cnt% geq 60 goto timeout_err
goto wait_loop

:started
echo.
echo [OK]  Service started successfully!
echo [URL] http://localhost:5173
echo [LOG] %~dp0server.log
echo.
pause
exit /b 0

:timeout_err
echo.
echo [WARN] Service did not start within 60s, check server.log
echo [LOG]  %~dp0server.log
echo.
pause
exit /b 1
