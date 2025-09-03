const express = require('express');
const VehicleIndex = require('../models/VehicleIndex'); // ✅ import your model
const { 
  getVehicle, 
  mintVehicle, 
  generateVehicleQR, 
  getLatestVehicles 
} = require('../controllers/vehicleController');
const { authenticate, adminOnly } = require('../middleware/auth');

const router = express.Router();

// ✅ Existing routes
router.get('/', getLatestVehicles);
router.get('/:tokenId', getVehicle);
router.post('/mint', authenticate, adminOnly, mintVehicle);
router.post('/:tokenId/qr', authenticate, adminOnly, generateVehicleQR);

// ✅ New route: Get vehicles by owner address
router.get('/owner/:owner', async (req, res) => {
  try {
    const { owner } = req.params;

    // Basic validation for Ethereum address
    if (!owner || !/^0x[a-fA-F0-9]{40}$/.test(owner)) {
      return res.status(400).json({ error: 'Invalid owner address' });
    }

    const vehicles = await VehicleIndex.find({ 
      owner: owner.toLowerCase() 
    }).sort({ createdAt: -1 });

    res.json(vehicles);
  } catch (error) {
    console.error('Error fetching owner vehicles:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
