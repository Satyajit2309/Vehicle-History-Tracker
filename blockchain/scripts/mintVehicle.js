const { ethers } = require("hardhat");
const { normalizeVIN, toBytes17 } = require("./utils/vinUtils");

async function main() {
  try {
    const [admin] = await ethers.getSigners();
    const addresses = require("../../shared/addresses.json");

    console.log('Admin address:', admin.address);
    console.log('VehicleToken address:', addresses.VehicleToken);

    const VehicleToken = await ethers.getContractFactory("VehicleToken");
    const vehicleToken = await VehicleToken.attach(addresses.VehicleToken);

    // Check if admin has minter role
    const MANUFACTURER_ROLE = ethers.keccak256(ethers.toUtf8Bytes("MANUFACTURER_ROLE"));
    const hasManufacturerRole = await vehicleToken.hasRole(MANUFACTURER_ROLE, admin.address);
    
    console.log('Has MANUFACTURER_ROLE:', hasManufacturerRole);

    if (!hasManufacturerRole) {
      console.log('Admin does not have MANUFACTURER_ROLE, checking admin role...');
      
      // Check if admin has DEFAULT_ADMIN_ROLE to grant themselves the role
      const DEFAULT_ADMIN_ROLE = ethers.ZeroHash;
      const hasAdminRole = await vehicleToken.hasRole(DEFAULT_ADMIN_ROLE, admin.address);
      
      console.log('Has DEFAULT_ADMIN_ROLE:', hasAdminRole);

      if (hasAdminRole) {
        console.log('Granting MANUFACTURER_ROLE to admin...');
        const grantTx = await vehicleToken.grantManufacturerRole(admin.address);
        await grantTx.wait();
        console.log('MANUFACTURER_ROLE granted successfully');
      } else {
        throw new Error(`Admin address ${admin.address} lacks both DEFAULT_ADMIN_ROLE and MANUFACTURER_ROLE. Please use an admin account.`);
      }
    }

    if (process.argv.length < 3) {
      throw new Error('Usage: node mintVehicle.js <VIN> [toAddress]');
    }

    const normalizedVIN = normalizeVIN(process.argv[2]);
    const toAddress = process.argv[3] || admin.address;
    const bytes17VIN = toBytes17(normalizedVIN);

    console.log(`Minting vehicle with VIN: ${normalizedVIN}`);
    console.log(`To address: ${toAddress}`);
    console.log(`Bytes17 VIN: ${bytes17VIN}`);

    // Check if vehicle already exists
    const tokenId = ethers.keccak256(ethers.toUtf8Bytes(normalizedVIN));
    const exists = await vehicleToken.exists(tokenId);
    
    if (exists) {
      throw new Error(`Vehicle with VIN ${normalizedVIN} already exists (Token ID: ${tokenId})`);
    }

    console.log('Sending mint transaction...');
    const tx = await vehicleToken.mintVehicle(toAddress, bytes17VIN);
    console.log('Transaction sent, waiting for confirmation...');
    
    const receipt = await tx.wait();
    
    console.log(`✅ Vehicle minted successfully!`);
    console.log(`Token ID: ${tokenId}`);
    console.log(`Transaction Hash: ${receipt.transactionHash}`);
    console.log(`Block Number: ${receipt.blockNumber}`);
    console.log(`Gas Used: ${receipt.gasUsed.toString()}`);

  } catch (error) {
    console.error('❌ Minting error:', error.message);
    
    if (error.message.includes('Vehicle already minted')) {
      console.log('ℹ️  Vehicle already exists on blockchain');
    }
    if (error.message.includes('access denied') || error.message.includes('AccessControl')) {
      console.log('ℹ️  Check contract roles and permissions');
    }
    if (error.message.includes('revert')) {
      console.log('ℹ️  Transaction reverted - check input parameters');
    }
    if (error.message.includes('insufficient funds')) {
      console.log('ℹ️  Insufficient gas funds');
    }
    
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Unhandled error:', error);
    process.exit(1);
  });