const hre = require("hardhat");

async function main() {
  // Get the contract factories
  const Garage = await hre.ethers.getContractFactory("Garage");
  const Vehicle = await hre.ethers.getContractFactory("Vehicle");

  // Deploy the Garage contract
  const garageContract = await Garage.deploy();
  await garageContract.waitForDeployment();
  console.log("Garage contract deployed to:", garageContract.target);

  // Deploy the Vehicle contract
  const vehicleContract = await Vehicle.deploy();
  await vehicleContract.waitForDeployment();
  console.log("Vehicle contract deployed to:", vehicleContract.target);

  // Set the Garage contract address in the Vehicle contract
  await vehicleContract.setGarageContract(garageContract.target);
  console.log("Garage contract address set in Vehicle contract.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});