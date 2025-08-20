const mongoose = require('mongoose');

const vehicleIndexSchema = new mongoose.Schema({
  tokenId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  vinHash: {
    type: String,
    required: true,
    trim: true
  },
  owner: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  lastServiceAt: {
    type: Date
  },
  recordCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

vehicleIndexSchema.index({ tokenId: 1 });
vehicleIndexSchema.index({ owner: 1 });
vehicleIndexSchema.index({ lastServiceAt: -1 });

module.exports = mongoose.model('VehicleIndex', vehicleIndexSchema);