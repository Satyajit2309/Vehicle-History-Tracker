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
  
  function toBytes17(vin) {
    const normalized = normalizeVIN(vin);
    return ethers.toUtf8Bytes(normalized).slice(0, 17);
  }
  
  module.exports = { normalizeVIN, toBytes17 };