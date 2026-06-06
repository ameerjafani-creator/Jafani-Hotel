@echo off
echo Cleaning up old migration guides and Apps Script files...
echo.

del "Code.js" 2>nul
del "*.md" 2>nul
del "FIREBASE_INTEGRATION_EXAMPLES.html" 2>nul
del "SETUP.sh" 2>nul
del "SETUP.bat" 2>nul

echo Cleanup complete! Your folder is now clean.
echo You can now delete this cleanup.bat file as well.
echo.
pause