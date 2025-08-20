import { ethers } from 'ethers';
import { getProvider, getSigner } from './web3';

// Load contract addresses and ABIs from shared directory
const addresses = await import('../../../shared/addresses.json');
const VehicleTokenABI = await import('../../../shared/abis/VehicleToken.json');
const ServiceRegistryABI = await import('../../../shared/abis/ServiceRegistry.json');
const GarageRegistryABI = await import('../../../shared/abis/GarageRegistry.json');

let contracts = null;

export const initContracts = async () => {
  const provider = getProvider();
  const signer = getSigner();

  if (!provider) {
    throw new Error('Provider not initialized');
  }

  contracts = {
    vehicleToken: new ethers.Contract(
      addresses.VehicleToken,
      VehicleTokenABI.default,
      signer || provider
    ),
    serviceRegistry: new ethers.Contract(
      addresses.ServiceRegistry,
      ServiceRegistryABI.default,
      signer || provider
    ),
    garageRegistry: new ethers.Contract(
      addresses.GarageRegistry,
      GarageRegistryABI.default,
      signer || provider
    ),
  };

  return contracts;
};

export const getContracts = () => {
  if (!contracts) {
    throw new Error('Contracts not initialized. Call initContracts first.');
  }
  return contracts;
};