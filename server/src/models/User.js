const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  wallet: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  role: {
    type: String,
    enum: ['USER', 'GARAGE', 'ADMIN'],
    default: 'USER'
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  nonce: {
    type: String,
    default: () => Math.floor(Math.random() * 1000000).toString()
  }
}, {
  timestamps: true
});

userSchema.index({ wallet: 1 });

module.exports = mongoose.model('User', userSchema);