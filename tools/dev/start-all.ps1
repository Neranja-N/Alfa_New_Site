# Starts all local Alfa Energy Tech services in separate terminals.
# Usage: powershell -ExecutionPolicy Bypass -File tools/dev/start-all.ps1
$root = Resolve-Path (Join-Path $PSScriptRoot '..\..')

Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-File", (Join-Path $root "tools\dev\start-db.ps1")
Start-Sleep -Seconds 2
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\apps\api'; php artisan serve --host=127.0.0.1 --port=8000"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\apps\storefront'; npm.cmd run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\apps\admin'; npm.cmd run dev"

Write-Host "Started:" -ForegroundColor Green
Write-Host "  Storefront (dev.alfa.lk):   http://localhost:3000"
Write-Host "  Admin Pro  (admin.alfa.lk): http://localhost:5173"
Write-Host "  Laravel API (api.alfa.lk):  http://127.0.0.1:8000"
