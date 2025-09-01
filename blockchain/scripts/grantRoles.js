const { ethers } = require("hardhat");

async function main() {
  try {
    const [admin] = await ethers.getSigners();
    const addresses = require("../shared/addresses.json");

    console.log('Admin address:', admin.address);
    console.log('VehicleToken address:', addresses.VehicleToken);

    const VehicleToken = await ethers.getContractFactory("VehicleToken");
    const vehicleToken = await VehicleToken.attach(addresses.VehicleToken);

    // Check current roles
    const DEFAULT_ADMIN_ROLE = ethers.ZeroHash;
    const MANUFACTURER_ROLE = ethers.keccak256(ethers.toUtf8Bytes("MANUFACTURER_ROLE"));
    
    const isAdmin = await vehicleToken.hasRole(DEFAULT_ADMIN_ROLE, admin.address);
    const isManufacturer = await vehicleToken.hasRole(MANUFACTURER_ROLE, admin.address);

    console.log('Current roles:');
    console.log('DEFAULT_ADMIN_ROLE:', isAdmin);
    console.log('MANUFACTURER_ROLE:', isManufacturer);

    if (isAdmin && !isManufacturer) {
      console.log('Granting MANUFACTURER_ROLE to admin...');
      const tx = await vehicleToken.grantManufacturerRole(admin.address);
      await tx.wait();
      console.log('✅ MANUFACTURER_ROLE granted successfully');
    } else if (!isAdmin) {
      console.log('❌ Admin does not have DEFAULT_ADMIN_ROLE');
      console.log('Please use an account with admin privileges');
    } else {
      console.log('✅ Admin already has all required roles');
    }

  } catch (error) {
    console.error('Error granting roles:', error);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Unhandled error:', error);
    process.exit(1);
  });