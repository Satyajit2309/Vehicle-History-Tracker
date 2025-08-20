const express = require('express');
const { 
  applyForGarage, 
  getMyGarage, 
  approveGarage, 
  rejectGarage, 
  getPendingGarages 
} = require('../controllers/garageController');
const { authenticate, adminOnly, garageOrAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/apply', authenticate, applyForGarage);
router.get('/me', authenticate, getMyGarage);
router.post('/:wallet/approve', authenticate, adminOnly, approveGarage);
router.post('/:wallet/reject', authenticate, adminOnly, rejectGarage);
router.get('/pending', authenticate, adminOnly, getPendingGarages);

module.exports = router;