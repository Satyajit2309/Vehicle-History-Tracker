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

    console.log('Fetching vehicle for tokenId:', tokenId);

    // Check if vehicle exists on blockchain first
    let exists = false;
    let owner = null;
    
    try {
      exists = await blockchainService.vehicleExists(tokenId);
      if (!exists) {
        console.log('Vehicle not found on blockchain for tokenId:', tokenId);
        return res.status(404).json({ error: 'Vehicle not found' });
      }
      
      // Get owner
      owner = await blockchainService.getVehicleOwner(tokenId);
    } catch (blockchainError) {
      console.error('Blockchain error:', blockchainError);
      return res.status(500).json({ error: 'Error accessing blockchain' });
    }
    
    // Get service records
    let recordCount = 0;
    let recordsData = { timestamps: [], garages: [], workTypes: [], summaries: [], ipfsCIDs: [], odometers: [] };
    
    try {
      recordCount = await blockchainService.getServiceRecordCount(tokenId);
      recordsData = await blockchainService.getServiceRecords(
        tokenId, 
        parseInt(offset), 
        parseInt(limit)
      );
    } catch (recordError) {
      console.log('Error fetching service records:', recordError.message);
      // Continue without records
    }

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
      console.log('Vehicle not found in DB, creating index for tokenId:', tokenId);
      
      // Try to get VIN hash from blockchain
      let vinHash = tokenId; // Default to tokenId if we can't get VIN hash
      
      try {
        vinHash = await blockchainService.getVinHash(tokenId);
        console.log('Got VIN hash from blockchain:', vinHash);
      } catch (error) {
        console.log('Could not get VIN hash from blockchain, using tokenId as fallback');
      }
      
      vehicleIndex = new VehicleIndex({
        tokenId,
        vinHash,
        owner: owner.toLowerCase(),
        recordCount: Number(recordCount),
        lastServiceAt: records.length > 0 ? new Date(Number(records[0].timestamp)) : null
      });
      await vehicleIndex.save();
      
      console.log('Created new vehicle index in DB');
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

    // Validate VIN format
    if (!normalizedVIN || normalizedVIN.length !== 17) {
      return res.status(400).json({ error: 'VIN must be exactly 17 characters' });
    }

    // Connect with admin wallet to call blockchain
    const { rpcUrl, chainId, privateKeyAdmin } = require('../config/env');
    const provider = new ethers.JsonRpcProvider(rpcUrl, chainId);
    const adminSigner = new ethers.Wallet(privateKeyAdmin, provider);
    
    const addresses = require('../../../shared/addresses.json');
    const VehicleTokenABI = require('../../../shared/abis/VehicleToken.json');
    
    const vehicleToken = new ethers.Contract(
      addresses.VehicleToken,
      VehicleTokenABI,
      adminSigner
    );

    // Convert VIN to bytes17 - ensure proper formatting
    const bytes17VIN = ethers.hexlify(ethers.toUtf8Bytes(normalizedVIN)).slice(0, 36); // 0x + 34 chars = 17 bytes
    
    console.log('Minting vehicle with details:', {
      to,
      normalizedVIN,
      bytes17VIN
    });

    // Check if vehicle already exists
    const tokenId = toTokenId(normalizedVIN);
    const exists = await vehicleToken.exists(tokenId);
    if (exists) {
      return res.status(400).json({ error: 'Vehicle with this VIN already exists' });
    }

    // Call blockchain to mint vehicle
    const tx = await vehicleToken.mintVehicle(to, bytes17VIN);
    console.log('Mint transaction sent:', tx.hash);
    
    await tx.wait();
    console.log('Mint transaction confirmed');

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
    
    // Provide more specific error messages
    if (error.info && error.info.error) {
      const errorMsg = error.info.error.message;
      if (errorMsg.includes('already minted')) {
        return res.status(400).json({ error: 'Vehicle with this VIN already exists' });
      }
      if (errorMsg.includes('onlyRole')) {
        return res.status(403).json({ error: 'Only manufacturers can mint vehicles' });
      }
    }
    
    res.status(500).json({ error: error.message || 'Internal server error' });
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