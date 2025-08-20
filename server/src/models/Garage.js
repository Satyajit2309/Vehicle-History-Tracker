const mongoose = require('mongoose');

const garageSchema = new mongoose.Schema({
  wallet: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  contactEmail: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  metadataURI: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['PENDING', 'APPROVED', 'REJECTED'],
    default: 'PENDING'
  },
  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

garageSchema.index({ wallet: 1 });
garageSchema.index({ status: 1 });

module.exports = mongoose.model('Garage', garageSchema);