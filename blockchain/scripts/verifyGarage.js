const { ethers } = require("hardhat");

async function main() {
  const [admin] = await ethers.getSigners();
  const addresses = require("../../shared/addresses.json");
  
  const GarageRegistry = await ethers.getContractFactory("GarageRegistry");
  const garageRegistry = await GarageRegistry.attach(addresses.GarageRegistry);
  
  const garageAddress = process.argv[2];
  const name = process.argv[3] || "Verified Garage";
  const metadataURI = process.argv[4] || "";
  
  console.log(`Adding garage: ${garageAddress}`);
  console.log(`Name: ${name}, Metadata URI: ${metadataURI}`);
  
  const tx = await garageRegistry.addGarage(garageAddress, name, metadataURI);
  await tx.wait();
  
  console.log("Garage verified successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });