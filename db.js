const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'db.json');

const SEED_PRODUCTS = [
  {
    id: "prod-1",
    name: "Wireless ANC Headphones",
    description: "Premium active noise-canceling headphones with 40-hour battery life and high-fidelity sound quality.",
    price: 199.99,
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60",
    category: "Electronics",
    stock: 25
  },
  {
    id: "prod-2",
    name: "Minimalist Leather Wallet",
    description: "Sleek, genuine full-grain leather wallet with RFID blocking technology and slim card slots.",
    price: 45.00,
    imageUrl: "https://images.unsplash.com/photo-1627124765135-56c2c779424e?w=500&auto=format&fit=crop&q=60",
    category: "Accessories",
    stock: 40
  },
  {
    id: "prod-3",
    name: "Premium Cotton Hoodie",
    description: "Ultra-soft heavyweight fleece hoodie, pre-shrunk and tailored for a modern, cozy fit.",
    price: 65.00,
    imageUrl: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500&auto=format&fit=crop&q=60",
    category: "Apparel",
    stock: 50
  },
  {
    id: "prod-4",
    name: "Ergonomic Mechanical Keyboard",
    description: "Compact 75% mechanical keyboard with hot-swappable tactile brown switches and RGB backlighting.",
    price: 129.99,
    imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop&q=60",
    category: "Electronics",
    stock: 12
  },
  {
    id: "prod-5",
    name: "Stainless Steel Water Bottle",
    description: "Double-walled vacuum insulated bottle that keeps your drinks cold for 24 hours or hot for 12 hours.",
    price: 29.99,
    imageUrl: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&auto=format&fit=crop&q=60",
    category: "Kitchen",
    stock: 35
  },
  {
    id: "prod-6",
    name: "Premium Canvas Backpack",
    description: "Water-resistant travel backpack with dedicated 15.6 inch laptop sleeve and ergonomic straps.",
    price: 79.99,
    imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&auto=format&fit=crop&q=60",
    category: "Accessories",
    stock: 20
  },
  {
    id: "prod-7",
    name: "Smart Fitness Watch",
    description: "Advanced health tracking smartwatch with AMOLED display, heart rate monitor, and GPS tracking.",
    price: 149.99,
    imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60",
    category: "Electronics",
    stock: 18
  },
  {
    id: "prod-8",
    name: "Pour-Over Artisan Coffee Maker",
    description: "Heat-resistant borosilicate glass carafe with permanent stainless steel mesh filter for rich flavor.",
    price: 42.50,
    imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500&auto=format&fit=crop&q=60",
    category: "Kitchen",
    stock: 30
  },
  {
    id: "prod-9",
    name: "Classic Polarized Sunglasses",
    description: "Timeless unisex frame design with UV400 protective polarized lenses and durable steel hinges.",
    price: 55.00,
    imageUrl: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500&auto=format&fit=crop&q=60",
    category: "Accessories",
    stock: 45
  },
  {
    id: "prod-10",
    name: "Denim Jacket Classic Edition",
    description: "Vintage wash 100% cotton denim jacket with button closure and chest flap pockets.",
    price: 89.99,
    imageUrl: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500&auto=format&fit=crop&q=60",
    category: "Apparel",
    stock: 22
  },
  {
    id: "prod-11",
    name: "True Wireless Earbuds Pro",
    description: "Compact wireless earbuds with touch controls, IPX7 water resistance, and crystal-clear calls.",
    price: 119.00,
    imageUrl: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&auto=format&fit=crop&q=60",
    category: "Electronics",
    stock: 15
  },
  {
    id: "prod-12",
    name: "Pre-Seasoned Cast Iron Skillet",
    description: "Heavy-duty 10.25 inch cast iron frying pan for perfect searing, baking, braising, and frying.",
    price: 54.99,
    imageUrl: "https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=500&auto=format&fit=crop&q=60",
    category: "Kitchen",
    stock: 28
  },
  {
    id: "prod-13",
    name: "Urban Cushioned Running Shoes",
    description: "Lightweight breathable mesh sneakers with responsive foam cushioning for ultimate daily comfort.",
    price: 110.00,
    imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60",
    category: "Apparel",
    stock: 16
  },
  {
    id: "prod-14",
    name: "Acoustic Desktop Bluetooth Speaker",
    description: "Retro wooden cabinet speaker with deep bass radiator, 3.5mm AUX input, and Bluetooth 5.2.",
    price: 85.00,
    imageUrl: "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=500&auto=format&fit=crop&q=60",
    category: "Electronics",
    stock: 14
  }
];

function initDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initialData = {
      users: [],
      products: SEED_PRODUCTS,
      orders: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf8');
  }
}

function readDB() {
  initDB();
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading database file, returning empty schema:', error);
    return { users: [], products: SEED_PRODUCTS, orders: [] };
  }
}

function writeDB(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error('Error writing to database file:', error);
    throw new Error('Database write operation failed');
  }
}

// --- USER OPERATIONS ---

function getUsers() {
  return readDB().users;
}

function findUserByUsername(username) {
  const users = getUsers();
  return users.find(u => u.username.toLowerCase() === username.toLowerCase());
}

function findUserById(id) {
  const users = getUsers();
  return users.find(u => u.id === id);
}

function createUser(userData) {
  const db = readDB();
  const newUser = {
    id: 'user-' + Date.now().toString(),
    username: userData.username,
    passwordHash: userData.passwordHash,
    role: userData.role || 'User', // Admin or User
    createdAt: new Date().toISOString()
  };
  db.users.push(newUser);
  writeDB(db);
  return newUser;
}

// --- PRODUCT OPERATIONS ---

function getProducts() {
  return readDB().products;
}

function findProductById(id) {
  return getProducts().find(p => p.id === id);
}

function createProduct(prodData) {
  const db = readDB();
  const newProduct = {
    id: 'prod-' + Date.now().toString(),
    name: prodData.name,
    description: prodData.description || '',
    price: parseFloat(prodData.price) || 0.00,
    imageUrl: prodData.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60',
    category: prodData.category || 'General',
    stock: parseInt(prodData.stock) || 0
  };
  db.products.push(newProduct);
  writeDB(db);
  return newProduct;
}

function updateProduct(id, prodData) {
  const db = readDB();
  const idx = db.products.findIndex(p => p.id === id);
  if (idx === -1) return null;

  db.products[idx] = {
    ...db.products[idx],
    name: prodData.name !== undefined ? prodData.name : db.products[idx].name,
    description: prodData.description !== undefined ? prodData.description : db.products[idx].description,
    price: prodData.price !== undefined ? parseFloat(prodData.price) : db.products[idx].price,
    imageUrl: prodData.imageUrl !== undefined ? prodData.imageUrl : db.products[idx].imageUrl,
    category: prodData.category !== undefined ? prodData.category : db.products[idx].category,
    stock: prodData.stock !== undefined ? parseInt(prodData.stock) : db.products[idx].stock
  };
  
  writeDB(db);
  return db.products[idx];
}

function deleteProduct(id) {
  const db = readDB();
  const initialLength = db.products.length;
  db.products = db.products.filter(p => p.id !== id);
  
  if (db.products.length === initialLength) return false;
  
  writeDB(db);
  return true;
}

// --- ORDER OPERATIONS ---

function getOrders() {
  return readDB().orders;
}

function getOrdersForUser(userId) {
  return getOrders().filter(o => o.userId === userId);
}

function createOrder(orderData, userId, username) {
  const db = readDB();
  
  // Verify and update stock for all items
  const itemsToPurchase = [];
  let subtotal = 0;

  for (const item of orderData.items) {
    const product = db.products.find(p => p.id === item.productId);
    if (!product) {
      throw new Error(`Product ${item.name || item.productId} not found`);
    }
    if (product.stock < item.quantity) {
      throw new Error(`Insufficient stock for ${product.name}. Available: ${product.stock}`);
    }
    
    // Deduct stock
    product.stock -= item.quantity;
    
    subtotal += product.price * item.quantity;
    itemsToPurchase.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: item.quantity
    });
  }

  const tax = subtotal * 0.08;
  const grandTotal = subtotal + tax;
  const txnId = 'TXN-' + Math.floor(100000 + Math.random() * 900000).toString();

  const newOrder = {
    id: 'ord-' + Date.now().toString(),
    userId: userId,
    username: username,
    items: itemsToPurchase,
    subtotal: parseFloat(subtotal.toFixed(2)),
    tax: parseFloat(tax.toFixed(2)),
    totalAmount: parseFloat(grandTotal.toFixed(2)),
    transactionId: txnId,
    shippingAddress: orderData.shippingAddress || {
      name: username,
      address: '123 Main St',
      city: 'Metropolis',
      zip: '10001'
    },
    paymentInfo: orderData.paymentInfo || {
      cardMasked: '•••• 9012',
      txnId: txnId
    },
    status: 'Pending', // Pending, Shipped, Delivered
    createdAt: new Date().toISOString()
  };

  db.orders.push(newOrder);
  writeDB(db);
  return newOrder;
}

function updateOrderStatus(orderId, nextStatus) {
  const db = readDB();
  const idx = db.orders.findIndex(o => o.id === orderId);
  if (idx === -1) return null;

  db.orders[idx].status = nextStatus; // Pending, Shipped, Delivered
  writeDB(db);
  return db.orders[idx];
}

module.exports = {
  getUsers,
  findUserByUsername,
  findUserById,
  createUser,
  getProducts,
  findProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getOrders,
  getOrdersForUser,
  createOrder,
  updateOrderStatus
};
