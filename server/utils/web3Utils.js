const { ethers } = require("ethers");
require("dotenv").config();

// Contract addresses and ABI from your deployment
const vehicleContractAddress = "YOUR_VEHICLE_CONTRACT_ADDRESS"; // REPLACE THIS
const garageContractAddress = "YOUR_GARAGE_CONTRACT_ADDRESS"; // REPLACE THIS

// The ABI for your contracts (you can find this in artifacts/contracts/ after compiling)
const vehicleAbi = [
  "function getVehicleHistory(string calldata _vin) public view returns (address, string, string, uint256, uint256, tuple(string, uint256, address)[])",
  "function addServiceRecord(string memory _vin, string memory _description) public",
  "function isVerifiedGarage(address _garageAddress) public view returns (bool)",
];
const garageAbi = [
  "function isVerifiedGarage(address _garageAddress) public view returns (bool)",
  "function addVerifiedGarage(address _garageAddress) public",
];

// Setup the provider and signer
const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_URL);
const signer = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

const vehicleContract = new ethers.Contract(vehicleContractAddress, vehicleAbi, signer);
const garageContract = new ethers.Contract(garageContractAddress, garageAbi, signer);

async function getVehicleHistory(vin) {
  try {
    const history = await vehicleContract.getVehicleHistory(vin);
    return history;
  } catch (error) {
    console.error("Error fetching vehicle history:", error.message);
    return null;
  }
}

async function addServiceRecord(vin, description, garageAddress) {
  try {
    // Check if the address trying to add the record is a verified garage
    const isVerified = await garageContract.isVerifiedGarage(garageAddress);
    if (!isVerified) {
      return { success: false, message: "Address is not a verified garage." };
    }
    const tx = await vehicleContract.addServiceRecord(vin, description);
    await tx.wait();
    return { success: true, transactionHash: tx.hash };
  } catch (error) {
    console.error("Error adding service record:", error.message);
    return { success: false, message: "Error adding service record." };
  }
}

module.exports = {
  getVehicleHistory,
  addServiceRecord,
  garageContract,
};