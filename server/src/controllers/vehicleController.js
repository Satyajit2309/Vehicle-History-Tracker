const { ethers } = require('ethers');
const VehicleIndex = require('../models/VehicleIndex');
const blockchainService = require('../services/blockchainService');
const qrService = require('../services/qrService');
const { privateKeyAdmin } = require('../config/env');
const { mintVehicleSchema } = require('../utils/validators');
const { normalizeVIN, hashVIN, toTokenId } = require('../utils/web3Utils');

const getVehicle = async (req, res) => {
  try {
    const { tokenId } = req.params;
    const { offset = 0, limit = 10 } = req.query;

    // Check if vehicle exists
    const exists = await blockchainService.vehicleExists(tokenId);
    if (!exists) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }

    // Get owner
    const owner = await blockchainService.getVehicleOwner(tokenId);
    
    // Get service records
    const recordCount = await blockchainService.getServiceRecordCount(tokenId);
    const recordsData = await blockchainService.getServiceRecords(
      tokenId, 
      parseInt(offset), 
      parseInt(limit)
    );

    // Format records
    const records = recordsData.timestamps.map((timestamp, index) => ({
      timestamp: new Date(Number(timestamp) * 1000).toISOString(),
      garage: recordsData.garages[index],
      workType: recordsData.workTypes[index],
      summary: recordsData.summaries[index],
      ipfsCID: recordsData.ipfsCIDs[index],
      odometer: recordsData.odometers[index].toString()
    }));

    // Get or create vehicle index
    let vehicleIndex = await VehicleIndex.findOne({ tokenId });
    if (!vehicleIndex) {
      // For new vehicles, we need to determine vinHash (this would ideally come from minting)
      vehicleIndex = new VehicleIndex({
        tokenId,
        vinHash: '0x', // Placeholder, would need to be set during mint
        owner: owner.toLowerCase(),
        recordCount: Number(recordCount),
        lastServiceAt: records.length > 0 ? new Date(Number(records[0].timestamp)) : null
      });
      await vehicleIndex.save();
    } else {
      // Update cache
      vehicleIndex.owner = owner.toLowerCase();
      vehicleIndex.recordCount = Number(recordCount);
      if (records.length > 0) {
        vehicleIndex.lastServiceAt = new Date(Number(records[0].timestamp));
      }
      await vehicleIndex.save();
    }

    res.json({
      tokenId,
      owner,
      recordCount: Number(recordCount),
      lastServiceAt: vehicleIndex.lastServiceAt,
      records
    });
  } catch (error) {
    console.error('Get vehicle error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const mintVehicle = async (req, res) => {
  try {
    const { error, value } = mintVehicleSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { to, normalizedVIN, generateQR } = value;

    // Connect with admin wallet to call blockchain
    const { rpcUrl, chainId } = require('../config/env');
    const provider = new ethers.JsonRpcProvider(rpcUrl, chainId);
    const adminSigner = new ethers.Wallet(privateKeyAdmin, provider);
    
    const addresses = require('../../../shared/addresses.json');
    const VehicleTokenABI = require('../../../shared/abis/VehicleToken.json');
    
    const vehicleToken = new ethers.Contract(
      addresses.VehicleToken,
      VehicleTokenABI,
      adminSigner
    );

    // Convert VIN to bytes17
    const bytes17VIN = ethers.toUtf8Bytes(normalizedVIN).slice(0, 17);

    // Call blockchain to mint vehicle
    const tx = await vehicleToken.mintVehicle(to, bytes17VIN);
    await tx.wait();

    const tokenId = toTokenId(normalizedVIN);
    let qrUrl = null;

    // Generate QR if requested
    if (generateQR) {
      qrUrl = await qrService.generateQR(tokenId);
    }

    // Create vehicle index
    const vehicleIndex = new VehicleIndex({
      tokenId,
      vinHash: hashVIN(normalizedVIN),
      owner: to.toLowerCase(),
      recordCount: 0
    });
    await vehicleIndex.save();

    res.status(201).json({
      message: 'Vehicle minted successfully',
      tokenId,
      qrUrl,
      transactionHash: tx.hash
    });
  } catch (error) {
    console.error('Mint vehicle error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const generateVehicleQR = async (req, res) => {
  try {
    const { tokenId } = req.params;

    // Check if vehicle exists
    const exists = await blockchainService.vehicleExists(tokenId);
    if (!exists) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }

    const qrUrl = await qrService.generateQR(tokenId);

    res.json({ qrUrl });
  } catch (error) {
    console.error('Generate QR error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getLatestVehicles = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const vehicles = await VehicleIndex.find()
      .sort({ updatedAt: -1 })
      .limit(parseInt(limit));
    
    res.json(vehicles);
  } catch (error) {
    console.error('Get latest vehicles error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getVehicle,
  mintVehicle,
  generateVehicleQR,
  getLatestVehicles
};