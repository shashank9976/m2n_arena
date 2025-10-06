const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema({
  tokenId: {
    type: Number,
    required: true,
    unique: true
  },
  creator: {
    type: String,
    required: true,
    lowercase: true
  },
  mediaType: {
    type: String,
    enum: ['photo', 'video'],
    required: true
  },
  title: {
    type: String,
    required: true,
    maxlength: 100
  },
  description: {
    type: String,
    maxlength: 1000
  },
  ipfsHash: {
    type: String,
    required: true
  },
  metadataHash: {
    type: String,
    required: true
  },
  price: {
    type: String, // Store as string to handle large numbers
    default: '0'
  },
  isForSale: {
    type: Boolean,
    default: false
  },
  royaltyPercentage: {
    type: Number,
    default: 250, // 2.5% default royalty
    min: 0,
    max: 1000 // 10% max
  },
  likes: {
    type: Number,
    default: 0
  },
  comments: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0
  },
  tags: [{
    type: String,
    lowercase: true
  }],
  category: {
    type: String,
    enum: ['art', 'photography', 'video', 'music', 'other'],
    default: 'other'
  },
  status: {
    type: String,
    enum: ['minting', 'minted', 'error'],
    default: 'minting'
  },
  transactionHash: {
    type: String
  },
  blockNumber: {
    type: Number
  }
}, {
  timestamps: true
});

// Indexes for better query performance
mediaSchema.index({ creator: 1 });
mediaSchema.index({ mediaType: 1 });
mediaSchema.index({ category: 1 });
mediaSchema.index({ isForSale: 1 });
mediaSchema.index({ price: 1 });
mediaSchema.index({ createdAt: -1 });
mediaSchema.index({ likes: -1 });
mediaSchema.index({ views: -1 });

// Text search index
mediaSchema.index({
  title: 'text',
  description: 'text',
  tags: 'text'
});

module.exports = mongoose.model('Media', mediaSchema);
