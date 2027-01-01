@echo off
setlocal EnableDelayedExpansion
title Alfa Energy Tech - Stop All Dev Servers

echo ========================================================
echo   Alfa Energy Tech - Stopping All Local Dev Services
echo ========================================================
echo.

rem 1. Stop Storefront (3000), Admin Pro (5173), and Laravel API (8000)
call :KillPort 3000 "Storefront (Next.js)"
call :KillPort 5173 "Admin Pro (Vite)"
call :KillPort 8000 "Laravel API (PHP)"

rem 2. Gracefully shut down local MariaDB (3306) so InnoDB tables flush cleanly
set "MARIADB_ADMIN=C:\Program Files\MariaDB 13.1\bin\mariadb-admin.exe"
netstat -ano | findstr ":3306 " | findstr "LISTENING" >nul 2>&1
if not errorlevel 1 (
    echo [MariaDB 3306] Attempting graceful shutdown...
    if exist "%MARIADB_ADMIN%" (
        "%MARIADB_ADMIN%" -h 127.0.0.1 -P 3306 -u root -palfa_dev_root shutdown >nul 2>&1
        timeout /t 2 /nobreak >nul
    )
    call :KillPort 3306 "MariaDB"
) else (
    echo [MariaDB 3306] Already stopped.
)

rem 3. Close the 4 terminal windows spawned by start-all.bat
echo.
echo Closing dev terminal windows...
taskkill /FI "WINDOWTITLE eq Alfa Storefront (3000)*" /T /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq Alfa Admin Pro (5173)*" /T /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq Alfa Laravel API (8000)*" /T /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq Alfa MariaDB (3306)*" /T /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq Alfa Energy Tech - MariaDB*" /T /F >nul 2>&1

echo.
echo ========================================================
echo   Port Verification
echo ========================================================
call :CheckPort 3000 "Storefront"
call :CheckPort 5173 "Admin Pro "
call :CheckPort 8000 "LaravelAPI"
call :CheckPort 3306 "MariaDB   "
echo.
echo All Alfa Energy Tech local services have been shut down.
echo.
pause
exit /b 0

:KillPort
set "PORT=%~1"
set "NAME=%~2"
set "FOUND=0"
for /f "tokens=5" %%P in ('netstat -ano ^| findstr ":%PORT% " ^| findstr "LISTENING"') do (
    if not "%%P"=="0" (
        set "FOUND=1"
        echo [%NAME% :%PORT%] Stopping PID %%P...
        taskkill /PID %%P /T /F >nul 2>&1
    )
)
if "!FOUND!"=="0" (
    echo [%NAME% :%PORT%] Not running.
)
exit /b 0

:CheckPort
set "PORT=%~1"
set "NAME=%~2"
netstat -ano | findstr ":%PORT% " | findstr "LISTENING" >nul 2>&1
if errorlevel 1 (
    echo   [OK]   %NAME% - port %PORT% is STOPPED
) else (
    echo   [WARN] %NAME% - port %PORT% is STILL LISTENING
)
exit /b 0
