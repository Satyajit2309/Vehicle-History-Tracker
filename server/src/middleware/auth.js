const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');
const User = require('../models/User');

const authenticate = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, jwtSecret);
    const user = await User.findOne({ wallet: decoded.wallet.toLowerCase() });
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid token.' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(400).json({ error: 'Invalid token.' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Access denied. Admin required.' });
  }
  next();
};

const garageOrAdmin = (req, res, next) => {
  if (req.user.role !== 'GARAGE' && req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Access denied. Garage or admin required.' });
  }
  next();
};

module.exports = {
  authenticate,
  adminOnly,
  garageOrAdmin
};