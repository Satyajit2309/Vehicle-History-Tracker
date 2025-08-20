const { ethers } = require('ethers');
const Garage = require('../models/Garage');
const User = require('../models/User');
const blockchainService = require('../services/blockchainService');
const { privateKeyAdmin } = require('../config/env');
const { garageApplySchema } = require('../utils/validators');
const { toChecksumAddress } = require('../utils/web3Utils');

const applyForGarage = async (req, res) => {
  try {
    const { error, value } = garageApplySchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { name, contactEmail, metadataURI } = value;
    const wallet = req.user.wallet;

    // Check if already applied
    const existingGarage = await Garage.findOne({ wallet });
    if (existingGarage) {
      return res.status(400).json({ error: 'Garage application already exists' });
    }

    const garage = new Garage({
      wallet,
      name,
      contactEmail,
      metadataURI: metadataURI || ''
    });

    await garage.save();

    // Update user role to GARAGE (pending approval)
    await User.findOneAndUpdate(
      { wallet },
      { role: 'GARAGE' }
    );

    res.status(201).json({
      message: 'Garage application submitted successfully',
      garage
    });
  } catch (error) {
    console.error('Garage application error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getMyGarage = async (req, res) => {
  try {
    const wallet = req.user.wallet;
    
    const garage = await Garage.findOne({ wallet });
    if (!garage) {
      return res.status(404).json({ error: 'Garage application not found' });
    }

    const onChainStatus = await blockchainService.isGarage(wallet);

    res.json({
      garageDb: garage,
      onChain: {
        isGarage: onChainStatus,
        active: onChainStatus
      }
    });
  } catch (error) {
    console.error('Get garage error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const approveGarage = async (req, res) => {
  try {
    const { wallet } = req.params;
    const checksumWallet = toChecksumAddress(wallet);

    const garage = await Garage.findOne({ wallet: wallet.toLowerCase() });
    if (!garage) {
      return res.status(404).json({ error: 'Garage application not found' });
    }

    if (garage.status === 'APPROVED') {
      return res.status(400).json({ error: 'Garage already approved' });
    }

    // Connect with admin wallet to call blockchain
    const { rpcUrl, chainId } = require('../config/env');
    const provider = new ethers.JsonRpcProvider(rpcUrl, chainId);
    const adminSigner = new ethers.Wallet(privateKeyAdmin, provider);
    
    const addresses = require('../../../shared/addresses.json');
    const GarageRegistryABI = require('../../../shared/abis/GarageRegistry.json');
    
    const garageRegistry = new ethers.Contract(
      addresses.GarageRegistry,
      GarageRegistryABI,
      adminSigner
    );

    // Call blockchain to add garage
    const tx = await garageRegistry.addGarage(
      checksumWallet,
      garage.name,
      garage.metadataURI || ''
    );
    
    await tx.wait();

    // Update database status
    garage.status = 'APPROVED';
    await garage.save();

    res.json({ 
      message: 'Garage approved successfully',
      transactionHash: tx.hash
    });
  } catch (error) {
    console.error('Approve garage error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const rejectGarage = async (req, res) => {
  try {
    const { wallet } = req.params;

    const garage = await Garage.findOne({ wallet: wallet.toLowerCase() });
    if (!garage) {
      return res.status(404).json({ error: 'Garage application not found' });
    }

    garage.status = 'REJECTED';
    await garage.save();

    // Revert user role to USER
    await User.findOneAndUpdate(
      { wallet: wallet.toLowerCase() },
      { role: 'USER' }
    );

    res.json({ message: 'Garage application rejected' });
  } catch (error) {
    console.error('Reject garage error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getPendingGarages = async (req, res) => {
  try {
    const garages = await Garage.find({ status: 'PENDING' });
    res.json(garages);
  } catch (error) {
    console.error('Get pending garages error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  applyForGarage,
  getMyGarage,
  approveGarage,
  rejectGarage,
  getPendingGarages
};