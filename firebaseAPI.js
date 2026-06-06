// Firebase API Functions - Replaces Apps Script

// ==================== MENU ITEMS ====================
async function getMenuItems() {
    try {
        const snapshot = await db.collection('menuItems').get();
        const menuItems = [];
        snapshot.forEach((doc, index) => {
            menuItems.push({
                id: doc.id,
                rowIndex: index + 1,
                ...doc.data()
            });
        });
        return menuItems;
    } catch (error) {
        console.error('Error fetching menu items:', error);
        return [];
    }
}

async function getMenuItemsByCategory() {
    try {
        const menuItems = await getMenuItems();
        const categories = await getCategories();

        const itemsByCategory = {};
        categories.forEach(category => {
            itemsByCategory[category] = menuItems.filter(item => item.category === category);
        });

        return itemsByCategory;
    } catch (error) {
        console.error('Error fetching items by category:', error);
        return {};
    }
}

async function getCategories() {
    try {
        const snapshot = await db.collection('menuItems').get();
        const categories = new Set();

        snapshot.forEach(doc => {
            if (doc.data().category) {
                categories.add(doc.data().category);
            }
        });

        return Array.from(categories).sort();
    } catch (error) {
        console.error('Error fetching categories:', error);
        return ['Popular!'];
    }
}

async function addMenuItem(item) {
    try {
        let imageUrl = item.image || 'https://via.placeholder.com/400';

        // Handle image upload if base64 provided
        if (item.imageBase64) {
            try {
                imageUrl = await uploadImage(item.imageBase64, `menu-${Date.now()}`);
            } catch (error) {
                console.error('Error uploading image:', error);
            }
        }

        const newItem = {
            name: item.name,
            price: item.price,
            originalPrice: item.originalPrice || null,
            image: imageUrl,
            badge: item.badge || '',
            badgeType: item.badgeType || '',
            servings: item.servings || null,
            discount: item.discount || null,
            category: item.category || 'Popular!',
            createdAt: new Date()
        };

        const docRef = await db.collection('menuItems').add(newItem);
        return { success: true, message: 'Item added successfully', id: docRef.id, imageUrl };
    } catch (error) {
        console.error('Error adding item:', error);
        return { success: false, message: 'Failed to add item' };
    }
}

async function updateMenuItem(itemId, item) {
    try {
        let imageUrl = item.image || 'https://via.placeholder.com/400';

        if (item.imageBase64) {
            try {
                imageUrl = await uploadImage(item.imageBase64, `menu-${itemId}`);
            } catch (error) {
                console.error('Error uploading image:', error);
                imageUrl = item.image || 'https://via.placeholder.com/400';
            }
        }

        const updateData = {
            name: item.name,
            price: item.price,
            originalPrice: item.originalPrice || null,
            image: imageUrl,
            badge: item.badge || '',
            badgeType: item.badgeType || '',
            servings: item.servings || null,
            discount: item.discount || null,
            category: item.category || 'Popular!',
            updatedAt: new Date()
        };

        await db.collection('menuItems').doc(itemId).update(updateData);
        return { success: true, message: 'Item updated successfully' };
    } catch (error) {
        console.error('Error updating item:', error);
        return { success: false, message: 'Failed to update item' };
    }
}

async function deleteMenuItem(itemId) {
    try {
        await db.collection('menuItems').doc(itemId).delete();
        return { success: true, message: 'Item deleted successfully' };
    } catch (error) {
        console.error('Error deleting item:', error);
        return { success: false, message: 'Failed to delete item' };
    }
}

// ==================== BANNERS ====================
async function getBanners() {
    try {
        const snapshot = await db.collection('banners').where('active', '==', true).get();
        const banners = [];

        snapshot.forEach((doc) => {
            banners.push({
                id: doc.id,
                ...doc.data()
            });
        });

        return banners;
    } catch (error) {
        console.error('Error fetching banners:', error);
        return [];
    }
}

async function addBanner(banner) {
    try {
        let imageUrl = banner.image || '';

        if (banner.imageBase64) {
            try {
                imageUrl = await uploadImage(banner.imageBase64, `banner-${Date.now()}`);
            } catch (error) {
                console.error('Error uploading banner image:', error);
            }
        }

        const newBanner = {
            title: banner.title,
            subtitle: banner.subtitle,
            image: imageUrl,
            link: banner.link || '#',
            active: banner.active !== false,
            createdAt: new Date()
        };

        const docRef = await db.collection('banners').add(newBanner);
        return { success: true, message: 'Banner added successfully', id: docRef.id };
    } catch (error) {
        console.error('Error adding banner:', error);
        return { success: false, message: 'Failed to add banner' };
    }
}

async function updateBanner(bannerId, banner) {
    try {
        let imageUrl = banner.image || '';

        if (banner.imageBase64) {
            try {
                imageUrl = await uploadImage(banner.imageBase64, `banner-${bannerId}`);
            } catch (error) {
                console.error('Error uploading banner image:', error);
                imageUrl = banner.image || '';
            }
        }

        const updateData = {
            title: banner.title,
            subtitle: banner.subtitle,
            image: imageUrl,
            link: banner.link || '#',
            active: banner.active !== false,
            updatedAt: new Date()
        };

        await db.collection('banners').doc(bannerId).update(updateData);
        return { success: true, message: 'Banner updated successfully' };
    } catch (error) {
        console.error('Error updating banner:', error);
        return { success: false, message: 'Failed to update banner' };
    }
}

async function deleteBanner(bannerId) {
    try {
        await db.collection('banners').doc(bannerId).delete();
        return { success: true, message: 'Banner deleted successfully' };
    } catch (error) {
        console.error('Error deleting banner:', error);
        return { success: false, message: 'Failed to delete banner' };
    }
}

// ==================== BRANCHES ====================
async function getBranches() {
    try {
        const snapshot = await db.collection('branches').where('active', '==', true).get();
        const branches = [];

        snapshot.forEach((doc) => {
            branches.push({
                id: doc.id,
                ...doc.data()
            });
        });

        return branches;
    } catch (error) {
        console.error('Error fetching branches:', error);
        return [];
    }
}

async function addBranch(branch) {
    try {
        const newBranch = {
            name: branch.name,
            city: branch.city,
            area: branch.area,
            address: branch.address,
            phone: branch.phone,
            timing: branch.timing,
            active: branch.active !== false,
            createdAt: new Date()
        };

        const docRef = await db.collection('branches').add(newBranch);
        return { success: true, message: 'Branch added successfully', id: docRef.id };
    } catch (error) {
        console.error('Error adding branch:', error);
        return { success: false, message: 'Failed to add branch' };
    }
}

async function updateBranch(branchId, branch) {
    try {
        const updateData = {
            name: branch.name,
            city: branch.city,
            area: branch.area,
            address: branch.address,
            phone: branch.phone,
            timing: branch.timing,
            active: branch.active !== false,
            updatedAt: new Date()
        };

        await db.collection('branches').doc(branchId).update(updateData);
        return { success: true, message: 'Branch updated successfully' };
    } catch (error) {
        console.error('Error updating branch:', error);
        return { success: false, message: 'Failed to update branch' };
    }
}

async function deleteBranch(branchId) {
    try {
        await db.collection('branches').doc(branchId).delete();
        return { success: true, message: 'Branch deleted successfully' };
    } catch (error) {
        console.error('Error deleting branch:', error);
        return { success: false, message: 'Failed to delete branch' };
    }
}

// ==================== ORDERS ====================
async function submitOrder(orderData) {
    try {
        const orderId = 'ORD' + Date.now();

        const newOrder = {
            id: orderId,
            timestamp: new Date(),
            type: orderData.type, // delivery or pickup
            customerName: orderData.customerName,
            phone: orderData.phone,
            email: orderData.email,
            address: orderData.address || '',
            city: orderData.city || '',
            area: orderData.area || '',
            branch: orderData.branch || '',
            items: orderData.items,
            subtotal: orderData.subtotal,
            deliveryCharge: orderData.deliveryCharge || 0,
            total: orderData.total,
            status: 'Pending',
            notes: orderData.notes || '',
            kitchenStaff: '',
            kitchenTime: null,
            rider: '',
            deliveryTime: null,
            completedTime: null
        };

        console.log('🛒 New Order Created:', { orderId, status: 'Pending', customer: orderData.customerName });

        const docRef = await db.collection('orders').add(newOrder);

        // Send email confirmation (optional - requires cloud function or email service)
        // await sendOrderConfirmation(orderData, orderId);

        return { success: true, orderId: orderId, message: 'Order placed successfully!', docId: docRef.id };
    } catch (error) {
        console.error('Error submitting order:', error);
        return { success: false, message: 'Failed to place order' };
    }
}

async function getOrders() {
    try {
        const snapshot = await db.collection('orders').orderBy('timestamp', 'desc').get();
        const orders = [];

        snapshot.forEach((doc) => {
            const data = doc.data();
            orders.push({
                docId: doc.id,
                ...data,
                timestamp: data.timestamp?.toDate?.() || new Date()
            });
        });

        console.log('📋 ALL Orders in Firestore:', {
            total: orders.length,
            byStatus: {
                Pending: orders.filter(o => o.status === 'Pending').length,
                Confirmed: orders.filter(o => o.status === 'Confirmed').length,
                Preparing: orders.filter(o => o.status === 'Preparing').length,
                Ready: orders.filter(o => o.status === 'Ready').length,
                'Out for Delivery': orders.filter(o => o.status === 'Out for Delivery').length,
                Delivered: orders.filter(o => o.status === 'Delivered').length,
                Cancelled: orders.filter(o => o.status === 'Cancelled').length
            },
            orders: orders
        });

        return orders;
    } catch (error) {
        console.error('Error fetching orders:', error);
        return [];
    }
}

async function getOrderStatus(orderId) {
    try {
        const snapshot = await db.collection('orders').where('id', '==', orderId).limit(1).get();

        if (snapshot.empty) {
            return { success: false, message: 'Order not found' };
        }

        const order = snapshot.docs[0].data();
        return { success: true, order: order };
    } catch (error) {
        console.error('Error fetching order status:', error);
        return { success: false, message: 'Failed to fetch order status' };
    }
}

async function updateOrderStatus(docId, newStatus) {
    try {
        console.log('✅ Updating Order Status - docId:', docId, 'newStatus:', newStatus);
        await db.collection('orders').doc(docId).update({
            status: newStatus,
            updatedAt: new Date()
        });

        return { success: true, message: 'Status updated successfully' };
    } catch (error) {
        console.error('Error updating order status:', error);
        return { success: false, message: 'Failed to update status: ' + error.message };
    }
}

// ==================== KITCHEN ORDERS ====================
async function getKitchenOrders() {
    try {
        // First, try the indexed query
        const snapshot = await db.collection('orders')
            .where('status', 'in', ['Pending', 'Confirmed', 'Preparing'])
            .get();

        // Sort manually in JavaScript to avoid composite index requirement
        const orders = [];
        snapshot.forEach((doc) => {
            const data = doc.data();
            orders.push({
                docId: doc.id,
                ...data,
                timestamp: data.timestamp?.toDate?.() || new Date()
            });
        });

        // Sort by timestamp descending
        orders.sort((a, b) => b.timestamp - a.timestamp);

        console.log('📦 getKitchenOrders() - Found ' + orders.length + ' orders with status: Pending/Confirmed/Preparing', orders);
        return orders;
    } catch (error) {
        console.error('❌ Error fetching kitchen orders:', error);
        // If query fails, fetch all and filter
        try {
            console.log('⚠️ Trying fallback: Fetching all orders and filtering...');
            const snapshot = await db.collection('orders').get();
            const orders = [];
            snapshot.forEach((doc) => {
                const data = doc.data();
                if (['Pending', 'Confirmed', 'Preparing'].includes(data.status)) {
                    orders.push({
                        docId: doc.id,
                        ...data,
                        timestamp: data.timestamp?.toDate?.() || new Date()
                    });
                }
            });
            orders.sort((a, b) => b.timestamp - a.timestamp);
            console.log('📦 Fallback: Found ' + orders.length + ' orders');
            return orders;
        } catch (fallbackError) {
            console.error('❌ Fallback also failed:', fallbackError);
            return [];
        }
    }
}

async function updateKitchenStatus(docId, newStatus, kitchenStaff) {
    try {
        console.log('🔧 updateKitchenStatus called:', { docId, newStatus, kitchenStaff });

        if (!docId) {
            console.error('❌ ERROR: docId is missing!', { docId, newStatus, kitchenStaff });
            return { success: false, message: 'Failed to update status: Missing document ID' };
        }

        const updateData = {
            status: newStatus,
            kitchenStaff: kitchenStaff,
            updatedAt: new Date()
        };

        if (newStatus === 'Preparing') {
            updateData.kitchenTime = new Date();
        } else if (newStatus === 'Ready') {
            updateData.readyTime = new Date();
        }

        console.log('📝 Updating Firestore document:', docId, 'with data:', updateData);

        await db.collection('orders').doc(docId).update(updateData);

        console.log('✅ Successfully updated kitchen status for order:', docId);
        return { success: true, message: 'Status updated successfully' };
    } catch (error) {
        console.error('❌ Error updating kitchen status:', error);
        console.error('Error details:', { code: error.code, message: error.message });
        return { success: false, message: 'Failed to update status: ' + error.message };
    }
}

async function getKitchenHistory(username) {
    try {
        console.log('🍳 getKitchenHistory() - Fetching history for:', username);
        const snapshot = await db.collection('orders')
            .where('kitchenStaff', '==', username)
            .get();

        const orders = [];
        const allowedStatuses = ['Ready', 'Out for Delivery', 'Delivered'];
        snapshot.forEach((doc) => {
            const data = doc.data();
            if (allowedStatuses.includes(data.status)) {
                orders.push({
                    docId: doc.id,
                    ...data,
                    timestamp: data.timestamp?.toDate?.() || new Date()
                });
            }
        });

        // Sort manually by timestamp
        orders.sort((a, b) => b.timestamp - a.timestamp);

        console.log('🍳 getKitchenHistory() - Found ' + orders.length + ' history orders');
        return orders;
    } catch (error) {
        console.error('❌ Error fetching kitchen history:', error);
        // Fallback: fetch all and filter
        try {
            console.log('⚠️ Fallback: Fetching all orders for kitchen history');
            const snapshot = await db.collection('orders').get();
            const orders = [];
            const allowedStatuses = ['Ready', 'Out for Delivery', 'Delivered'];
            snapshot.forEach((doc) => {
                const data = doc.data();
                if (data.kitchenStaff === username && allowedStatuses.includes(data.status)) {
                    orders.push({
                        docId: doc.id,
                        ...data,
                        timestamp: data.timestamp?.toDate?.() || new Date()
                    });
                }
            });
            orders.sort((a, b) => b.timestamp - a.timestamp);
            return orders;
        } catch (fallbackError) {
            console.error('❌ Fallback also failed:', fallbackError);
            return [];
        }
    }
}

// ==================== RIDER ORDERS ====================
async function getRiderOrders() {
    try {
        console.log('🏍️ getRiderOrders() - Fetching orders with status: Ready, Out for Delivery');
        const snapshot = await db.collection('orders')
            .where('status', 'in', ['Ready', 'Out for Delivery'])
            .get();

        const orders = [];
        snapshot.forEach((doc) => {
            const data = doc.data();
            orders.push({
                docId: doc.id,
                ...data,
                timestamp: data.timestamp?.toDate?.() || new Date()
            });
        });

        // Sort manually by timestamp
        orders.sort((a, b) => b.timestamp - a.timestamp);

        console.log('🏍️ getRiderOrders() - Found ' + orders.length + ' orders', orders);
        return orders;
    } catch (error) {
        console.error('❌ Error fetching rider orders:', error);
        // Fallback: fetch all orders and filter
        try {
            console.log('⚠️ Fallback: Fetching all orders for rider');
            const snapshot = await db.collection('orders').get();
            const orders = [];
            snapshot.forEach((doc) => {
                const data = doc.data();
                if (['Ready', 'Out for Delivery'].includes(data.status)) {
                    orders.push({
                        docId: doc.id,
                        ...data,
                        timestamp: data.timestamp?.toDate?.() || new Date()
                    });
                }
            });
            orders.sort((a, b) => b.timestamp - a.timestamp);
            console.log('🏍️ Fallback: Found ' + orders.length + ' orders');
            return orders;
        } catch (fallbackError) {
            console.error('❌ Fallback also failed:', fallbackError);
            return [];
        }
    }
}

async function assignRiderToOrder(docId, riderName) {
    try {
        console.log('🏍️ assignRiderToOrder - docId:', docId, ', riderName:', riderName);

        if (!docId) {
            console.error('❌ ERROR: docId is missing!');
            return { success: false, message: 'Failed to assign rider: Missing document ID' };
        }

        await db.collection('orders').doc(docId).update({
            rider: riderName,
            status: 'Out for Delivery',
            deliveryTime: new Date(),
            updatedAt: new Date()
        });

        console.log('✅ Rider assigned successfully for order:', docId);
        return { success: true, message: 'Rider assigned successfully' };
    } catch (error) {
        console.error('❌ Error assigning rider:', error);
        console.error('Error details:', { code: error.code, message: error.message });
        return { success: false, message: 'Failed to assign rider: ' + error.message };
    }
}

async function completeDelivery(docId) {
    try {
        console.log('✅ completeDelivery - docId:', docId);

        if (!docId) {
            console.error('❌ ERROR: docId is missing!');
            return { success: false, message: 'Failed to complete delivery: Missing document ID' };
        }

        await db.collection('orders').doc(docId).update({
            status: 'Delivered',
            completedTime: new Date(),
            updatedAt: new Date()
        });

        console.log('✅ Delivery completed successfully for order:', docId);
        return { success: true, message: 'Delivery completed' };
    } catch (error) {
        console.error('❌ Error completing delivery:', error);
        console.error('Error details:', { code: error.code, message: error.message });
        return { success: false, message: 'Failed to complete delivery: ' + error.message };
    }
}

async function getRiderHistory(username) {
    try {
        console.log('🏍️ getRiderHistory() - Fetching history for:', username);
        const snapshot = await db.collection('orders')
            .where('rider', '==', username)
            .get();

        const orders = [];
        snapshot.forEach((doc) => {
            const data = doc.data();
            if (data.status === 'Delivered') {
                orders.push({
                    docId: doc.id,
                    ...data,
                    timestamp: data.timestamp?.toDate?.() || new Date(),
                    completedTime: data.completedTime?.toDate?.() || new Date()
                });
            }
        });

        // Sort manually by completedTime descending
        orders.sort((a, b) => b.completedTime - a.completedTime);

        console.log('🏍️ getRiderHistory() - Found ' + orders.length + ' history orders');
        return orders;
    } catch (error) {
        console.error('❌ Error fetching rider history:', error);
        // Fallback: fetch all and filter
        try {
            console.log('⚠️ Fallback: Fetching all orders for rider history');
            const snapshot = await db.collection('orders').get();
            const orders = [];
            snapshot.forEach((doc) => {
                const data = doc.data();
                if (data.rider === username && data.status === 'Delivered') {
                    orders.push({
                        docId: doc.id,
                        ...data,
                        timestamp: data.timestamp?.toDate?.() || new Date(),
                        completedTime: data.completedTime?.toDate?.() || new Date()
                    });
                }
            });
            orders.sort((a, b) => b.completedTime - a.completedTime);
            return orders;
        } catch (fallbackError) {
            console.error('❌ Fallback also failed:', fallbackError);
            return [];
        }
    }
}

// ==================== USERS / AUTHENTICATION ====================
async function authenticateUser(username, password) {
    try {
        const snapshot = await db.collection('users')
            .where('username', '==', username)
            .where('password', '==', password)
            .get();

        if (snapshot.empty) {
            return { success: false, message: 'Invalid username or password' };
        }

        const userData = snapshot.docs[0].data();
        return {
            success: true,
            user: {
                username: userData.username,
                role: userData.role || 'admin',
                name: userData.name || username,
                contact: userData.contact || ''
            }
        };
    } catch (error) {
        console.error('Authentication error:', error);
        return { success: false, message: 'Firebase Error: ' + error.message };
    }
}

async function initializeDefaultUsers() {
    try {
        const defaultUsers = [
            { username: 'admin', password: 'admin123', role: 'admin', name: 'Admin User', contact: '+92 300 1234567' },
            { username: 'kitchen1', password: 'kitchen123', role: 'kitchen', name: 'Kitchen Staff 1', contact: '+92 301 2345678' },
            { username: 'rider1', password: 'rider123', role: 'rider', name: 'Rider 1', contact: '+92 302 3456789' }
        ];

        for (const user of defaultUsers) {
            const snapshot = await db.collection('users').where('username', '==', user.username).get();
            if (snapshot.empty) {
                await db.collection('users').add({
                    ...user,
                    createdAt: new Date()
                });
            }
        }

        return { success: true, message: 'Default users initialized' };
    } catch (error) {
        console.error('Error initializing users:', error);
        return { success: false, message: 'Firebase Error: ' + error.message };
    }
}

async function getUsers() {
    try {
        const snapshot = await db.collection('users').get();
        const users = [];
        snapshot.forEach(doc => {
            users.push({ id: doc.id, ...doc.data() });
        });
        return users;
    } catch (error) {
        console.error('Error fetching users:', error);
        return [];
    }
}

async function addUser(userData) {
    try {
        const snapshot = await db.collection('users').where('username', '==', userData.username).get();
        if (!snapshot.empty) {
            return { success: false, message: 'Username already exists' };
        }
        await db.collection('users').add({ ...userData, createdAt: new Date() });
        return { success: true, message: 'User added successfully' };
    } catch (error) {
        console.error('Error adding user:', error);
        return { success: false, message: 'Failed to add user' };
    }
}

async function updateUser(userId, userData) {
    try {
        await db.collection('users').doc(userId).update({ ...userData, updatedAt: new Date() });
        return { success: true, message: 'User updated successfully' };
    } catch (error) {
        console.error('Error updating user:', error);
        return { success: false, message: 'Failed to update user' };
    }
}

async function deleteUser(userId) {
    try {
        await db.collection('users').doc(userId).delete();
        return { success: true, message: 'User deleted successfully' };
    } catch (error) {
        console.error('Error deleting user:', error);
        return { success: false, message: 'Failed to delete user' };
    }
}

// ==================== DASHBOARD STATS ====================
async function getDashboardStats() {
    try {
        // Get menu items count
        const menuSnapshot = await db.collection('menuItems').get();
        const totalItems = menuSnapshot.size;

        // Get unique categories
        const categories = new Set();
        let totalValue = 0;
        let discountedItems = 0;

        menuSnapshot.forEach(doc => {
            const data = doc.data();
            if (data.category) categories.add(data.category);
            totalValue += data.price || 0;
            if (data.discount) discountedItems++;
        });

        // Get orders count
        const ordersSnapshot = await db.collection('orders').get();
        const totalOrders = ordersSnapshot.size;

        return {
            totalItems,
            categories: categories.size,
            totalValue,
            discountedItems,
            totalOrders,
            averagePrice: totalItems > 0 ? Math.round(totalValue / totalItems) : 0
        };
    } catch (error) {
        console.error('Error getting dashboard stats:', error);
        return {
            totalItems: 0,
            categories: 0,
            totalValue: 0,
            discountedItems: 0,
            totalOrders: 0,
            averagePrice: 0
        };
    }
}

// ==================== IMAGE UPLOAD ====================
async function uploadImage(base64Image, fileName) {
    try {
        const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, '');
        const binary = atob(base64Data);
        const array = new Uint8Array(binary.length);

        for (let i = 0; i < binary.length; i++) {
            array[i] = binary.charCodeAt(i);
        }

        const blob = new Blob([array], { type: 'image/jpeg' });
        const storageRef = storage.ref(`images/${fileName}-${Date.now()}.jpg`);
        const uploadTask = await storageRef.put(blob);
        const downloadUrl = await uploadTask.ref.getDownloadURL();

        return downloadUrl;
    } catch (error) {
        console.error('Error uploading image:', error);
        throw new Error('Failed to upload image: ' + error.toString());
    }
}

// ==================== INITIALIZATION ====================
async function initializeDatabase() {
    try {
        // Initialize default users
        await initializeDefaultUsers();
        return { success: true, message: 'Database initialized successfully' };
    } catch (error) {
        console.error('Error initializing database:', error);
        return { success: false, message: 'Failed to initialize database' };
    }
}

// Listen to real-time order updates
function listenToOrderUpdates(callback) {
    return db.collection('orders')
        .orderBy('timestamp', 'desc')
        .limit(50)
        .onSnapshot(snapshot => {
            const orders = [];
            snapshot.forEach(doc => {
                const data = doc.data();
                orders.push({
                    docId: doc.id,
                    ...data,
                    timestamp: data.timestamp?.toDate?.() || new Date()
                });
            });
            callback(orders);
        }, error => {
            console.error('Error listening to orders:', error);
        });
}

// Listen to kitchen orders updates
function listenToKitchenOrders(callback) {
    return db.collection('orders')
        .where('status', 'in', ['Pending', 'Confirmed', 'Preparing'])
        .onSnapshot(snapshot => {
            const orders = [];
            snapshot.forEach(doc => {
                const data = doc.data();
                orders.push({
                    docId: doc.id,
                    ...data,
                    timestamp: data.timestamp?.toDate?.() || new Date()
                });
            });
            orders.sort((a, b) => b.timestamp - a.timestamp);
            callback(orders);
        }, error => {
            console.error('Error listening to kitchen orders:', error);
        });
}

// ==================== WHATSAPP NOTIFICATIONS ====================
function sendWhatsAppNotification(phone, message) {
    if (!phone) {
        console.warn('No phone number provided for WhatsApp notification');
        return;
    }

    // Clean phone number: remove non-numeric characters except +
    let cleanPhone = phone.toString().replace(/[^\d+]/g, '');

    // Auto format assuming Pakistan (+92) if it starts with 0 based on default data,
    // otherwise just strip the + sign
    if (cleanPhone.startsWith('0')) {
        cleanPhone = '92' + cleanPhone.substring(1);
    } else if (cleanPhone.startsWith('+')) {
        cleanPhone = cleanPhone.substring(1);
    }

    const encodedMessage = encodeURIComponent(message);
    const url = `https://wa.me/${cleanPhone}?text=${encodedMessage}`;

    // Open in a new tab/window
    window.open(url, '_blank');
}

