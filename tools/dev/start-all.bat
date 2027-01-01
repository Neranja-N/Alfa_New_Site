@echo off
setlocal
title Alfa Energy Tech - Start All Dev Servers

for %%I in ("%~dp0..\..") do set "ROOT=%%~fI"

echo Starting Alfa Energy Tech local environment...
echo Project root: "%ROOT%"
echo.

start "Alfa MariaDB (3306)" /D "%~dp0" cmd /k call "%~dp0start-db.bat"
timeout /t 3 /nobreak >nul

start "Alfa Laravel API (8000)" /D "%ROOT%\apps\api" cmd /k php artisan serve --host=127.0.0.1 --port=8000
start "Alfa Storefront (3000)" /D "%ROOT%\apps\storefront" cmd /k npm.cmd run dev
start "Alfa Admin Pro (5173)" /D "%ROOT%\apps\admin" cmd /k npm.cmd run dev

echo Started all 4 services in separate windows:
echo   Storefront:  http://localhost:3000
echo   Admin Pro:   http://localhost:5173
echo   Laravel API: http://127.0.0.1:8000
echo   MariaDB:     127.0.0.1:3306
echo.
pause
