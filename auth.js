const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'storeflow-ecommerce-jwt-secret-key-987654321';

function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  
  if (!authHeader) {
    return res.status(401).json({ error: 'No authorization token provided' });
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ error: 'Token format must be Bearer <token>' });
  }

  const token = parts[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    req.username = decoded.username;
    req.role = decoded.role; // User or Admin
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
}

// Role validator for Admin access
function requireAdmin(req, res, next) {
  if (req.role !== 'Admin') {
    return res.status(403).json({ error: 'Access forbidden. Administrator privileges required.' });
  }
  next();
}

module.exports = {
  authMiddleware,
  requireAdmin,
  JWT_SECRET
};
