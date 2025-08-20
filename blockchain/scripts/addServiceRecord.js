const { ethers } = require("hardhat");

async function main() {
  const [garage] = await ethers.getSigners();
  const addresses = require("../../shared/addresses.json");
  
  const ServiceRegistry = await ethers.getContractFactory("ServiceRegistry");
  const serviceRegistry = await ServiceRegistry.attach(addresses.ServiceRegistry);
  
  const tokenId = process.argv[2];
  const workType = process.argv[3];
  const summary = process.argv[4];
  const odometer = process.argv[5];
  const ipfsCID = process.argv[6] || "";
  
  console.log(`Adding service record for token ID: ${tokenId}`);
  console.log(`Work type: ${workType}, Odometer: ${odometer}`);
  
  const tx = await serviceRegistry.addRecord(tokenId, {
    workType,
    summary,
    ipfsCID,
    odometer: parseInt(odometer)
  });
  
  await tx.wait();
  console.log("Service record added successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });