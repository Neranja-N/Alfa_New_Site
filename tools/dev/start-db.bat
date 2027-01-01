@echo off
setlocal
title Alfa Energy Tech - MariaDB (127.0.0.1:3306)

for %%I in ("%~dp0..\..") do set "ROOT=%%~fI"
set "DATA=%ROOT%\.dev\mariadb-data"
set "BIN=C:\Program Files\MariaDB 13.1\bin"

if not exist "%BIN%\mariadbd.exe" (
    echo [ERROR] MariaDB not found at: "%BIN%"
    pause
    exit /b 1
)

rem Check if port 3306 is already occupied (e.g. XAMPP MySQL)
netstat -ano | findstr ":3306 " | findstr "LISTENING" >nul
if not errorlevel 1 (
    echo [WARNING] Port 3306 is already in use by another MySQL/MariaDB server!
    echo           If XAMPP MySQL is running, please stop it in XAMPP Control Panel
    echo           so Alfa's local MariaDB database can start on port 3306.
    echo.
    netstat -ano | findstr ":3306 " | findstr "LISTENING"
    pause
    exit /b 1
)

if not exist "%DATA%" (
    echo Initializing local MariaDB data directory...
    mkdir "%DATA%"
    "%BIN%\mariadb-install-db.exe" "--datadir=%DATA%" "--password=alfa_dev_root"
    if errorlevel 1 (
        echo [ERROR] Failed to initialize MariaDB database.
        pause
        exit /b 1
    )
)

echo Starting MariaDB on 127.0.0.1:3306...
echo Data dir: "%DATA%"
echo.
"%BIN%\mariadbd.exe" "--defaults-file=%DATA%\my.ini" --port=3306 --bind-address=127.0.0.1 --max_allowed_packet=256M --console
pause
