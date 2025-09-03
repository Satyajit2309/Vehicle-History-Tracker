// client/src/hooks/useContracts.js
import { ethers } from 'ethers';
import { useWeb3 } from '../context/Web3Provider';

import addresses from '../../../shared/addresses.json';
import VehicleToken from '../../../shared/abis/VehicleToken.json';
import ServiceRegistry from '../../../shared/abis/ServiceRegistry.json';
import GarageRegistry from '../../../shared/abis/GarageRegistry.json';

// Handle Hardhat/Truffle style { abi, bytecode } vs plain ABI array
const VehicleTokenABI = VehicleToken.abi || VehicleToken;
const ServiceRegistryABI = ServiceRegistry.abi || ServiceRegistry;
const GarageRegistryABI = GarageRegistry.abi || GarageRegistry;

export const useContracts = () => {
  const { contracts } = useWeb3();
  return contracts;
};

export const getContracts = (providerOrSigner) => {
  if (!providerOrSigner) return null;

  return {
    vehicleToken: new ethers.Contract(
      addresses.VehicleToken,
      VehicleTokenABI,
      providerOrSigner
    ),
    serviceRegistry: new ethers.Contract(
      addresses.ServiceRegistry,
      ServiceRegistryABI,
      providerOrSigner
    ),
    garageRegistry: new ethers.Contract(
      addresses.GarageRegistry,
      GarageRegistryABI,
      providerOrSigner
    ),
  };
};
