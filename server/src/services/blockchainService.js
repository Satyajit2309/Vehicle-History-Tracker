const { ethers } = require('ethers');
const { rpcUrl, chainId } = require('../config/env');
const addresses = require('../../../shared/addresses.json');
const VehicleTokenABI = require('../../../shared/abis/VehicleToken.json');
const ServiceRegistryABI = require('../../../shared/abis/ServiceRegistry.json');
const GarageRegistryABI = require('../../../shared/abis/GarageRegistry.json');

class BlockchainService {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(rpcUrl, chainId);
    this.contracts = {};
    this.initContracts();
  }

  initContracts() {
    this.contracts.vehicleToken = new ethers.Contract(
      addresses.VehicleToken,
      VehicleTokenABI,
      this.provider
    );

    this.contracts.serviceRegistry = new ethers.Contract(
      addresses.ServiceRegistry,
      ServiceRegistryABI,
      this.provider
    );

    this.contracts.garageRegistry = new ethers.Contract(
      addresses.GarageRegistry,
      GarageRegistryABI,
      this.provider
    );
  }

  getContracts() {
    return this.contracts;
  }

  async getVehicleOwner(tokenId) {
    try {
      return await this.contracts.vehicleToken.ownerOf(tokenId);
    } catch (error) {
      throw new Error(`Error getting vehicle owner: ${error.message}`);
    }
  }

  async vehicleExists(tokenId) {
    try {
      return await this.contracts.vehicleToken.exists(tokenId);
    } catch (error) {
      return false;
    }
  }

  async getServiceRecordCount(tokenId) {
    try {
      return await this.contracts.serviceRegistry.getRecordCount(tokenId);
    } catch (error) {
      throw new Error(`Error getting record count: ${error.message}`);
    }
  }

  async getServiceRecords(tokenId, offset = 0, limit = 10) {
    try {
      const records = await this.contracts.serviceRegistry.getRecords(tokenId, offset, limit);
      
      return {
        timestamps: records[0],
        garages: records[1],
        workTypes: records[2],
        summaries: records[3],
        ipfsCIDs: records[4],
        odometers: records[5]
      };
    } catch (error) {
      throw new Error(`Error getting service records: ${error.message}`);
    }
  }

  async isGarage(wallet) {
    try {
      if (!wallet || !this.contracts.garageRegistry) {
        return false;
      }
      
      const checksumWallet = ethers.getAddress(wallet);
      
      // First try the standard approach
      try {
        return await this.contracts.garageRegistry.isGarage(checksumWallet);
      } catch (error) {
        console.warn('isGarage call failed, using fallback check:', error.message);
        
        // Fallback: Check if address has GARAGE_ROLE
        const GARAGE_ROLE = await this.contracts.garageRegistry.GARAGE_ROLE();
        const hasRole = await this.contracts.garageRegistry.hasRole(GARAGE_ROLE, checksumWallet);
        
        // Also check if garage exists in the mapping
        try {
          const garageInfo = await this.contracts.garageRegistry.garages(checksumWallet);
          return hasRole && garageInfo.active;
        } catch (garageError) {
          return hasRole;
        }
      }
    } catch (error) {
      console.error('Error in fallback garage check:', error);
      return false;
    }
  }
  async getVinHash(tokenId) {
    try {
      return await this.contracts.vehicleToken.tokenIdToVinHash(tokenId);
    } catch (error) {
      console.error('Error getting VIN hash:', error);
      throw new Error(`Error getting VIN hash: ${error.message}`);
    }
  }

  async getGarage(wallet) {
    try {
      return await this.contracts.garageRegistry.getGarage(wallet);
    } catch (error) {
      throw new Error(`Error getting garage: ${error.message}`);
    }
  }
}

module.exports = new BlockchainService();