const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');
const User = require('../models/User');
const { verifyMessage, toChecksumAddress } = require('../utils/web3Utils');
const { authSchema } = require('../utils/validators');

const generateToken = (user) => {
  return jwt.sign(
    { 
      wallet: user.wallet, 
      role: user.role,
      email: user.email
    },
    jwtSecret,
    { expiresIn: '7d' }
  );
};

const getNonce = async (req, res) => {
  try {
    const { wallet } = req.query;
    
    if (!wallet) {
      return res.status(400).json({ error: 'Wallet address is required' });
    }

    const checksumWallet = toChecksumAddress(wallet);
    let user = await User.findOne({ wallet: checksumWallet.toLowerCase() });
    
    if (!user) {
      // Create new user with USER role by default
      user = new User({ 
        wallet: checksumWallet.toLowerCase(),
        nonce: Math.floor(Math.random() * 1000000).toString(),
        role: 'USER' // Default role
      });
      await user.save();
    }

    res.json({ 
      nonce: user.nonce,
      exists: !!user 
    });
  } catch (error) {
    console.error('Get nonce error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const verifySignature = async (req, res) => {
  try {
    const { error, value } = authSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { wallet, signature, nonce } = value;
    const checksumWallet = toChecksumAddress(wallet);
    const normalizedWallet = checksumWallet.toLowerCase();

    const user = await User.findOne({ wallet: normalizedWallet });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.nonce !== nonce) {
      return res.status(401).json({ error: 'Invalid nonce' });
    }

    const message = `Sign this message to authenticate: ${nonce}`;
    const isValid = verifyMessage(message, signature, wallet);

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid signature' });
    }

    // Update nonce for security
    user.nonce = Math.floor(Math.random() * 1000000).toString();
    await user.save();

    const token = generateToken(user);
    
    res.json({
      token,
      user: {
        wallet: user.wallet,
        role: user.role,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Verify signature error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getProfile = async (req, res) => {
  try {
    res.json({
      user: {
        wallet: req.user.wallet,
        role: req.user.role,
        email: req.user.email
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { email } = req.body;
    
    if (email) {
      req.user.email = email;
      await req.user.save();
    }

    res.json({
      message: 'Profile updated successfully',
      user: {
        wallet: req.user.wallet,
        role: req.user.role,
        email: req.user.email
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getNonce,
  verifySignature,
  getProfile,
  updateProfile
};