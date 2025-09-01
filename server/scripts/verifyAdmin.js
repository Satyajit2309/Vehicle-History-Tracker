const { ethers } = require('ethers');
const mongoose = require('mongoose');
const User = require('../src/models/User');
const { mongoUri, rpcUrl, chainId, privateKeyAdmin } = require('../src/config/env');

async function verifyAdmin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');
    
    // Connect to blockchain
    const provider = new ethers.JsonRpcProvider(rpcUrl, chainId);
    const adminSigner = new ethers.Wallet(privateKeyAdmin, provider);
    
    console.log('Admin wallet address:', adminSigner.address);
    console.log('Admin private key (first 10 chars):', privateKeyAdmin.slice(0, 10) + '...');
    
    // Check balance
    const balance = await provider.getBalance(adminSigner.address);
    console.log('Admin balance:', ethers.formatEther(balance), 'ETH');
    
    // Check if admin exists in database
    const adminUser = await User.findOne({ wallet: adminSigner.address.toLowerCase() });
    console.log('Admin user in database:', adminUser ? {
      wallet: adminUser.wallet,
      role: adminUser.role,
      email: adminUser.email
    } : 'NOT FOUND');
    
    // Check contracts
    const addresses = require('../../shared/addresses.json');
    const GarageRegistryABI = require('../../shared/abis/GarageRegistry.json');
    
    const garageRegistry = new ethers.Contract(
      addresses.GarageRegistry,
      GarageRegistryABI,
      adminSigner
    );
    
    // Check if admin has DEFAULT_ADMIN_ROLE
    const DEFAULT_ADMIN_ROLE = '0x0000000000000000000000000000000000000000000000000000000000000000';
    const hasAdminRole = await garageRegistry.hasRole(DEFAULT_ADMIN_ROLE, adminSigner.address);
    console.log('Has admin role in contract:', hasAdminRole);
    
    if (!hasAdminRole) {
      console.error('ERROR: Admin wallet does not have admin role in contract!');
      console.log('You need to grant admin role to:', adminSigner.address);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Verification error:', error);
    process.exit(1);
  }
}

verifyAdmin();