const express = require('express');
const { 
  getNonce, 
  verifySignature, 
  getProfile, 
  updateProfile 
} = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/nonce', getNonce);
router.post('/verify', verifySignature);
router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, updateProfile);

module.exports = router;