@echo off
REM Firebase Migration Setup Script for Windows
REM Run this after updating firebase-config.js with your credentials

echo.
echo ========================================================
echo  Firebase Food Delivery App - Migration Setup (Windows)
echo ========================================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo WARNING: Node.js not found
    echo Download from: https://nodejs.org/
) else (
    for /f "tokens=*" %%i in ('node -v') do echo Node.js found: %%i
)

echo.
echo SETUP CHECKLIST
echo.
echo 1. Firebase Console Setup:
echo    [ ] Create Firebase project at https://console.firebase.google.com
echo    [ ] Enable Firestore Database
echo    [ ] Enable Storage
echo    [ ] Copy Firebase config to firebase-config.js
echo.

echo 2. Firestore Collections:
echo    [ ] Create 'menuItems' collection
echo    [ ] Create 'branches' collection
echo    [ ] Create 'banners' collection
echo    [ ] Create 'orders' collection
echo    [ ] Create 'users' collection
echo.

echo 3. Security Rules:
echo    [ ] Copy rules from firestore-rules.txt
echo    [ ] Paste into Firebase Console ^> Firestore ^> Rules
echo    [ ] Click Publish
echo.

echo 4. Initialize Database:
echo    [ ] Open index.html in browser
echo    [ ] Open Developer Console (F12)
echo    [ ] Run: await initializeDatabase()
echo    [ ] Verify success message
echo.

echo 5. Test Firebase Functions:
echo    [ ] Run: const items = await getMenuItems()
echo    [ ] Run: const branches = await getBranches()
echo    [ ] Run: const banners = await getBanners()
echo.

echo 6. Update HTML Files:
echo    [ ] Add firebase script tags
echo    [ ] Import firebase-config.js
echo    [ ] Import firebaseAPI.js
echo    [ ] Replace google.script.run with async functions
echo.

echo 7. Deployment:
echo    [ ] Upload to web hosting
echo    [ ] Test all functions
echo    [ ] Monitor browser console
echo.

echo ========================================================
echo DOCUMENTATION:
echo   FIREBASE_MIGRATION_GUIDE.md - Complete setup guide
echo   MIGRATION_SUMMARY.md - Quick reference
echo   FIREBASE_INTEGRATION_EXAMPLES.html - Code examples
echo ========================================================
echo.
echo Setup complete! Press any key to continue...
pause >nul
