const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  shiftId: {
    type: String,
    required: true,
    unique: true
  },
  nftId: {
    type: Number,
    required: true
  },
  buyerAddress: {
    type: String,
    required: true,
    lowercase: true
  },
  sellerAddress: {
    type: String,
    required: true,
    lowercase: true
  },
  depositCoin: {
    type: String,
    required: true
  },
  depositNetwork: {
    type: String,
    required: true
  },
  depositAmount: {
    type: String,
    required: true
  },
  depositAddress: {
    type: String,
    required: true
  },
  settleCoin: {
    type: String,
    required: true
  },
  settleNetwork: {
    type: String,
    required: true
  },
  settleAmount: {
    type: String
  },
  settleAddress: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'deposited', 'settled', 'failed', 'expired', 'refunded'],
    default: 'pending'
  },
  price: {
    type: String,
    required: true
  },
  platformFee: {
    type: String
  },
  royaltyAmount: {
    type: String
  },
  sellerAmount: {
    type: String
  },
  transactionHash: {
    type: String
  },
  blockNumber: {
    type: Number
  },
  expiresAt: {
    type: Date
  },
  settledAt: {
    type: Date
  },
  errorMessage: {
    type: String
  }
}, {
  timestamps: true
});

// Indexes
transactionSchema.index({ shiftId: 1 });
transactionSchema.index({ nftId: 1 });
transactionSchema.index({ buyerAddress: 1 });
transactionSchema.index({ sellerAddress: 1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Transaction', transactionSchema);
