@echo off
setlocal EnableDelayedExpansion
title Alfa Energy Tech - Secure Live Publish

for %%I in ("%~dp0..\..") do set "ROOT=%%~fI"
cd /d "%ROOT%"

echo ============================================================
echo   Alfa Energy Tech - Secure Live Deployment (origin/main)
echo ============================================================
echo   Repository: %ROOT%
echo.

rem 1. Verify Git & current branch is main
git rev-parse --is-inside-work-tree >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Not inside a Git repository.
    pause
    exit /b 1
)

for /f "delims=" %%B in ('git rev-parse --abbrev-ref HEAD') do set "BRANCH=%%B"
if /I not "%BRANCH%"=="main" (
    echo [BLOCKED] Current branch is "%BRANCH%". Live publish is only allowed from "main".
    pause
    exit /b 1
)

rem 2. Check for unpublished local changes or unpushed commits
set "HAS_CHANGES=0"
for /f "delims=" %%S in ('git status --porcelain') do set "HAS_CHANGES=1"

set "AHEAD=0"
for /f "delims=" %%A in ('git rev-list --count origin/main..HEAD 2^>nul') do set "AHEAD=%%A"

if "%HAS_CHANGES%"=="0" if "%AHEAD%"=="0" (
    echo [OK] Everything is already published and up to date with origin/main.
    echo.
    pause
    exit /b 0
)

echo [Step 1/5] Pending local changes:
echo ------------------------------------------------------------
git status --short
if not "%AHEAD%"=="0" (
    echo.
    echo   + %AHEAD% local commits waiting to be pushed to origin/main.
)
echo ------------------------------------------------------------
echo.

rem 3. Security Scan: block secrets, private keys, or .env files before committing
echo [Step 2/5] Running Security and Secret Leak Scan...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ErrorActionPreference='Stop';" ^
  "$files = @(git ls-files --modified --others --exclude-standard);" ^
  "$bad = @();" ^
  "$patterns = @(('GOC'+'SPX-'),('BEGIN '+'PRIVATE KEY'),('BEGIN RSA '+'PRIVATE KEY'),('AIza'+'Sy'),('sk_'+'live_'),('gh'+'p_'));" ^
  "foreach ($f in $files) {" ^
  "  if ($f -match '(^|/|\\)\.env($|\.)' -or $f -match 'client_secret.*\.json$') { $bad += ('FORBIDDEN FILE: ' + $f); continue }" ^
  "  if ((Test-Path -LiteralPath $f -PathType Leaf) -and ($f -notmatch '\.(png|jpg|jpeg|webp|gif|mp4|pdf|ico|woff2?)$')) {" ^
  "    foreach ($p in $patterns) {" ^
  "      if (Select-String -LiteralPath $f -Pattern $p -SimpleMatch -Quiet) { $bad += ('SECRET PATTERN [' + $p + '] in ' + $f) }" ^
  "    }" ^
  "  }" ^
  "}" ^
  "if ($bad.Count -gt 0) { Write-Host '[SECURITY BLOCKED]' -ForegroundColor Red; $bad | ForEach-Object { Write-Host ('  - ' + $_) -ForegroundColor Red }; exit 1 }" ^
  "Write-Host '  [PASS] Zero secrets or .env files detected.' -ForegroundColor Green"

if errorlevel 1 (
    echo.
    echo [ABORTED] Publish blocked by security check. Remove secrets before publishing.
    pause
    exit /b 1
)

rem 4. Pre-Flight Code Validation (PHP syntax + Storefront & Admin TypeScript)
echo.
echo [Step 3/5] Running Pre-Flight Code Validation...

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$phpFiles = @(git ls-files --modified --others --exclude-standard | Where-Object { $_ -like '*.php' -and (Test-Path -LiteralPath $_) });" ^
  "foreach ($pf in $phpFiles) { $out = php -l $pf 2>&1; if ($LASTEXITCODE -ne 0) { Write-Host $out -ForegroundColor Red; exit 1 } }" ^
  "Write-Host ('  [PASS] PHP lint passed (' + $phpFiles.Count + ' changed PHP file(s)).') -ForegroundColor Green"

if errorlevel 1 (
    echo [ABORTED] PHP syntax error detected. Fix before publishing.
    pause
    exit /b 1
)

echo   Checking Storefront TypeScript...
pushd "%ROOT%\apps\storefront"
call npx.cmd tsc --noEmit
if errorlevel 1 (
    popd
    echo [ABORTED] Storefront TypeScript check failed. Fix errors before publishing.
    pause
    exit /b 1
)
popd
echo   [PASS] Storefront TypeScript clean.

echo   Checking Admin Pro TypeScript...
pushd "%ROOT%\apps\admin"
call npx.cmd tsc --noEmit
if errorlevel 1 (
    popd
    echo [ABORTED] Admin Pro TypeScript check failed. Fix errors before publishing.
    pause
    exit /b 1
)
popd
echo   [PASS] Admin Pro TypeScript clean.

rem 5. Confirmation & Commit Message
echo.
echo [Step 4/5] Confirmation
if "%HAS_CHANGES%"=="1" (
    set /p "COMMIT_MSG=Enter publish summary (press Enter for automatic timestamp): "
    if "!COMMIT_MSG!"=="" (
        for /f "delims=" %%T in ('powershell -NoProfile -Command "Get-Date -Format 'yyyy-MM-dd HH:mm'"') do set "NOW_TS=%%T"
        set "COMMIT_MSG=chore: publish live site updates (!NOW_TS!)"
    )
)

echo.
set /p "CONFIRM=Type YES to publish these changes LIVE to origin/main: "
if /I not "%CONFIRM%"=="YES" (
    echo.
    echo [CANCELLED] Nothing was committed or pushed.
    pause
    exit /b 0
)

rem 6. Stage, Double-Check Staged Files, Commit, Rebase & Push
echo.
echo [Step 5/5] Publishing to origin/main...

if "%HAS_CHANGES%"=="1" (
    git add -A

    rem Final safety guard against any staged .env or secret JSON
    git diff --cached --name-only | findstr /R /I "\.env client_secret" >nul 2>&1
    if not errorlevel 1 (
        git reset >nul 2>&1
        echo [ABORTED] A .env or client_secret file was staged. Unstaged everything safely.
        pause
        exit /b 1
    )

    git commit -m "!COMMIT_MSG!"
    if errorlevel 1 (
        echo [ERROR] Git commit failed.
        pause
        exit /b 1
    )
)

echo Syncing with origin/main (rebase)...
git pull --rebase origin main
if errorlevel 1 (
    echo [ERROR] Rebase conflict or network issue while syncing with origin/main.
    echo         Resolve conflicts before retrying.
    pause
    exit /b 1
)

echo Pushing to origin/main...
git push origin main
if errorlevel 1 (
    echo [ERROR] Git push failed. Check your network or GitHub credentials.
    pause
    exit /b 1
)

echo.
echo ============================================================
echo   LIVE PUBLISH SUCCESSFUL!
echo ============================================================
echo   GitHub Actions CI and Hostinger Deploy:
echo     https://github.com/Neranja-N/Alfa_New_Site/actions
echo.
echo   Live Environments (updates propagate in ~1-2 minutes):
echo     Storefront:  https://new.alfa.lk
echo     Admin Pro:   https://admin.alfa.lk
echo     API:         https://api.alfa.lk
echo ============================================================
echo.
pause
exit /b 0
