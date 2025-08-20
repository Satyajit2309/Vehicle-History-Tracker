const express = require('express');
const { 
  getVehicle, 
  mintVehicle, 
  generateVehicleQR, 
  getLatestVehicles 
} = require('../controllers/vehicleController');
const { authenticate, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', getLatestVehicles);
router.get('/:tokenId', getVehicle);
router.post('/mint', authenticate, adminOnly, mintVehicle);
router.post('/:tokenId/qr', authenticate, adminOnly, generateVehicleQR);

module.exports = router;