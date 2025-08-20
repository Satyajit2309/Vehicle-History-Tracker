const { ethers } = require("hardhat");

async function main() {
  const [from] = await ethers.getSigners();
  const addresses = require("../../shared/addresses.json");
  
  const VehicleToken = await ethers.getContractFactory("VehicleToken");
  const vehicleToken = await VehicleToken.attach(addresses.VehicleToken);
  
  const tokenId = process.argv[2];
  const toAddress = process.argv[3];
  
  console.log(`Transferring vehicle ${tokenId} from ${from.address} to ${toAddress}`);
  
  const tx = await vehicleToken.transferFrom(from.address, toAddress, tokenId);
  await tx.wait();
  
  console.log("Vehicle transferred successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });