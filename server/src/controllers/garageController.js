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
      { role: 'GARAGE_PENDING' }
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

    // Check on-chain status to ensure sync
    const onChainStatus = await blockchainService.isGarage(wallet);
    
    // If out of sync, update database
    if (garage.status === 'APPROVED' && !onChainStatus) {
      // Garage was approved but not on chain - might need to re-approve
      console.warn(`Garage ${wallet} is approved in DB but not on chain`);
    } else if (garage.status !== 'APPROVED' && onChainStatus) {
      // Garage is on chain but not in DB - update DB
      garage.status = 'APPROVED';
      await garage.save();
      
      // Also update user role
      await User.findOneAndUpdate(
        { wallet },
        { role: 'GARAGE' }
      );
    }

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
    
    console.log('Received wallet parameter for approval:', wallet);
    
    // Validate it's a proper address (should be the garage's wallet, not private key)
    if (!wallet || !/^0x[a-fA-F0-9]{40}$/.test(wallet)) {
      console.error('Invalid wallet address format:', wallet);
      return res.status(400).json({ error: 'Invalid wallet address format. Expected a public address (0x...).' });
    }

    const garage = await Garage.findOne({ wallet: wallet.toLowerCase() });
    if (!garage) {
      console.error('Garage not found for wallet:', wallet);
      return res.status(404).json({ error: 'Garage application not found for this wallet address' });
    }

    if (garage.status === 'APPROVED') {
      return res.status(400).json({ error: 'Garage already approved' });
    }

    // Connect with admin wallet to call blockchain
    const { rpcUrl, chainId, privateKeyAdmin } = require('../config/env');
    const provider = new ethers.JsonRpcProvider(rpcUrl, chainId);
    
    // IMPORTANT: Use the admin's PRIVATE KEY to sign the transaction
    const adminSigner = new ethers.Wallet(privateKeyAdmin, provider);
    
    const addresses = require('../../../shared/addresses.json');
    const GarageRegistryABI = require('../../../shared/abis/GarageRegistry.json');
    
    const garageRegistry = new ethers.Contract(
      addresses.GarageRegistry,
      GarageRegistryABI,
      adminSigner
    );

    console.log('Adding garage to blockchain with details:', {
      garageWallet: wallet, // This should be the garage's PUBLIC address
      name: garage.name,
      metadataURI: garage.metadataURI || ''
    });

    // Call blockchain to add garage - pass the GARAGE'S WALLET ADDRESS (not private key)
    const tx = await garageRegistry.addGarage(
      wallet, // This should be the garage's public address: 0x3eff1235472c6824061ea0e49587fcc42145bb0a
      garage.name,
      garage.metadataURI || ''
    );
    
    await tx.wait();

    // Update database status
    garage.status = 'APPROVED';
    await garage.save();

    // Also update user role from GARAGE_PENDING to GARAGE
    await User.findOneAndUpdate(
      { wallet: wallet.toLowerCase() },
      { role: 'GARAGE' }
    );

    res.json({ 
      message: 'Garage approved successfully',
      transactionHash: tx.hash,
      garageWallet: wallet
    });
  } catch (error) {
    console.error('Approve garage error details:', error);
    
    // More detailed error logging
    if (error.info && error.info.error) {
      console.error('Blockchain error:', error.info.error);
    }
    
    res.status(500).json({ 
      error: error.message || 'Internal server error',
      details: error.info?.error?.message || 'No additional details'
    });
  }
};

const rejectGarage = async (req, res) => {
  try {
    const { wallet } = req.params;
    const lowerWallet = wallet.toLowerCase();

    const garage = await Garage.findOne({ wallet: lowerWallet });
    if (!garage) {
      return res.status(404).json({ error: 'Garage application not found' });
    }

    garage.status = 'REJECTED';
    garage.rejectedAt = new Date();
    await garage.save();

    // Revert user role to USER
    await User.findOneAndUpdate(
      { wallet: lowerWallet },
      { role: 'USER' }
    );

    res.json({ message: 'Garage application rejected', garage });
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