@echo off
echo ========================================================
echo Preparing to deploy to Firebase Hosting...
echo ========================================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js is not installed!
    echo Please download and install it from https://nodejs.org/
    echo.
    pause
    exit /b
)

echo Deploying your site...
call npx firebase-tools deploy --only hosting
pause