const express = require('express');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const db = require('./db');
const { authMiddleware, requireAdmin, JWT_SECRET } = require('./auth');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend')));

// --- AUTH ROUTERS ---

// Auth - Register
app.post('/api/auth/register', (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  if (username.length < 3 || password.length < 6) {
    return res.status(400).json({ 
      error: 'Username must be at least 3 characters and password at least 6 characters' 
    });
  }

  const existingUser = db.findUserByUsername(username);
  if (existingUser) {
    return res.status(400).json({ error: 'Username is already taken' });
  }

  // Allow selecting role (Admin or User) for development demo purposes
  const userRole = (role === 'Admin') ? 'Admin' : 'User';

  const passwordHash = bcrypt.hashSync(password, 10);
  const newUser = db.createUser({
    username,
    passwordHash,
    role: userRole
  });

  const token = jwt.sign(
    { id: newUser.id, username: newUser.username, role: newUser.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.status(201).json({
    token,
    user: {
      id: newUser.id,
      username: newUser.username,
      role: newUser.role
    }
  });
});

// Auth - Login
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const user = db.findUserByUsername(username);
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      role: user.role
    }
  });
});


// --- PRODUCT CATALOG ROUTERS ---

// Get All Products (Public)
app.get('/api/products', (req, res) => {
  const products = db.getProducts();
  res.json(products);
});

// Get Single Product (Public)
app.get('/api/products/:id', (req, res) => {
  const product = db.findProductById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(product);
});

// Create Product (Admin Only)
app.post('/api/products', authMiddleware, requireAdmin, (req, res) => {
  const { name, description, price, imageUrl, category, stock } = req.body;

  if (!name || !price || stock === undefined) {
    return res.status(400).json({ error: 'Name, price, and stock are required' });
  }

  try {
    const newProduct = db.createProduct({
      name,
      description,
      price,
      imageUrl,
      category,
      stock
    });
    res.status(201).json(newProduct);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update Product (Admin Only)
app.put('/api/products/:id', authMiddleware, requireAdmin, (req, res) => {
  const productId = req.params.id;
  const { name, description, price, imageUrl, category, stock } = req.body;

  const updated = db.updateProduct(productId, {
    name,
    description,
    price,
    imageUrl,
    category,
    stock
  });

  if (!updated) {
    return res.status(404).json({ error: 'Product not found' });
  }

  res.json(updated);
});

// Delete Product (Admin Only)
app.delete('/api/products/:id', authMiddleware, requireAdmin, (req, res) => {
  const deleted = db.deleteProduct(req.params.id);
  
  if (!deleted) {
    return res.status(404).json({ error: 'Product not found' });
  }

  res.json({ message: 'Product deleted successfully', id: req.params.id });
});


// --- ORDER MANAGEMENT ROUTERS ---

// Get Logged In User's Orders
app.get('/api/orders', authMiddleware, (req, res) => {
  const orders = db.getOrdersForUser(req.userId);
  res.json(orders);
});

// Checkout Cart & Create Order
app.post('/api/orders', authMiddleware, (req, res) => {
  const { items, shippingAddress, paymentInfo } = req.body; // Array of { productId, quantity }

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Order must contain at least one item' });
  }

  try {
    const newOrder = db.createOrder({ items, shippingAddress, paymentInfo }, req.userId, req.username);
    res.status(201).json(newOrder);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get All Orders (Admin Only)
app.get('/api/orders/all', authMiddleware, requireAdmin, (req, res) => {
  const orders = db.getOrders();
  res.json(orders);
});

// Update Order Status (Admin Only)
app.put('/api/orders/:id/status', authMiddleware, requireAdmin, (req, res) => {
  const orderId = req.params.id;
  const { status } = req.body; // Pending, Shipped, Delivered

  if (!['Pending', 'Shipped', 'Delivered'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status. Choose Pending, Shipped, or Delivered.' });
  }

  const updated = db.updateOrderStatus(orderId, status);
  if (!updated) {
    return res.status(404).json({ error: 'Order not found' });
  }

  res.json(updated);
});

// Wildcard routing to serve HTML (SPA fallback)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(PORT, () => {
  console.log(`E-Commerce server running on port ${PORT}`);
});
