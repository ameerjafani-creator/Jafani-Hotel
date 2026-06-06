
function getFoodFolder() {
  const folderName = 'FOOD';
  const folders = DriveApp.getFoldersByName(folderName);
  if (folders.hasNext()) {
    return folders.next();
  } else {
    return DriveApp.createFolder(folderName);
  }
}
function uploadImageToDrive(base64Image, fileName) {
  try {
    const foodFolder = getFoodFolder();
    const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, '');
    const blob = Utilities.newBlob(Utilities.base64Decode(base64Data));
    blob.setName(fileName || 'food_image_' + new Date().getTime() + '.jpg');
    const file = foodFolder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    
    // Get file ID
    const fileId = file.getId();
    
    // Return formatted URL
    return 'https://lh3.google.com/u/0/d/' + fileId;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw new Error('Failed to upload image: ' + error.toString());
  }
}

function doGet(e) {
  const page = e.parameter.page || 'index';
  let template;
  let title;
  
  switch(page) {
    case 'dashboard':
      template = HtmlService.createTemplateFromFile('dashboard');
      title = 'Dashboard - Menu Management';
      break;
    case 'kitchen':
      template = HtmlService.createTemplateFromFile('kitchen');
      title = 'Kitchen - Order Management';
      break;
    case 'rider':
      template = HtmlService.createTemplateFromFile('rider');
      title = 'Rider - Delivery Management';
      break;
    default:
      template = HtmlService.createTemplateFromFile('index');
      title = 'Popular Menu - Food Ordering';
  }
  
  return template
    .evaluate()
    .setTitle(title)
    .setSandboxMode(HtmlService.SandboxMode.IFRAME)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getMenuItems() {
  try {
    // Get the MenuItems sheet specifically
    let sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('MenuItems');
    
    // If MenuItems sheet doesn't exist, try the first sheet
    if (!sheet) {
      sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    }
    
    // Get all data from the sheet (assuming headers in row 1)
    const dataRange = sheet.getDataRange();
    const values = dataRange.getValues();
    
    // Skip header row and process data
    const menuItems = [];
    for (let i = 1; i < values.length; i++) {
      const row = values[i];
      
      // Skip empty rows
      if (!row[0]) continue;
      
      menuItems.push({
        id: i + 1, // Actual row number in sheet (i+1 because i starts at 1 after skipping header)
        rowIndex: i + 1, // Store actual sheet row number for editing/deleting
        name: row[0] || '',
        price: row[1] || 0,
        originalPrice: row[2] || null,
        image: row[3] || 'https://via.placeholder.com/400',
        badge: row[4] || '',
        badgeType: row[5] || '',
        servings: row[6] || null,
        discount: row[7] || null,
        category: row[8] || 'Popular!'
      });
    }
    
    return menuItems;
  } catch (error) {
    console.error('Error fetching menu items:', error);
    return [];
  }
}

function getMenuItemsByCategory() {
  try {
    const menuItems = getMenuItems();
    const categories = getCategories();
    
    // Group items by category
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

function getCategories() {
  try {
    // Get the MenuItems sheet specifically
    let sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('MenuItems');
    
    // If MenuItems sheet doesn't exist, try the first sheet
    if (!sheet) {
      sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    }
    
    const dataRange = sheet.getDataRange();
    const values = dataRange.getValues();
    
    // Get unique categories from column I (index 8), skip header
    const categories = new Set();
    for (let i = 1; i < values.length; i++) {
      if (values[i][8]) { // Category column
        categories.add(values[i][8]);
      }
    }
    
    // Return unique categories as array
    return Array.from(categories).sort();
  } catch (error) {
    console.error('Error fetching categories:', error);
    // Return default categories as fallback
    return ['Popular!'];
  }
}

function setupDemoData() {
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    
    // Setup MenuItems sheet
    let menuSheet = spreadsheet.getSheetByName('MenuItems');
    if (!menuSheet) {
      // If MenuItems sheet doesn't exist, rename the first sheet
      menuSheet = spreadsheet.getActiveSheet();
      menuSheet.setName('MenuItems');
    }
    
    // Clear and setup MenuItems sheet
    menuSheet.clear();
    
    // Set headers
    const headers = [
      'Name', 
      'Price', 
      'Original Price', 
      'Image URL', 
      'Badge', 
      'Badge Type', 
      'Servings', 
      'Discount %', 
      'Category'
    ];
    menuSheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    
    // Demo data
    const demoData = [
      // Popular items
      [
        'Deep Pan Creamy Supreme',
        1499,
        null,
        'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=400&fit=crop',
        'New',
        'green',
        3,
        null,
        'Popular!'
      ],
      [
        'Sandwich Day Monday Deal',
        749,
        1098,
        'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400&h=400&fit=crop',
        null,
        null,
        null,
        32,
        'Popular!'
      ],
      [
        'Small Pizza',
        299,
        449,
        'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&h=400&fit=crop',
        'New',
        'green',
        1,
        33,
        'Popular!'
      ],
      [
        'Medium Pizza',
        999,
        1199,
        'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=400&fit=crop',
        'New',
        'green',
        2,
        17,
        'Popular!'
      ],
      
      // Combo Box items
      [
        'Family Feast Combo',
        2499,
        2999,
        'https://images.unsplash.com/photo-1555072956-7758afb20e8f?w=400&h=400&fit=crop',
        null,
        null,
        4,
        17,
        'Combo Box'
      ],
      [
        'Party Pack Combo',
        3999,
        null,
        'https://images.unsplash.com/photo-1594179047519-f347310d3322?w=400&h=400&fit=crop',
        'New',
        'green',
        6,
        null,
        'Combo Box'
      ],
      
      // Crazy Doubles
      [
        'Double Cheese Burst',
        1299,
        1599,
        'https://images.unsplash.com/photo-1588315029754-2dd089d39a1a?w=400&h=400&fit=crop',
        null,
        null,
        2,
        19,
        'Crazy Doubles'
      ],
      [
        'Twin Tower Burger',
        899,
        null,
        'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=400&fit=crop',
        'New',
        'green',
        2,
        null,
        'Crazy Doubles'
      ],
      
      // Starters
      [
        'Garlic Bread Supreme',
        399,
        null,
        'https://images.unsplash.com/photo-1573140401552-3fab0b24306f?w=400&h=400&fit=crop',
        null,
        null,
        null,
        null,
        'Starters'
      ],
      [
        'Chicken Wings BBQ',
        599,
        699,
        'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?w=400&h=400&fit=crop',
        null,
        null,
        null,
        14,
        'Starters'
      ],
      [
        'Mozzarella Sticks',
        449,
        null,
        'https://images.unsplash.com/photo-1531749668029-2db88e4276c7?w=400&h=400&fit=crop',
        'New',
        'green',
        null,
        null,
        'Starters'
      ],
      
      // Pizza Flavors
      [
        'Margherita Classic',
        799,
        null,
        'https://images.unsplash.com/photo-1574126154517-d1e0d89ef734?w=400&h=400&fit=crop',
        null,
        null,
        null,
        null,
        'Pizza Flavors'
      ],
      [
        'Pepperoni Deluxe',
        1099,
        1299,
        'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400&h=400&fit=crop',
        null,
        null,
        null,
        15,
        'Pizza Flavors'
      ],
      [
        'Hawaiian Special',
        999,
        null,
        'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=400&fit=crop',
        'New',
        'green',
        null,
        null,
        'Pizza Flavors'
      ],
      
      // Pasta | Sandwich | Calzone
      [
        'Creamy Alfredo Pasta',
        699,
        null,
        'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&h=400&fit=crop',
        null,
        null,
        null,
        null,
        'Pasta | Sandwich | Calzone'
      ],
      [
        'Club Sandwich Deluxe',
        549,
        649,
        'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400&h=400&fit=crop',
        null,
        null,
        null,
        15,
        'Pasta | Sandwich | Calzone'
      ],
      [
        'Cheese Calzone',
        799,
        null,
        'https://images.unsplash.com/photo-1536964549204-cce9eab227bd?w=400&h=400&fit=crop',
        'New',
        'green',
        null,
        null,
        'Pasta | Sandwich | Calzone'
      ],
      
      // Desserts
      [
        'Chocolate Lava Cake',
        299,
        null,
        'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=400&h=400&fit=crop',
        null,
        null,
        null,
        null,
        'Desserts'
      ],
      [
        'Ice Cream Sundae',
        199,
        249,
        'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&h=400&fit=crop',
        null,
        null,
        null,
        20,
        'Desserts'
      ],
      [
        'Brownie Delight',
        349,
        null,
        'https://images.unsplash.com/photo-1564355808539-22fda35bed7e?w=400&h=400&fit=crop',
        'New',
        'green',
        null,
        null,
        'Desserts'
      ],
      
      // Beverages & Extras
      [
        'Coca Cola 1.5L',
        99,
        null,
        'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=400&h=400&fit=crop',
        null,
        null,
        null,
        null,
        'Beverages & Extras'
      ],
      [
        'Fresh Lemonade',
        149,
        null,
        'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=400&h=400&fit=crop',
        'New',
        'green',
        null,
        null,
        'Beverages & Extras'
      ],
      [
        'Extra Cheese',
        79,
        null,
        'https://images.unsplash.com/photo-1486297678162-eb2a19b7de4f?w=400&h=400&fit=crop',
        null,
        null,
        null,
        null,
        'Beverages & Extras'
      ]
    ];
    
    // Add demo data to sheet
    if (demoData.length > 0) {
      menuSheet.getRange(2, 1, demoData.length, headers.length).setValues(demoData);
    }
    
    // Format header row
    const headerRange = menuSheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#f3f4f6');
    
    // Auto-resize columns
    for (let i = 1; i <= headers.length; i++) {
      menuSheet.autoResizeColumn(i);
    }
    
    // Setup Banners sheet
    setupBannersSheet();
    
    // Setup Branches sheet
    setupBranchesSheet();
    
    // Setup Users sheet if not exists
    const usersSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
    if (!usersSheet) {
      createUsersSheet();
    }
    
    // Setup Orders sheet if not exists
    const ordersSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Orders');
    if (!ordersSheet) {
      createOrdersSheet();
    }
    
    return 'Demo data setup complete! ' + demoData.length + ' menu items added, plus banners and branches.';
    
  } catch (error) {
    console.error('Error setting up demo data:', error);
    return 'Error: ' + error.toString();
  }
}

function setupBannersSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName('Banners');
  
  if (!sheet) {
    sheet = spreadsheet.insertSheet('Banners');
  } else {
    sheet.clear();
  }
  
  const headers = ['Title', 'Subtitle', 'Image URL', 'Link', 'Active'];
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  
  const bannerData = [
    [
      'Weekend Special',
      'Get 30% off on all pizzas',
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200&h=400&fit=crop',
      '#',
      true
    ],
    [
      'New Menu Items',
      'Try our delicious new additions',
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1200&h=400&fit=crop',
      '#',
      true
    ],
    [
      'Family Deals',
      'Perfect meals for the whole family',
      'https://images.unsplash.com/photo-1555072956-7758afb20e8f?w=1200&h=400&fit=crop',
      '#',
      true
    ],
    [
      'Free Delivery',
      'On orders above Rs 999',
      'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=1200&h=400&fit=crop',
      '#',
      true
    ]
  ];
  
  if (bannerData.length > 0) {
    sheet.getRange(2, 1, bannerData.length, headers.length).setValues(bannerData);
  }
  
  // Format headers
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#f3f4f6');
  
  // Auto-resize columns
  for (let i = 1; i <= headers.length; i++) {
    sheet.autoResizeColumn(i);
  }
}

function setupBranchesSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName('Branches');
  
  if (!sheet) {
    sheet = spreadsheet.insertSheet('Branches');
  } else {
    sheet.clear();
  }
  
  const headers = ['Branch Name', 'City', 'Area', 'Address', 'Phone', 'Timing', 'Active'];
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  
  const branchData = [
    [
      'Main Branch',
      'Karachi',
      'Gulshan-e-Iqbal',
      'Block 13-D, Main University Road',
      '+92 321 1234567',
      '11:00 AM - 11:00 PM',
      true
    ],
    [
      'DHA Branch',
      'Karachi',
      'DHA Phase 5',
      'Khayaban-e-Seher, Phase 5',
      '+92 321 2345678',
      '11:00 AM - 12:00 AM',
      true
    ],
    [
      'Clifton Branch',
      'Karachi',
      'Clifton',
      'Block 4, Clifton',
      '+92 321 3456789',
      '11:00 AM - 11:30 PM',
      true
    ],
    [
      'North Nazimabad Branch',
      'Karachi',
      'North Nazimabad',
      'Block H, North Nazimabad',
      '+92 321 4567890',
      '11:00 AM - 11:00 PM',
      true
    ],
    [
      'Lahore Main',
      'Lahore',
      'Gulberg',
      'MM Alam Road, Gulberg III',
      '+92 321 5678901',
      '11:00 AM - 11:00 PM',
      true
    ],
    [
      'Islamabad Branch',
      'Islamabad',
      'F-7',
      'F-7 Markaz, Jinnah Super',
      '+92 321 6789012',
      '11:00 AM - 11:00 PM',
      true
    ]
  ];
  
  if (branchData.length > 0) {
    sheet.getRange(2, 1, branchData.length, headers.length).setValues(branchData);
  }
  
  // Format headers
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#f3f4f6');
  
  // Auto-resize columns
  for (let i = 1; i <= headers.length; i++) {
    sheet.autoResizeColumn(i);
  }
}

// Menu function to add setup option in Google Sheets
function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('Food Menu Setup')
    .addItem('Setup All Demo Data', 'setupDemoData')
    .addItem('Setup MenuItems Only', 'setupMenuItemsSheet')
    .addItem('Setup Banners Only', 'setupBannersSheet')
    .addItem('Setup Branches Only', 'setupBranchesSheet')
    .addItem('Setup Users Only', 'createUsersSheet')
    .addItem('Clear Current Sheet', 'clearCurrentSheet')
    .addToUi();
}

function clearCurrentSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  sheet.clear();
  SpreadsheetApp.getUi().alert('Current sheet cleared!');
  return 'Current sheet cleared!';
}

function setupMenuItemsSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName('MenuItems');
  
  if (!sheet) {
    sheet = spreadsheet.insertSheet('MenuItems');
  } else {
    sheet.clear();
  }
  
  // Copy the menu items setup from setupDemoData
  const headers = [
    'Name', 'Price', 'Original Price', 'Image URL', 
    'Badge', 'Badge Type', 'Servings', 'Discount %', 'Category'
  ];
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  
  // Add the same demo data
  const demoData = [
    // Popular items
    ['Deep Pan Creamy Supreme', 1499, null, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=400&fit=crop', 'New', 'green', 3, null, 'Popular!'],
    ['Sandwich Day Monday Deal', 749, 1098, 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400&h=400&fit=crop', null, null, null, 32, 'Popular!'],
    ['Small Pizza', 299, 449, 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&h=400&fit=crop', 'New', 'green', 1, 33, 'Popular!'],
    ['Medium Pizza', 999, 1199, 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=400&fit=crop', 'New', 'green', 2, 17, 'Popular!'],
    // Add more items as needed...
  ];
  
  if (demoData.length > 0) {
    sheet.getRange(2, 1, demoData.length, headers.length).setValues(demoData);
  }
  
  // Format
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#f3f4f6');
  for (let i = 1; i <= headers.length; i++) {
    sheet.autoResizeColumn(i);
  }
  
  SpreadsheetApp.getUi().alert('MenuItems sheet setup complete!');
}

// Banner/Slider functions
function getBanners() {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Banners');
    if (!sheet) return [];
    
    const data = sheet.getDataRange().getValues();
    const banners = [];
    
    for (let i = 1; i < data.length; i++) {
      if (!data[i][0]) continue;
      
      banners.push({
        id: i + 1, // Actual row number in sheet
        rowIndex: i + 1, // Store actual sheet row number for editing/deleting
        title: data[i][0] || '',
        subtitle: data[i][1] || '',
        image: data[i][2] || '',
        link: data[i][3] || '',
        active: data[i][4] !== false
      });
    }
    
    return banners.filter(b => b.active);
  } catch (error) {
    console.error('Error fetching banners:', error);
    return [];
  }
}

// Branch functions
function getBranches() {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Branches');
    if (!sheet) return [];
    
    const data = sheet.getDataRange().getValues();
    const branches = [];
    
    for (let i = 1; i < data.length; i++) {
      if (!data[i][0]) continue;
      
      branches.push({
        id: i + 1, // Actual row number in sheet
        rowIndex: i + 1, // Store actual sheet row number for editing/deleting
        name: data[i][0] || '',
        city: data[i][1] || '',
        area: data[i][2] || '',
        address: data[i][3] || '',
        phone: data[i][4] || '',
        timing: data[i][5] || '',
        active: data[i][6] !== false
      });
    }
    
    return branches.filter(b => b.active);
  } catch (error) {
    console.error('Error fetching branches:', error);
    return [];
  }
}

// Order functions
function submitOrder(orderData) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Orders');
    if (!sheet) {
      createOrdersSheet();
    }
    
    const orderId = 'ORD' + Date.now();
    const timestamp = new Date().toISOString();
    
    const newRow = [
      orderId,
      timestamp,
      orderData.type, // delivery or pickup
      orderData.customerName,
      orderData.phone,
      orderData.email,
      orderData.address || '',
      orderData.city || '',
      orderData.area || '',
      orderData.branch || '',
      JSON.stringify(orderData.items),
      orderData.subtotal,
      orderData.deliveryCharge || 0,
      orderData.total,
      'Pending',
      orderData.notes || ''
    ];
    
    const ordersSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Orders');
    ordersSheet.appendRow(newRow);
    
    // Send email confirmation
    sendOrderConfirmation(orderData, orderId);
    
    return { success: true, orderId: orderId, message: 'Order placed successfully!' };
  } catch (error) {
    console.error('Error submitting order:', error);
    return { success: false, message: 'Failed to place order' };
  }
}

function createOrdersSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = spreadsheet.insertSheet('Orders');
  
  const headers = [
    'Order ID', 'Timestamp', 'Type', 'Customer Name', 'Phone', 'Email',
    'Address', 'City', 'Area', 'Branch', 'Items', 'Subtotal', 
    'Delivery Charge', 'Total', 'Status', 'Notes', 'Kitchen Staff',
    'Kitchen Time', 'Rider', 'Delivery Time', 'Completed Time'
  ];
  
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#f3f4f6');
  
  return sheet;
}

function sendOrderConfirmation(orderData, orderId) {
  try {
    // This is a placeholder - in production, you'd use MailApp.sendEmail
    console.log('Order confirmation email would be sent to:', orderData.email);
    console.log('Order ID:', orderId);
  } catch (error) {
    console.error('Error sending email:', error);
  }
}

function getOrders() {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Orders');
    if (!sheet) return [];
    
    const data = sheet.getDataRange().getValues();
    const orders = [];
    
    for (let i = 1; i < data.length; i++) {
      if (!data[i][0]) continue;
      
      orders.push({
        id: data[i][0],
        timestamp: data[i][1],
        type: data[i][2],
        customerName: data[i][3],
        phone: data[i][4],
        email: data[i][5],
        address: data[i][6],
        city: data[i][7],
        area: data[i][8],
        branch: data[i][9],
        items: JSON.parse(data[i][10] || '[]'),
        subtotal: data[i][11],
        deliveryCharge: data[i][12],
        total: data[i][13],
        status: data[i][14],
        notes: data[i][15]
      });
    }
    
    return orders.reverse(); // Show newest first
  } catch (error) {
    console.error('Error fetching orders:', error);
    return [];
  }
}

function updateOrderStatus(orderId, newStatus) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Orders');
    if (!sheet) return { success: false, message: 'Orders sheet not found' };
    
    const data = sheet.getDataRange().getValues();
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === orderId) {
        sheet.getRange(i + 1, 15).setValue(newStatus); // Status column
        return { success: true, message: 'Status updated successfully' };
      }
    }
    
    return { success: false, message: 'Order not found' };
  } catch (error) {
    console.error('Error updating order status:', error);
    return { success: false, message: 'Failed to update status' };
  }
}

// Authentication functions
function authenticateUser(username, password) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
    if (!sheet) {
      // Create Users sheet if it doesn't exist
      createUsersSheet();
      return { success: false, message: 'No users found. Please set up users first.' };
    }
    
    const data = sheet.getDataRange().getValues();
    
    // Check credentials (skip header row)
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === username && data[i][1] === password) {
        return { 
          success: true, 
          user: {
            username: data[i][0],
            role: data[i][2] || 'admin',
            name: data[i][3] || username,
            contact: data[i][4] || ''
          }
        };
      }
    }
    
    return { success: false, message: 'Invalid username or password' };
  } catch (error) {
    console.error('Authentication error:', error);
    return { success: false, message: 'Authentication failed' };
  }
}

function createUsersSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = spreadsheet.insertSheet('Users');
  
  // Set headers - Added Name and Contact
  const headers = ['Username', 'Password', 'Role', 'Name', 'Contact'];
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  
  // Add default users for all roles
  const defaultUsers = [
    ['admin', 'admin123', 'admin', 'Admin User', '+92 300 1234567'],
    ['kitchen1', 'kitchen123', 'kitchen', 'Kitchen Staff 1', '+92 301 2345678'],
    ['rider1', 'rider123', 'rider', 'Rider 1', '+92 302 3456789']
  ];
  sheet.getRange(2, 1, defaultUsers.length, headers.length).setValues(defaultUsers);
  
  // Format headers
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setFontWeight('bold');
  headerRange.setBackground('#f3f4f6');
  
  return sheet;
}

// Dashboard functions
function getDashboardStats() {
  try {
    let sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('MenuItems');
    if (!sheet) {
      sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    }
    
    const data = sheet.getDataRange().getValues();
    
    // Skip header row
    const items = data.slice(1).filter(row => row[0]); // Filter out empty rows
    
    // Calculate statistics
    const totalItems = items.length;
    const categories = new Set(items.map(row => row[8])).size; // Unique categories
    const totalValue = items.reduce((sum, row) => sum + (row[1] || 0), 0);
    const discountedItems = items.filter(row => row[7]).length; // Items with discount
    
    // Get orders count
    const ordersSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Orders');
    let totalOrders = 0;
    if (ordersSheet) {
      const ordersData = ordersSheet.getDataRange().getValues();
      totalOrders = ordersData.length - 1; // Minus header
    }
    
    return {
      totalItems,
      categories,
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

// CRUD Operations for Menu Items
function addMenuItem(item) {
  try {
    let sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('MenuItems');
    if (!sheet) {
      // Create MenuItems sheet if it doesn't exist
      sheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet('MenuItems');
      // Add headers
      const headers = ['Name', 'Price', 'Original Price', 'Image URL', 'Badge', 'Badge Type', 'Servings', 'Discount %', 'Category'];
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#f3f4f6');
    }
    
    // Check if headers exist, if not add them
    const firstRow = sheet.getRange(1, 1, 1, 9).getValues()[0];
    if (!firstRow[0] || firstRow[0] === '') {
      const headers = ['Name', 'Price', 'Original Price', 'Image URL', 'Badge', 'Badge Type', 'Servings', 'Discount %', 'Category'];
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#f3f4f6');
    }
    
    // Handle image upload if base64 image is provided
    let imageUrl = item.image || 'https://via.placeholder.com/400';
    if (item.imageBase64) {
      try {
        imageUrl = uploadImageToDrive(item.imageBase64, item.imageName || item.name + '_image.jpg');
      } catch (error) {
        console.error('Error uploading image:', error);
        // Keep the default or existing image URL if upload fails
      }
    } else if (item.image && !item.image.startsWith('https://lh3.google.com/u/0/d/')) {
      // If an image URL is provided but not in the correct format, keep it as is
      imageUrl = item.image;
    }
    
    const newRow = [
      item.name,
      item.price,
      item.originalPrice || null,
      imageUrl,
      item.badge || '',
      item.badgeType || '',
      item.servings || null,
      item.discount || null,
      item.category || 'Popular!'
    ];
    
    sheet.appendRow(newRow);
    return { success: true, message: 'Item added successfully', imageUrl: imageUrl };
  } catch (error) {
    console.error('Error adding item:', error);
    return { success: false, message: 'Failed to add item' };
  }
}

function updateMenuItem(itemId, item) {
  try {
    let sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('MenuItems');
    if (!sheet) {
      return { success: false, message: 'MenuItems sheet not found' };
    }
    
    // itemId is the actual row number in the sheet (including header)
    // So we use itemId directly without adding 1
    const actualRow = itemId
    
    // Handle image upload if base64 image is provided
    let imageUrl = item.image || 'https://via.placeholder.com/400';
    if (item.imageBase64) {
      try {
        imageUrl = uploadImageToDrive(item.imageBase64, item.imageName || item.name + '_image.jpg');
      } catch (error) {
        console.error('Error uploading image:', error);
        // Keep the existing image URL if upload fails
        imageUrl = item.image || 'https://via.placeholder.com/400';
      }
    } else if (item.image && !item.image.startsWith('https://lh3.google.com/u/0/d/')) {
      // If an image URL is provided but not in the correct format, keep it as is
      imageUrl = item.image;
    }
    
    const range = sheet.getRange(actualRow, 1, 1, 9); // actualRow already includes header offset
    
    const updatedRow = [
      item.name,
      item.price,
      item.originalPrice || null,
      imageUrl,
      item.badge || '',
      item.badgeType || '',
      item.servings || null,
      item.discount || null,
      item.category || 'Popular!'
    ];
    
    range.setValues([updatedRow]);
    return { success: true, message: 'Item updated successfully', rowUpdated: actualRow };
  } catch (error) {
    console.error('Error updating item:', error);
    return { success: false, message: 'Failed to update item' };
  }
}

function deleteMenuItem(itemId) {
  try {
    let sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('MenuItems');
    if (!sheet) {
      return { success: false, message: 'MenuItems sheet not found' };
    }
    
    // itemId is the actual row number in the sheet (including header)
    // So we use itemId directly
    sheet.deleteRow(itemId); // itemId already includes header offset
    return { success: true, message: 'Item deleted successfully' };
  } catch (error) {
    console.error('Error deleting item:', error);
    return { success: false, message: 'Failed to delete item' };
  }
}

// CRUD Operations for Branches
function addBranch(branch) {
  try {
    let sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Branches');
    if (!sheet) {
      // Create Branches sheet if it doesn't exist
      sheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet('Branches');
      const headers = ['Name', 'City', 'Area', 'Address', 'Phone', 'Timing', 'Active'];
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#f3f4f6');
    }
    
    // Check if headers exist, if not add them
    const firstRow = sheet.getRange(1, 1, 1, 7).getValues()[0];
    if (!firstRow[0] || firstRow[0] === '') {
      const headers = ['Name', 'City', 'Area', 'Address', 'Phone', 'Timing', 'Active'];
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#f3f4f6');
    }
    
    const newRow = [
      branch.name,
      branch.city,
      branch.area,
      branch.address,
      branch.phone,
      branch.timing,
      branch.active !== false
    ];
    
    sheet.appendRow(newRow);
    return { success: true, message: 'Branch added successfully' };
  } catch (error) {
    console.error('Error adding branch:', error);
    return { success: false, message: 'Failed to add branch' };
  }
}

function updateBranch(branchId, branch) {
  try {
    let sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Branches');
    if (!sheet) {
      return { success: false, message: 'Branches sheet not found' };
    }
    
    // branchId is the actual row number in the sheet (including header)
    const actualRow = branchId;
    const range = sheet.getRange(actualRow, 1, 1, 7); // actualRow already includes header offset
    
    const updatedRow = [
      branch.name,
      branch.city,
      branch.area,
      branch.address,
      branch.phone,
      branch.timing,
      branch.active !== false
    ];
    
    range.setValues([updatedRow]);
    return { success: true, message: 'Branch updated successfully', rowUpdated: actualRow };
  } catch (error) {
    console.error('Error updating branch:', error);
    return { success: false, message: 'Failed to update branch' };
  }
}

function deleteBranch(branchId) {
  try {
    let sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Branches');
    if (!sheet) {
      return { success: false, message: 'Branches sheet not found' };
    }
    
    // branchId is the actual row number in the sheet (including header)
    sheet.deleteRow(branchId); // branchId already includes header offset
    return { success: true, message: 'Branch deleted successfully' };
  } catch (error) {
    console.error('Error deleting branch:', error);
    return { success: false, message: 'Failed to delete branch' };
  }
}

// CRUD Operations for Banners
function addBanner(banner) {
  try {
    let sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Banners');
    if (!sheet) {
      // Create Banners sheet if it doesn't exist
      sheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet('Banners');
      const headers = ['Title', 'Subtitle', 'Image', 'Link', 'Active'];
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#f3f4f6');
    }
    
    // Check if headers exist, if not add them
    const firstRow = sheet.getRange(1, 1, 1, 5).getValues()[0];
    if (!firstRow[0] || firstRow[0] === '') {
      const headers = ['Title', 'Subtitle', 'Image', 'Link', 'Active'];
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#f3f4f6');
    }
    
    // Handle image upload if base64 image is provided
    let imageUrl = banner.image || '';
    if (banner.imageBase64) {
      try {
        imageUrl = uploadImageToDrive(banner.imageBase64, banner.imageName || 'banner_' + new Date().getTime() + '.jpg');
      } catch (error) {
        console.error('Error uploading banner image:', error);
      }
    }
    
    const newRow = [
      banner.title,
      banner.subtitle,
      imageUrl,
      banner.link,
      banner.active !== false
    ];
    
    sheet.appendRow(newRow);
    return { success: true, message: 'Banner added successfully' };
  } catch (error) {
    console.error('Error adding banner:', error);
    return { success: false, message: 'Failed to add banner' };
  }
}

function updateBanner(bannerId, banner) {
  try {
    let sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Banners');
    if (!sheet) {
      return { success: false, message: 'Banners sheet not found' };
    }
    
    // Handle image upload if base64 image is provided
    let imageUrl = banner.image || '';
    if (banner.imageBase64) {
      try {
        imageUrl = uploadImageToDrive(banner.imageBase64, banner.imageName || 'banner_' + new Date().getTime() + '.jpg');
      } catch (error) {
        console.error('Error uploading banner image:', error);
        imageUrl = banner.image || '';
      }
    }
    
    // bannerId is the actual row number in the sheet (including header)
    const actualRow = bannerId;
    const range = sheet.getRange(actualRow, 1, 1, 5); // actualRow already includes header offset
    
    const updatedRow = [
      banner.title,
      banner.subtitle,
      imageUrl,
      banner.link,
      banner.active !== false
    ];
    
    range.setValues([updatedRow]);
    return { success: true, message: 'Banner updated successfully', rowUpdated: actualRow };
  } catch (error) {
    console.error('Error updating banner:', error);
    return { success: false, message: 'Failed to update banner' };
  }
}

function deleteBanner(bannerId) {
  try {
    let sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Banners');
    if (!sheet) {
      return { success: false, message: 'Banners sheet not found' };
    }
    
    // bannerId is the actual row number in the sheet (including header)
    sheet.deleteRow(bannerId); // bannerId already includes header offset
    return { success: true, message: 'Banner deleted successfully' };
  } catch (error) {
    console.error('Error deleting banner:', error);
    return { success: false, message: 'Failed to delete banner' };
  }
}

// Kitchen Functions
function getKitchenOrders() {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Orders');
    if (!sheet) return [];
    
    const data = sheet.getDataRange().getValues();
    const orders = [];
    
    for (let i = 1; i < data.length; i++) {
      if (!data[i][0]) continue;
      
      // Only show Confirmed and Preparing orders to kitchen
      if (data[i][14] === 'Confirmed' || data[i][14] === 'Preparing') {
        orders.push({
          id: data[i][0],
          timestamp: data[i][1],
          type: data[i][2],
          customerName: data[i][3],
          phone: data[i][4],
          email: data[i][5],
          address: data[i][6],
          city: data[i][7],
          area: data[i][8],
          branch: data[i][9],
          items: JSON.parse(data[i][10] || '[]'),
          subtotal: data[i][11],
          deliveryCharge: data[i][12],
          total: data[i][13],
          status: data[i][14],
          notes: data[i][15],
          kitchenStaff: data[i][16],
          kitchenTime: data[i][17],
          rowIndex: i + 1 // Store row index for updates
        });
      }
    }
    
    return orders.reverse(); // Show newest first
  } catch (error) {
    console.error('Error fetching kitchen orders:', error);
    return [];
  }
}

function updateKitchenStatus(orderId, newStatus, kitchenStaff) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Orders');
    if (!sheet) return { success: false, message: 'Orders sheet not found' };
    
    const data = sheet.getDataRange().getValues();
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === orderId) {
        sheet.getRange(i + 1, 15).setValue(newStatus); // Status column (15)
        sheet.getRange(i + 1, 17).setValue(kitchenStaff); // Kitchen Staff column (17)
        
        if (newStatus === 'Preparing') {
          sheet.getRange(i + 1, 18).setValue(new Date().toISOString()); // Kitchen Time column (18)
        } else if (newStatus === 'Ready') {
          sheet.getRange(i + 1, 19).setValue(new Date().toISOString()); // Ready Time - using Rider column (19) temporarily
        }
        
        return { success: true, message: 'Status updated successfully' };
      }
    }
    
    return { success: false, message: 'Order not found' };
  } catch (error) {
    console.error('Error updating kitchen status:', error);
    return { success: false, message: 'Failed to update status' };
  }
}

function getKitchenHistory(username) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Orders');
    if (!sheet) return [];
    
    const data = sheet.getDataRange().getValues();
    const orders = [];
    
    for (let i = 1; i < data.length; i++) {
      if (!data[i][0]) continue;
      
      // Show orders handled by this kitchen staff (status is Ready or beyond)
      if (data[i][16] === username && ['Ready', 'Out for Delivery', 'Delivered'].includes(data[i][14])) {
        orders.push({
          id: data[i][0],
          timestamp: data[i][1],
          orderType: data[i][2],
          type: data[i][2], // Keep for backward compatibility
          customerName: data[i][3],
          customerPhone: data[i][4],
          email: data[i][5],
          address: data[i][6],
          area: data[i][7],
          landmark: data[i][8],
          instructions: data[i][9],
          items: JSON.parse(data[i][10] || '[]'),
          subtotal: data[i][11],
          deliveryCharge: data[i][12],
          total: data[i][13],
          status: data[i][14],
          paymentMethod: data[i][15],
          kitchenStaff: data[i][16],
          kitchenTime: data[i][17],
          readyTime: data[i][18] || data[i][19], // Use Rider column as readyTime if column 18 is empty
          rider: data[i][19],
          deliveryTime: data[i][20],
          completedTime: data[i][21]
        });
      }
    }
    
    return orders.reverse();
  } catch (error) {
    console.error('Error fetching kitchen history:', error);
    return [];
  }
}

// Rider Functions
function getRiderOrders() {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Orders');
    if (!sheet) return [];
    
    const data = sheet.getDataRange().getValues();
    const orders = [];
    
    for (let i = 1; i < data.length; i++) {
      if (!data[i][0]) continue;
      
      // Show Ready and Out for Delivery orders to riders (both delivery and pickup)
      if ((data[i][14] === 'Ready' || data[i][14] === 'Out for Delivery')) {
        orders.push({
          id: data[i][0],
          timestamp: data[i][1],
          type: data[i][2],
          customerName: data[i][3],
          phone: data[i][4],
          email: data[i][5],
          address: data[i][6],
          city: data[i][7],
          area: data[i][8],
          items: JSON.parse(data[i][10] || '[]'),
          total: data[i][13],
          status: data[i][14],
          notes: data[i][15],
          rowIndex: i + 1
        });
      }
    }
    
    return orders.reverse();
  } catch (error) {
    console.error('Error fetching rider orders:', error);
    return [];
  }
}

function updateRiderStatus(orderId, newStatus, riderName) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Orders');
    if (!sheet) return { success: false, message: 'Orders sheet not found' };
    
    const data = sheet.getDataRange().getValues();
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === orderId) {
        sheet.getRange(i + 1, 15).setValue(newStatus); // Status column
        sheet.getRange(i + 1, 19).setValue(riderName); // Rider column
        
        if (newStatus === 'Out for Delivery') {
          sheet.getRange(i + 1, 20).setValue(new Date().toISOString()); // Delivery Time
        } else if (newStatus === 'Delivered') {
          sheet.getRange(i + 1, 21).setValue(new Date().toISOString()); // Completed Time
        }
        
        return { success: true, message: 'Status updated successfully' };
      }
    }
    
    return { success: false, message: 'Order not found' };
  } catch (error) {
    console.error('Error updating rider status:', error);
    return { success: false, message: 'Failed to update status' };
  }
}

function getRiderHistory(username) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Orders');
    if (!sheet) return [];
    
    const data = sheet.getDataRange().getValues();
    const orders = [];
    
    for (let i = 1; i < data.length; i++) {
      if (!data[i][0]) continue;
      
      // Show orders delivered by this rider (column 19 is Rider)
      if (data[i][18] === username) {
        orders.push({
          id: data[i][0],
          timestamp: data[i][1],
          customerName: data[i][3],
          phone: data[i][4],
          address: data[i][6],
          area: data[i][8],
          city: data[i][7],
          total: data[i][13],
          status: data[i][14],
          deliveryTime: data[i][19],
          completedTime: data[i][20]
        });
      }
    }
    
    return orders.reverse();
  } catch (error) {
    console.error('Error fetching rider history:', error);
    return [];
  }
}

// Order Tracking Function
function getOrderStatus(orderId) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Orders');
    if (!sheet) return { success: false, message: 'Orders sheet not found' };
    
    const data = sheet.getDataRange().getValues();
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === orderId) {
        const order = {
          id: data[i][0],
          timestamp: data[i][1],
          type: data[i][2],
          customerName: data[i][3],
          phone: data[i][4],
          email: data[i][5],
          address: data[i][6],
          city: data[i][7],
          area: data[i][8],
          branch: data[i][9],
          items: JSON.parse(data[i][10] || '[]'),
          subtotal: data[i][11],
          deliveryCharge: data[i][12],
          total: data[i][13],
          status: data[i][14],
          notes: data[i][15],
          kitchenStaff: data[i][16],
          kitchenTime: data[i][17],
          rider: data[i][18],
          deliveryTime: data[i][19],
          completedTime: data[i][20]
        };
        
        // Get rider details if assigned
        if (order.rider) {
          const usersSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
          if (usersSheet) {
            const usersData = usersSheet.getDataRange().getValues();
            for (let j = 1; j < usersData.length; j++) {
              if (usersData[j][0] === order.rider) {
                order.riderName = usersData[j][3] || order.rider;
                order.riderContact = usersData[j][4] || '';
                break;
              }
            }
          }
        }
        
        return { success: true, order: order };
      }
    }
    
    return { success: false, message: 'Order not found' };
  } catch (error) {
    console.error('Error fetching order status:', error);
    return { success: false, message: 'Failed to fetch order status' };
  }
}

// User Management Functions
function getUsers() {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
    if (!sheet) return [];
    
    const data = sheet.getDataRange().getValues();
    const users = [];
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][0]) {
        users.push({
          username: data[i][0],
          password: data[i][1],
          role: data[i][2],
          name: data[i][3],
          contact: data[i][4],
          rowIndex: i + 1
        });
      }
    }
    
    return users;
  } catch (error) {
    console.error('Error fetching users:', error);
    return [];
  }
}

function addUser(userData) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
    if (!sheet) {
      return { success: false, message: 'Users sheet not found' };
    }
    
    // Check if username already exists
    const data = sheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === userData.username) {
        return { success: false, message: 'Username already exists' };
      }
    }
    
    // Add new user
    sheet.appendRow([
      userData.username,
      userData.password,
      userData.role,
      userData.name,
      userData.contact
    ]);
    
    return { success: true, message: 'User added successfully' };
  } catch (error) {
    console.error('Error adding user:', error);
    return { success: false, message: 'Failed to add user' };
  }
}

function updateUser(rowIndex, userData) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
    if (!sheet) {
      return { success: false, message: 'Users sheet not found' };
    }
    
    // Update user data
    const range = sheet.getRange(rowIndex, 1, 1, 5);
    range.setValues([[
      userData.username,
      userData.password,
      userData.role,
      userData.name,
      userData.contact
    ]]);
    
    return { success: true, message: 'User updated successfully' };
  } catch (error) {
    console.error('Error updating user:', error);
    return { success: false, message: 'Failed to update user' };
  }
}

function deleteUser(rowIndex) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
    if (!sheet) {
      return { success: false, message: 'Users sheet not found' };
    }
    
    sheet.deleteRow(rowIndex);
    return { success: true, message: 'User deleted successfully' };
  } catch (error) {
    console.error('Error deleting user:', error);
    return { success: false, message: 'Failed to delete user' };
  }
}