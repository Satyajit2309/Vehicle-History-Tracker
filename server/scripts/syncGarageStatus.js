const mongoose = require('mongoose');
const { mongoUri, rpcUrl, chainId } = require('../src/config/env');
const Garage = require('../src/models/Garage');
const User = require('../src/models/User');
const { ethers } = require('ethers');

async function syncGarageStatus() {
    try {
      await mongoose.connect(mongoUri);
      console.log('Connected to MongoDB');
      
      const provider = new ethers.JsonRpcProvider(rpcUrl, chainId);
      const addresses = require('../../shared/addresses.json');
      
      // Use a simpler ABI for diagnosis
      const GarageRegistryABI = [
        "function hasRole(bytes32, address) view returns (bool)",
        "function GARAGE_ROLE() view returns (bytes32)",
        "function garages(address) view returns (address wallet, string name, string metadataURI, bool active)"
      ];
      
      const garageRegistry = new ethers.Contract(
        addresses.GarageRegistry,
        GarageRegistryABI,
        provider
      );
      
      // Get GARAGE_ROLE bytes32
      const GARAGE_ROLE = await garageRegistry.GARAGE_ROLE();
      console.log('GARAGE_ROLE:', GARAGE_ROLE);
      
      // Get all approved garages from database
      const approvedGarages = await Garage.find({ status: 'APPROVED' });
      console.log(`Found ${approvedGarages.length} approved garages in database`);
      
      let syncedCount = 0;
      
      for (const garage of approvedGarages) {
        try {
          // Check using hasRole and garage mapping
          const hasRole = await garageRegistry.hasRole(GARAGE_ROLE, garage.wallet);
          const garageInfo = await garageRegistry.garages(garage.wallet);
          
          const onChainStatus = hasRole && garageInfo.active;
          
          console.log(`Garage ${garage.wallet}:`);
          console.log(`  DB Status: ${garage.status}`);
          console.log(`  Has GARAGE_ROLE: ${hasRole}`);
          console.log(`  Garage active: ${garageInfo.active}`);
          console.log(`  On-chain status: ${onChainStatus}`);
          
          if (onChainStatus) {
            syncedCount++;
          } else {
            console.warn(`  -> Not synced with blockchain`);
          }
          
        } catch (error) {
          console.error(`Error checking garage ${garage.wallet}:`, error.message);
        }
        console.log('---');
      }
      
      console.log(`${syncedCount}/${approvedGarages.length} garages are in sync with blockchain`);
      
      process.exit(0);
    } catch (error) {
      console.error('Sync error:', error);
      process.exit(1);
    }
  }

syncGarageStatus();