//FOR MINTING AND REGISTERING GARAGE IN GANACHE LOCAL NETWORK ON CHAIN
// scripts/setupContracts.js
const { ethers } = require("ethers");
const addresses = require("../shared/addresses.json");
const VehicleTokenABI = require("../shared/abis/VehicleToken.json");
const GarageRegistryABI = require("../shared/abis/GarageRegistry.json");

const GANACHE_URL = "http://127.0.0.1:8545"; // Ganache RPC
const PRIVATE_KEY = "0x6fe13705b5d3fb8f600828075f56c3295cddef54c8f32fb80970c334608be302"; // Ganache account

async function main() {
  const provider = new ethers.JsonRpcProvider(GANACHE_URL);
  const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

  console.log("Using account:", wallet.address);

  const vehicleToken = new ethers.Contract(addresses.VehicleToken, VehicleTokenABI, wallet);
  const garageRegistry = new ethers.Contract(addresses.GarageRegistry, GarageRegistryABI, wallet);

  // Test data
  const normalizedVIN = "VIN123456789ABCDE"; // exactly 17 chars
  const vehicleOwner = "0x82d93764aecc51459c32737b0ae6fe5907a0806c";
  const garageWallet = "0xa8017abc9ccfcbbe76b47bd941df48934fc7f66a";

  // Encode VIN → bytes17
  let vinHex = ethers.hexlify(ethers.toUtf8Bytes(normalizedVIN));
  vinHex = ethers.zeroPadValue(vinHex, 17); // pad/truncate to 17 bytes

  console.log("VIN hex:", vinHex);

  // 1. Mint vehicle if not exists
  const tokenId = ethers.keccak256(vinHex); // tokenId = keccak256(VIN) in contract
  const exists = await vehicleToken.exists(tokenId);

  if (!exists) {
    console.log("Minting vehicle...");
    const tx = await vehicleToken.mintVehicle(vehicleOwner, vinHex);
    await tx.wait();
    console.log("✅ Vehicle minted:", normalizedVIN);
  } else {
    console.log("Vehicle already exists:", normalizedVIN);
  }

  // 2. Register garage if not exists
  const isGarage = await garageRegistry.isGarage(garageWallet);
  if (!isGarage) {
    console.log("Registering garage...");
    const tx2 = await garageRegistry.addGarage(garageWallet, "66a-Garage", "");
    await tx2.wait();
    console.log("✅ Garage registered:", garageWallet);
  } else {
    console.log("Garage already registered:", garageWallet);
  }
}

main().catch((err) => {
  console.error("❌ Error:", err);
  process.exit(1);
});
