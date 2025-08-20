const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  // Deploy GarageRegistry
  const GarageRegistry = await ethers.getContractFactory("GarageRegistry");
  const garageRegistry = await GarageRegistry.deploy();
  await garageRegistry.waitForDeployment();
  console.log("GarageRegistry deployed to:", await garageRegistry.getAddress());

  // Deploy VehicleToken
  const VehicleToken = await ethers.getContractFactory("VehicleToken");
  const vehicleToken = await VehicleToken.deploy();
  await vehicleToken.waitForDeployment();
  console.log("VehicleToken deployed to:", await vehicleToken.getAddress());

  // Deploy ServiceRegistry
  const ServiceRegistry = await ethers.getContractFactory("ServiceRegistry");
  const serviceRegistry = await ServiceRegistry.deploy(
    await vehicleToken.getAddress(),
    await garageRegistry.getAddress()
  );
  await serviceRegistry.waitForDeployment();
  console.log("ServiceRegistry deployed to:", await serviceRegistry.getAddress());

  // Create shared directory if it doesn't exist
  const sharedDir = path.join(__dirname, "..", "..", "shared");
  if (!fs.existsSync(sharedDir)) {
    fs.mkdirSync(sharedDir, { recursive: true });
  }

  // Create abis directory
  const abisDir = path.join(sharedDir, "abis");
  if (!fs.existsSync(abisDir)) {
    fs.mkdirSync(abisDir);
  }

  // Save addresses
  const addresses = {
    VehicleToken: await vehicleToken.getAddress(),
    ServiceRegistry: await serviceRegistry.getAddress(),
    GarageRegistry: await garageRegistry.getAddress(),
  };

  fs.writeFileSync(
    path.join(sharedDir, "addresses.json"),
    JSON.stringify(addresses, null, 2)
  );

  // Save ABIs
  const saveAbi = (contractName, contract) => {
    const artifact = artifacts.readArtifactSync(contractName);
    fs.writeFileSync(
      path.join(abisDir, `${contractName}.json`),
      JSON.stringify(artifact.abi, null, 2)
    );
  };

  saveAbi("VehicleToken", vehicleToken);
  saveAbi("ServiceRegistry", serviceRegistry);
  saveAbi("GarageRegistry", garageRegistry);

  console.log("Contracts deployed and configuration saved to shared directory");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });