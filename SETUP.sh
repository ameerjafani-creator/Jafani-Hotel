#!/bin/bash
# Firebase Migration Setup Script
# Run this after updating firebase-config.js with your credentials

echo "🔥 Firebase Food Delivery App - Migration Setup"
echo "================================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "⚠️  Node.js not found. Installing Firebase CLI requires Node.js"
    echo "📦 Visit: https://nodejs.org/ to install"
else
    echo "✅ Node.js found: $(node -v)"
fi

echo ""
echo "📋 Setup Checklist:"
echo ""
echo "1. Firebase Console Setup:"
echo "   [ ] Create Firebase project at https://console.firebase.google.com"
echo "   [ ] Enable Firestore Database"
echo "   [ ] Enable Storage"
echo "   [ ] Copy Firebase config to firebase-config.js"
echo ""

echo "2. Firestore Configuration:"
echo "   [ ] Create 'menuItems' collection"
echo "   [ ] Create 'branches' collection"
echo "   [ ] Create 'banners' collection"
echo "   [ ] Create 'orders' collection"
echo "   [ ] Create 'users' collection"
echo ""

echo "3. Security Rules:"
echo "   [ ] Copy rules from firestore-rules.txt"
echo "   [ ] Paste into Firebase Console > Firestore > Rules"
echo "   [ ] Click Publish"
echo ""

echo "4. Initialize Data:"
echo "   [ ] Run 'initializeDatabase()' in browser console"
echo "   [ ] Verify collections have data"
echo ""

echo "5. Test Setup:"
echo ""
echo "   Open browser console (F12) and run:"
echo ""
echo "   // Test connection"
echo "   console.log('Firebase Config:', firebaseConfig);"
echo "   console.log('Database:', db);"
echo "   console.log('Storage:', storage);"
echo ""
echo "   // Test Firestore"
echo "   const items = await getMenuItems();"
echo "   console.log('Menu Items:', items);"
echo ""

echo "6. Update HTML Files:"
echo "   [ ] Update index.html to import firebase-config.js"
echo "   [ ] Update index.html to import firebaseAPI.js"
echo "   [ ] Replace google.script.run calls with Firebase functions"
echo "   [ ] Test in browser"
echo ""

echo "7. Deploy:"
echo "   [ ] Upload files to web hosting"
echo "   [ ] Verify Firebase functions work in production"
echo "   [ ] Monitor console for errors"
echo ""

echo "================================================"
echo "For detailed instructions, see:"
echo "  📖 FIREBASE_MIGRATION_GUIDE.md"
echo "  📖 MIGRATION_SUMMARY.md"
echo "  📖 FIREBASE_INTEGRATION_EXAMPLES.html"
echo ""
echo "Good luck! 🚀"
