# Firebase Migration Guide - Food Delivery App

## Overview
This document guides you through migrating from Google Sheets/Apps Script to Firebase.

## Prerequisites
- Firebase account (https://firebase.google.com)
- Basic Node.js knowledge (optional, for advanced setup)
- Web hosting for the HTML files

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Create a project"
3. Enter project name: `food-delivery-app`
4. Accept terms and create
5. Skip Analytics (optional)

## Step 2: Enable Firebase Services

### Firestore Database
1. In Firebase Console, go to **Build** → **Firestore Database**
2. Click **Create Database**
3. Start in **Production mode** (we'll update rules later)
4. Choose region closest to you (e.g., `us-central1`)
5. Click Create

### Firebase Storage
1. Go to **Build** → **Storage**
2. Click **Get Started**
3. Start in **Production mode**
4. Keep default location
5. Done

### Firebase Authentication (Optional, for admin panel)
1. Go to **Build** → **Authentication**
2. Click **Get started**
3. Enable **Email/Password** provider

## Step 3: Get Firebase Config

1. In Firebase Console, click the **Settings icon** ⚙️
2. Go to **Project Settings**
3. Scroll to "Your apps" section
4. Click the **Web** icon (if not created, click "Add app")
5. Register app with name `food-delivery-web`
6. Copy the Firebase config code

## Step 4: Update firebase-config.js

Replace the credentials in `firebase-config.js` with your config:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

## Step 5: Update Firestore Security Rules

1. In Firebase Console, go to **Firestore** → **Rules**
2. Replace existing rules with content from `firestore-rules.txt`
3. Click **Publish**

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /menuItems/{document=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    match /branches/{document=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    match /banners/{document=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    match /orders/{orderId} {
      allow create: if true;
      allow read, update: if true;
    }
    
    match /users/{userId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Step 6: Initialize Firestore Collections

1. In Firestore Console, click **+ Start collection**
2. Create these collections:

### Collection: `menuItems`
- Document: `auto_id` with example data:
```json
{
  "name": "Deep Pan Creamy Supreme",
  "price": 1499,
  "originalPrice": null,
  "image": "https://images.unsplash.com/...",
  "badge": "New",
  "badgeType": "green",
  "servings": 3,
  "discount": null,
  "category": "Popular!",
  "createdAt": "2024-01-01T10:00:00.000Z"
}
```

### Collection: `branches`
- Document: `auto_id` with example data:
```json
{
  "name": "Main Branch",
  "city": "Karachi",
  "area": "Gulshan-e-Iqbal",
  "address": "Block 13-D, Main University Road",
  "phone": "+92 321 1234567",
  "timing": "11:00 AM - 11:00 PM",
  "active": true,
  "createdAt": "2024-01-01T10:00:00.000Z"
}
```

### Collection: `banners`
- Document: `auto_id` with example data:
```json
{
  "title": "Weekend Special",
  "subtitle": "Get 30% off on all pizzas",
  "image": "https://images.unsplash.com/...",
  "link": "#",
  "active": true,
  "createdAt": "2024-01-01T10:00:00.000Z"
}
```

### Collection: `orders`
- Leave empty (will be auto-populated)

### Collection: `users`
- Document: `auto_id` with example data:
```json
{
  "username": "admin",
  "password": "admin123",
  "role": "admin",
  "name": "Admin User",
  "contact": "+92 300 1234567",
  "createdAt": "2024-01-01T10:00:00.000Z"
}
```

## Step 7: Update HTML Files

All HTML files now need:

1. Firebase script tags (included in updated index.html)
2. Reference to `firebase-config.js` and `firebaseAPI.js`
3. Replace `google.script.run` calls with async Firebase function calls

Example conversion:
```javascript
// OLD (Apps Script)
google.script.run.withSuccessHandler(callback).getMenuItems();

// NEW (Firebase)
const items = await getMenuItems();
```

## Step 8: Host the Application

### Option A: Firebase Hosting (Recommended)
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

### Option B: GitHub Pages
1. Push files to GitHub
2. Enable GitHub Pages in repository settings

### Option C: Standard Web Hosting
1. Upload all files to your hosting provider
2. Update `firebase-config.js` with your config
3. Ensure HTTPS is enabled

## Step 9: Data Migration from Google Sheets

Run this in browser console to migrate data:

```javascript
// Example: Migrate menu items from JSON
const menuItems = [
  { name: "Pizza", price: 499, category: "Pizza", image: "url" },
  // ... more items
];

for (const item of menuItems) {
  await addMenuItem(item);
}
```

## Step 10: Update Login Pages

For the dashboard, kitchen, and rider pages:

1. Add Firebase config and API scripts
2. Replace login function:

```javascript
async handleLogin() {
  const result = await authenticateUser(this.username, this.password);
  if (result.success) {
    localStorage.setItem('user', JSON.stringify(result.user));
    // Show dashboard
  }
}
```

## Database Structure

```
Firestore Database
├── menuItems/
│   ├── doc1 { name, price, category, image, ... }
│   ├── doc2 { ... }
│   └── ...
├── branches/
│   ├── doc1 { name, city, area, address, phone, timing, active }
│   └── ...
├── banners/
│   ├── doc1 { title, subtitle, image, link, active }
│   └── ...
├── orders/
│   ├── doc1 { id, timestamp, customerName, items, status, ... }
│   └── ...
└── users/
    ├── doc1 { username, password, role, name, contact }
    └── ...
```

## Firebase Storage Structure

```
Storage Bucket
└── images/
    ├── menu-{itemId}-{timestamp}.jpg
    ├── banner-{bannerId}-{timestamp}.jpg
    └── ...
```

## API Functions Available

### Menu Items
- `getMenuItems()` - Get all menu items
- `getCategories()` - Get unique categories
- `getMenuItemsByCategory()` - Get items grouped by category
- `addMenuItem(item)` - Add new item
- `updateMenuItem(itemId, item)` - Update item
- `deleteMenuItem(itemId)` - Delete item

### Orders
- `submitOrder(orderData)` - Create new order
- `getOrders()` - Get all orders
- `updateOrderStatus(orderId, status)` - Update order status
- `getKitchenOrders()` - Get kitchen orders
- `updateKitchenStatus(orderId, status, staff)` - Update kitchen status
- `getRiderOrders()` - Get rider orders
- `assignRiderToOrder(orderId, riderName)` - Assign rider
- `completeDelivery(orderId)` - Mark as delivered

### Branches
- `getBranches()` - Get all branches
- `addBranch(branch)` - Add new branch
- `updateBranch(branchId, branch)` - Update branch
- `deleteBranch(branchId)` - Delete branch

### Banners
- `getBanners()` - Get active banners
- `addBanner(banner)` - Add new banner
- `updateBanner(bannerId, banner)` - Update banner
- `deleteBanner(bannerId)` - Delete banner

### Real-time Listeners
- `listenToOrderUpdates(callback)` - Real-time order updates
- `listenToKitchenOrders(callback)` - Real-time kitchen orders

## Troubleshooting

### "Permission denied" errors
- Check Firestore rules are published
- Ensure collection names match exactly
- Check authentication is set up if using auth

### Images not uploading
- Check Firebase Storage rules allow uploads
- Ensure storage bucket is initialized
- Check image size limits

### CORS errors
- Enable CORS on your domain in Firebase Console
- Add domain to authorized domains

### Data not loading
- Check browser console for errors
- Verify Firebase config is correct
- Check Firestore has data in collections
- Ensure rules allow read access

## Production Checklist

- [ ] Update Firebase security rules for authentication
- [ ] Enable Firebase Authentication
- [ ] Set up email verification
- [ ] Enable HTTPS
- [ ] Add backup rules
- [ ] Set up monitoring alerts
- [ ] Test all CRUD operations
- [ ] Test order flow end-to-end
- [ ] Set up Analytics
- [ ] Configure Firestore indexes (auto-generated as needed)

## Next Steps

1. Complete the setup steps above
2. Test locally with updated HTML files
3. Migrate data from Google Sheets
4. Deploy to hosting
5. Update login pages to use Firebase authentication
6. Set up real-time synchronization for kitchen/rider apps

## Support

For issues:
1. Check browser console (F12) for errors
2. Check Firebase Console logs
3. Verify Firestore rules and data structure
4. Test firebaseAPI.js functions in console
