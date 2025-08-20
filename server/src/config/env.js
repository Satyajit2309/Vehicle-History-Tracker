require('dotenv').config();

module.exports = {
  port: process.env.PORT || 4000,
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/vehicle-tracker',
  rpcUrl: process.env.RPC_URL || 'http://127.0.0.1:8545',
  chainId: parseInt(process.env.CHAIN_ID) || 1337,
  privateKeyAdmin: process.env.PRIVATE_KEY_ADMIN,
  jwtSecret: process.env.JWT_SECRET || '39dd3a8dfd87b813df607456839bd55511bda211182a2a234ca85332b20683e0',
  baseUrl: process.env.BASE_URL || 'http://localhost:4000',
  qrAssetDir: process.env.QR_ASSET_DIR || './storage/qrcodes',
  // ipfsApiKey: process.env.IPFS_API_KEY,
  // ipfsApiSecret: process.env.IPFS_API_SECRET,
};