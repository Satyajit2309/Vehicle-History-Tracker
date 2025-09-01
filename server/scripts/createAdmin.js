const mongoose = require('mongoose');
const User = require('../src/models/User');
const { mongoUri } = require('../src/config/env');

async function createAdmin() {
  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    // Get admin wallet from command line or use default
    const adminWallet = process.argv[2] || '0xA3D66D62974104e4ffEF567FfcFFf08b2ec0069a'; // Default from Hardhat
    const adminEmail = process.argv[3] || 'admin@vehiclehistory.com';

    // Check if admin already exists
    let adminUser = await User.findOne({ wallet: adminWallet.toLowerCase() });
    
    if (adminUser) {
      // Update existing user to admin
      adminUser.role = 'ADMIN';
      adminUser.email = adminEmail;
      await adminUser.save();
      console.log('Existing user updated to ADMIN role');
    } else {
      // Create new admin user
      adminUser = new User({
        wallet: adminWallet.toLowerCase(),
        role: 'ADMIN',
        email: adminEmail,
        nonce: Math.floor(Math.random() * 1000000).toString()
      });
      await adminUser.save();
      console.log('New admin user created');
    }

    console.log('Admin user setup complete:');
    console.log(`Wallet: ${adminUser.wallet}`);
    console.log(`Role: ${adminUser.role}`);
    console.log(`Email: ${adminUser.email}`);

    process.exit(0);
  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  }
}

createAdmin();