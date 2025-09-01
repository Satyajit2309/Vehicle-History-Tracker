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

    // Check on-chain status
    let onChainStatus = false;
    try {
      onChainStatus = await blockchainService.isGarage(wallet);
    } catch (error) {
      console.log('On-chain status check failed:', error.message);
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
    const checksumWallet = toChecksumAddress(wallet);
    const lowerWallet = wallet.toLowerCase();

    const garage = await Garage.findOne({ wallet: lowerWallet });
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

    // Check if garage already exists on chain
    try {
      const [onChainWallet, name, metadataURI, active] = await garageRegistry.getGarage(checksumWallet);
      if (onChainWallet !== ethers.ZeroAddress) {
        return res.status(400).json({ 
          error: 'Garage already exists on blockchain',
          onChainData: { name, metadataURI, active }
        });
      }
    } catch (error) {
      // If getGarage fails, it might mean garage doesn't exist (which is good)
      if (!error.message.includes('Garage not found') && !error.message.includes('revert')) {
        console.error('Error checking on-chain garage:', error);
        throw error;
      }
    }

    // Call blockchain to add garage
    console.log(`Adding garage to blockchain: ${checksumWallet}, ${garage.name}`);
    const tx = await garageRegistry.addGarage(
      checksumWallet,
      garage.name,
      garage.metadataURI || ''
    );
    
    console.log('Transaction sent, waiting for confirmation...');
    const receipt = await tx.wait();
    console.log('Transaction confirmed:', receipt.transactionHash);

    // Update database status
    garage.status = 'APPROVED';
    garage.approvedAt = new Date();
    garage.onChainTxHash = receipt.transactionHash;
    await garage.save();

    // Update user role
    await User.findOneAndUpdate(
      { wallet: lowerWallet },
      { role: 'GARAGE_APPROVED' }
    );

    res.json({ 
      message: 'Garage approved successfully',
      transactionHash: receipt.transactionHash,
      garage: garage
    });
  } catch (error) {
    console.error('Approve garage error:', error);
    
    // Specific error handling
    if (error.message.includes('Garage already exists')) {
      return res.status(400).json({ error: 'Garage already exists on blockchain' });
    }
    if (error.message.includes('access denied') || error.message.includes('AccessControl')) {
      return res.status(403).json({ error: 'Admin lacks permissions on contract' });
    }
    if (error.message.includes('insufficient funds')) {
      return res.status(400).json({ error: 'Insufficient gas funds' });
    }
    if (error.message.includes('nonce') || error.message.includes('replacement')) {
      return res.status(400).json({ error: 'Transaction nonce issue, try again' });
    }
    
    res.status(500).json({ error: 'Internal server error: ' + error.message });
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