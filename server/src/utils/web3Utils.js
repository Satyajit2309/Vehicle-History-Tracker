const { ethers } = require('ethers');

function normalizeVIN(vin) {
  if (!vin || typeof vin !== 'string') {
    throw new Error('VIN must be a string');
  }
  
  // Remove spaces and hyphens, convert to uppercase
  const normalized = vin.replace(/[\s-]/g, '').toUpperCase();
  
  if (normalized.length !== 17) {
    throw new Error('VIN must be 17 characters after normalization');
  }
  
  return normalized;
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