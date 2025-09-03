const { ethers } = require('ethers');

function normalizeVIN(vin) {
  if (!vin || typeof vin !== 'string') {
    throw new Error('VIN must be a string');
  }
  
  // Remove spaces, hyphens, and convert to uppercase
  const normalized = vin.replace(/[\s-]/g, '').toUpperCase();
  
  if (normalized.length !== 17) {
    throw new Error('VIN must be 17 characters after normalization');
  }
  
  // Validate it contains only allowed characters
  if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(normalized)) {
    throw new Error('VIN contains invalid characters');
  }
  
  return normalized;
}

function toBytes17(vin) {
  const normalized = normalizeVIN(vin);
  // Convert to bytes and ensure it's exactly 17 bytes
  const bytes = ethers.toUtf8Bytes(normalized);
  return ethers.hexlify(bytes.slice(0, 17));
}

function hashVIN(vin) {
  const normalized = normalizeVIN(vin);
  return ethers.keccak256(ethers.toUtf8Bytes(normalized));
}

function toTokenId(vin) {
  return hashVIN(vin);
}

function toChecksumAddress(address) {
  return ethers.getAddress(address);
}

function verifyMessage(message, signature, address) {
  try {
    const recoveredAddress = ethers.verifyMessage(message, signature);
    return recoveredAddress.toLowerCase() === address.toLowerCase();
  } catch (error) {
    return false;
  }
}

module.exports = {
  normalizeVIN,
  hashVIN,
  toTokenId,
  toChecksumAddress,
  verifyMessage
};