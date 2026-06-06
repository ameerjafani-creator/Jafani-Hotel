# Firebase Architecture & System Design

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      FOOD DELIVERY APP                       │
│                     (Firebase-Based)                         │
└─────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
    ┌────────┐            ┌────────┐          ┌────────┐
    │Customer│            │Kitchen │          │ Rider  │
    │ Page   │            │ Page   │          │ Page   │
    │(index) │            │(admin) │          │(rider) │
    └────────┘            └────────┘          └────────┘
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              │
                    ┌─────────▼──────────┐
                    │  firebaseAPI.js    │
                    │  (All functions)   │
                    └─────────┬──────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
    ┌──────────┐          ┌──────────┐        ┌─────────┐
    │Firestore │          │ Firebase │        │  Auth   │
    │Database  │          │ Storage  │        │(optional)
    └──────────┘          └──────────┘        └─────────┘
```

## Firestore Database Structure

```
Firestore
├── menuItems/
│   ├── doc1
│   │   ├── name: "Pizza"
│   │   ├── price: 499
│   │   ├── category: "Popular!"
│   │   ├── image: "https://..."
│   │   └── ...
│   ├── doc2
│   └── ...
│
├── branches/
│   ├── doc1
│   │   ├── name: "Main Branch"
│   │   ├── city: "Karachi"
│   │   ├── address: "..."
│   │   └── ...
│   └── ...
│
├── banners/
│   ├── doc1
│   │   ├── title: "Weekend Special"
│   │   ├── image: "https://..."
│   │   └── ...
│   └── ...
│
├── orders/
│   ├── doc1
│   │   ├── id: "ORD1234567890"
│   │   ├── customerName: "John"
│   │   ├── items: [...]
│   │   ├── status: "Pending"
│   │   └── ...
│   └── ...
│
└── users/
    ├── doc1
    │   ├── username: "admin"
    │   ├── role: "admin"
    │   └── ...
    └── ...
```

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    Customer Flow                        │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
                  [Browse Menu Items]
                          │
                          ▼
                  [View Banners/Branches]
                          │
                          ▼
                  [Add Items to Cart]
                          │
                          ▼
                  [Place Order] ──► submitOrder() ──► Firestore
                          │                              │
                          ▼                              ▼
                  [Show Receipt]        [orders collection updated]
                          │                              │
                          └──────────────────┬───────────┘
                                             │
┌─────────────────────────────────────────────────────────┐
│                    Kitchen Flow                         │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
                  [Kitchen Login]
                          │
                          ▼
                  [Get Kitchen Orders] ◄─ getKitchenOrders() ◄─ Firestore
                          │
                          ▼
                  [Start Preparing]
                          │
                          ▼
                  [Mark as Ready] ──► updateKitchenStatus() ──► Firestore
                          │
                          ▼
                  [Order Complete]

┌─────────────────────────────────────────────────────────┐
│                    Rider Flow                           │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
                  [Rider Login]
                          │
                          ▼
                  [Get Available Orders] ◄─ getRiderOrders() ◄─ Firestore
                          │
                          ▼
                  [Accept Order]
                          │
                          ▼
                  [Assign to Rider] ──► assignRiderToOrder() ──► Firestore
                          │
                          ▼
                  [Mark as Delivered] ──► completeDelivery() ──► Firestore
```

## Function Call Flow

```
HTML Pages (Vue.js)
        │
        ▼
firebaseAPI.js Functions
    ├── getMenuItems() ────────► db.collection('menuItems').get()
    ├── addMenuItem() ─────────► db.collection('menuItems').add()
    ├── submitOrder() ─────────► db.collection('orders').add()
    ├── updateOrderStatus() ───► db.collection('orders').doc().update()
    ├── uploadImage() ─────────► storage.ref().put()
    ├── authenticateUser() ────► db.collection('users').where().get()
    └── listenToOrders() ──────► db.collection('orders').onSnapshot()
                │
                ▼
        Firestore Database
        Firebase Storage
```

## Authentication Flow (Future)

```
User Login
    │
    ▼
[Enter Credentials]
    │
    ▼
authenticateUser(username, password)
    │
    ▼
Query: db.collection('users')
       .where('username', '==', username)
       .where('password', '==', password)
    │
    ▼
[User Found?]
    ├─ YES ──► Store user in localStorage
    │          Show dashboard
    │
    └─ NO ───► Show error message
```

## Real-Time Update Flow

```
Kitchen Page
    │
    ├─► mounted() {
    │       listenToKitchenOrders((orders) => {
    │           this.orders = orders;
    │       })
    │   }
    │
    ▼
Firestore Listener
    │
    ├─► Watches 'orders' collection
    │
    ▼
Order Status Changed in Database
    │
    ▼
Listener Fires Callback
    │
    ▼
Component Updates Instantly
    │
    ▼
Kitchen Staff Sees New Order
```

## Image Upload Flow

```
User Selects Image
    │
    ▼
[FileReader converts to Base64]
    │
    ▼
uploadImage(base64String, fileName)
    │
    ▼
Firebase Storage
    │
    ├─► /images/menu-{itemId}-{timestamp}.jpg
    │
    ▼
Return Download URL
    │
    ▼
Save URL to Firestore
    │
    ▼
Display Image in App
```

## Collections & Relationships

```
menuItems
    ├── Used in: index.html (display)
    ├── Used in: dashboard.html (manage)
    └── Relationship: items → orders (via items array)

branches
    ├── Used in: index.html (pickup selection)
    ├── Used in: dashboard.html (manage)
    └── Relationship: orders (selected branch)

banners
    ├── Used in: index.html (carousel)
    └── Used in: dashboard.html (manage)

orders
    ├── Written by: submitOrder() (customer)
    ├── Read by: getKitchenOrders() (kitchen)
    ├── Read by: getRiderOrders() (rider)
    ├── Updated by: updateOrderStatus() (kitchen/rider)
    └── Relationships:
        ├── items[] (references menuItems)
        └── branch (references branches)

users
    ├── Used in: authenticateUser()
    └── Roles: admin, kitchen, rider
```

## Security Model

```
Firestore Rules
├── Public Read Access
│   ├── menuItems (anyone can read)
│   ├── branches (anyone can read)
│   └── banners (anyone can read)
│
├── Write Access (auth required)
│   ├── menuItems (admins only)
│   ├── branches (admins only)
│   └── banners (admins only)
│
├── Orders (public create, internal read/update)
│   ├── create: allowed (anyone can place order)
│   ├── read: allowed (for tracking)
│   └── update: allowed (kitchen/rider)
│
└── Users (admin only)
    ├── read: authenticated users
    ├── write: authenticated admins
    └── create: authenticated admins
```

## Storage Structure

```
Firebase Storage
└── images/
    ├── menu-{docId}-{timestamp}.jpg
    ├── banner-{docId}-{timestamp}.jpg
    ├── product-{itemId}.jpg
    └── ...

URL Format: https://firebasestorage.googleapis.com/v0/b/{bucket}/o/...
```

## Error Handling Flow

```
Function Call
    │
    ▼
[Execute Code]
    │
    ├─ SUCCESS ──► Return data
    │              └─► Component updates
    │
    └─ ERROR ────► try/catch
                   │
                   ▼
               Log to console
                   │
                   ▼
               Show error message to user
                   │
                   ▼
               User sees error toast/alert
```

## Cache & Performance Strategy

```
Component Load
    │
    ▼
[Check localStorage cache]
    │
    ├─ Cache valid? ──► Use cached data
    │                   └─► Instant display
    │
    └─ Cache expired? ─► Fetch from Firestore
                        │
                        ▼
                        Update cache
                        │
                        ▼
                        Display fresh data
```

## Transaction Flow (Order Placement)

```
1. Validate Form
   └─► Check all fields filled

2. Create Order
   └─► submitOrder()
       └─► Save to Firestore

3. Update Cart
   └─► Clear cart
   └─► Save to localStorage

4. Display Receipt
   └─► Show order ID
   └─► Show delivery info

5. Listen for Updates
   └─► Kitchen accepts order
   └─► Kitchen prepares food
   └─► Rider delivers
```

## Scalability Considerations

```
Current: Single Database
├── Suitable for 1-10 branches
├── ~1000 active orders/day
└── Real-time sync for all users

For Growth:
├── Add Firebase Cloud Functions
├── Implement custom claims for auth
├── Add performance optimizations
├── Consider database sharding
└── Add caching layer (Redis)
```

## File Dependencies

```
index.html
├── Depends on: firebase-config.js
├── Depends on: firebaseAPI.js
├── Depends on: Vue.js (CDN)
└── Depends on: Tailwind CSS (CDN)

dashboard.html
├── Depends on: firebase-config.js
├── Depends on: firebaseAPI.js
└── Depends on: Vue.js + Tailwind

kitchen.html
├── Depends on: firebase-config.js
├── Depends on: firebaseAPI.js
└── Depends on: Vue.js + Tailwind

rider.html
├── Depends on: firebase-config.js
├── Depends on: firebaseAPI.js
└── Depends on: Vue.js + Tailwind
```

This architecture ensures:
✅ Scalability - Firebase handles growth
✅ Real-time updates - Listeners sync instantly
✅ Security - Firestore rules control access
✅ Reliability - Firebase manages backups
✅ Performance - Optimized queries
✅ Flexibility - Easy to extend
