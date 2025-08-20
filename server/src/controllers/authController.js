const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');
const User = require('../models/User');
const { verifyMessage } = require('../utils/web3Utils');
const { authSchema } = require('../utils/validators');

const generateToken = (user) => {
  return jwt.sign(
    { 
      wallet: user.wallet, 
      role: user.role 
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

    let user = await User.findOne({ wallet: wallet.toLowerCase() });
    
    if (!user) {
      user = new User({ 
        wallet: wallet.toLowerCase(),
        nonce: Math.floor(Math.random() * 1000000).toString()
      });
      await user.save();
    }

    res.json({ nonce: user.nonce });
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
    const normalizedWallet = wallet.toLowerCase();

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

module.exports = {
  getNonce,
  verifySignature
};