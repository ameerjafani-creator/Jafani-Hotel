# Firebase Migration - Quick Start (30 Minutes)

## Prerequisites
- Google account for Firebase
- All HTML files and JS files from this folder
- Modern web browser

## Step 1: Create Firebase Project (5 min)

1. Go to https://console.firebase.google.com
2. Click **Create a project**
3. Enter name: `food-delivery`
4. Click **Create project**
5. Wait for project to be created

## Step 2: Get Firebase Config (5 min)

1. In Firebase Console, click **Settings** ⚙️ (top left)
2. Click **Project Settings**
3. Under "Your apps", click **Web** icon
4. If no web app, click **Add app** → **Web**
5. Copy the entire `firebaseConfig` object
6. Paste into `firebase-config.js`, replacing the placeholder values

Your `firebase-config.js` should look like:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "food-delivery-abc12.firebaseapp.com",
  projectId: "food-delivery-abc12",
  storageBucket: "food-delivery-abc12.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123def456"
};
```

## Step 3: Enable Firestore (3 min)

1. In Firebase Console, go to **Build** → **Firestore Database**
2. Click **Create Database**
3. Select **Production mode**
4. Choose region closest to you
5. Click **Create**

## Step 4: Enable Storage (2 min)

1. Go to **Build** → **Storage**
2. Click **Get Started**
3. Start in **Production mode**
4. Click **Done**

## Step 5: Update Security Rules (3 min)

1. In Firebase Console, go to **Firestore** → **Rules**
2. Clear existing rules
3. Copy and paste rules from `firestore-rules.txt`
4. Click **Publish**

## Step 6: Create Collections (5 min)

1. In Firestore, click **+ Start collection**
2. Create collection named: `menuItems`
3. Click **Auto-ID** then **Save**
4. Click **Add field**
5. Add sample fields (name, price, category)
6. Repeat for: `branches`, `banners`, `orders`, `users`

## Step 7: Test Connection (2 min)

1. Open `index.html` in browser
2. Press `F12` to open Developer Console
3. Run this command:
```javascript
await initializeDatabase()
```

4. You should see: `Database initialized successfully`

## Step 8: Load Sample Data (2 min)

In browser console, run:
```javascript
// Initialize default users
await initializeDefaultUsers()

// Get menu items
const items = await getMenuItems()
console.log('Items:', items)
```

## Step 9: Update HTML Files (5 min)

For each HTML file (index.html, dashboard.html, kitchen.html, rider.html):

1. Add after `<head>`:
```html
<!-- Firebase Scripts -->
<script src="https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js"></script>
<script src="https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js"></script>
<script src="https://www.gstatic.com/firebasejs/9.23.0/firebase-storage.js"></script>
<script src="https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js"></script>
```

2. Before closing `</body>`:
```html
<script src="firebase-config.js"></script>
<script src="firebaseAPI.js"></script>
```

3. Replace `google.script.run` calls with async functions (see examples)

## Common Changes

### Old (Google Apps Script)
```javascript
google.script.run.withSuccessHandler(callback).getMenuItems()
```

### New (Firebase)
```javascript
const items = await getMenuItems()
```

## Verify It Works

1. Open index.html in browser
2. Check console (F12) for any errors
3. Test cart functionality
4. Test placing an order
5. Check Firebase Console to see data being saved

## Next: Deploy

Once tested locally:

1. Upload all files to web hosting
2. Update `firebase-config.js` on server
3. Verify functions work online
4. Check browser console for errors

## Troubleshooting

### "firebase is not defined"
- Check Firebase scripts are loaded in correct order
- Verify firebase-config.js comes before firebaseAPI.js

### "Cannot read collection"
- Verify Firestore database is created
- Check security rules are published
- Check collection names match exactly

### "Permission denied"
- Go to Firestore → Rules in Firebase Console
- Make sure rules are published

### "Image upload fails"
- Verify Storage bucket is created
- Check Storage rules allow uploads

## Quick Test Commands

Open browser console (F12) and try:

```javascript
// Test basic functions
await getMenuItems()
await getBranches()
await getBanners()

// Test with logging
const items = await getMenuItems()
console.log('Found items:', items.length)

// Test order creation
const result = await submitOrder({
  type: 'delivery',
  customerName: 'Test User',
  phone: '+92 300 1234567',
  email: 'test@example.com',
  address: 'Test Address',
  city: 'Karachi',
  area: 'Test Area',
  items: [{name: 'Pizza', price: 500, quantity: 1}],
  subtotal: 500,
  total: 599
})
console.log('Order result:', result)
```

## Success Indicators

✅ **You're successful when:**
- Firebase config loads without errors
- `getMenuItems()` returns data
- Orders are saved to Firestore
- Images upload to Storage
- No permission errors in console

---

## Full Setup Timeline

| Step | Time | Task |
|------|------|------|
| 1 | 5 min | Create Firebase project |
| 2 | 5 min | Get Firebase config |
| 3 | 3 min | Enable Firestore |
| 4 | 2 min | Enable Storage |
| 5 | 3 min | Update security rules |
| 6 | 5 min | Create collections |
| 7 | 2 min | Test connection |
| 8 | 2 min | Load sample data |
| 9 | 5 min | Update HTML files |
| **Total** | **~32 min** | **Ready to use!** |

---

## Support

**Can't complete?** Check:

1. Firebase project created? (console.firebase.google.com)
2. Firestore database active? (check "Database" tab shows data)
3. Storage enabled? (check "Storage" tab)
4. firebase-config.js has real credentials? (not placeholders)
5. Rules published? (Firestore > Rules > Publish)
6. Browser console clean? (F12 > Console tab)

## Next Steps

After quick start:

1. Customize menu items with real products
2. Update branches with real locations
3. Add real banners and promotions
4. Test complete order flow
5. Deploy to production
6. Monitor Firebase console

---

**Questions?** See detailed guides:
- `FIREBASE_MIGRATION_GUIDE.md` - Full setup guide
- `FIREBASE_INTEGRATION_EXAMPLES.html` - Code examples
- `firebaseAPI.js` - Function documentation (comments in code)
