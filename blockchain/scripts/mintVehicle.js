const { ethers } = require("hardhat");
const { normalizeVIN, toBytes17 } = require("./utils/vinUtils");

async function main() {
  const [admin] = await ethers.getSigners();
  const addresses = require("../../shared/addresses.json");
  
  const VehicleToken = await ethers.getContractFactory("VehicleToken");
  const vehicleToken = await VehicleToken.attach(addresses.VehicleToken);
  
  const normalizedVIN = normalizeVIN(process.argv[2]);
  const toAddress = process.argv[3] || admin.address;
  const bytes17VIN = toBytes17(normalizedVIN);
  
  console.log(`Minting vehicle with VIN: ${normalizedVIN}`);
  console.log(`To address: ${toAddress}`);
  
  const tx = await vehicleToken.mintVehicle(toAddress, bytes17VIN);
  await tx.wait();
  
  const tokenId = ethers.keccak256(ethers.toUtf8Bytes(normalizedVIN));
  console.log(`Vehicle minted successfully! Token ID: ${tokenId}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });