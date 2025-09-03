import { ethers } from "ethers";
import { useWeb3 } from "../context/Web3Provider";

// ✅ Import addresses & raw ABIs
import addresses from "../../../shared/addresses.json";
import VehicleTokenABI from "../../../shared/abis/VehicleToken.json";
import ServiceRegistryABI from "../../../shared/abis/ServiceRegistry.json";
import GarageRegistryABI from "../../../shared/abis/GarageRegistry.json";

export const useContracts = () => {
  const { contracts } = useWeb3();
  return contracts;
};

export const getContracts = (providerOrSigner) => {
  if (!providerOrSigner) return null;

  return {
    vehicleToken: new ethers.Contract(
      addresses.VehicleToken,
      VehicleTokenABI,   // ✅ Directly the array
      providerOrSigner
    ),
    serviceRegistry: new ethers.Contract(
      addresses.ServiceRegistry,
      ServiceRegistryABI, // ✅ Directly the array
      providerOrSigner
    ),
    garageRegistry: new ethers.Contract(
      addresses.GarageRegistry,
      GarageRegistryABI,  // ✅ Directly the array
      providerOrSigner
    ),
  };
};
