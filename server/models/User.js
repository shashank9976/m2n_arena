const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  walletAddress: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  username: {
    type: String,
    unique: true,
    sparse: true,
    maxlength: 30
  },
  displayName: {
    type: String,
    maxlength: 50
  },
  bio: {
    type: String,
    maxlength: 500
  },
  avatar: {
    type: String // IPFS hash or URL
  },
  coverImage: {
    type: String // IPFS hash or URL
  },
  socialLinks: {
    twitter: String,
    instagram: String,
    website: String
  },
  stats: {
    totalMinted: {
      type: Number,
      default: 0
    },
    totalSold: {
      type: Number,
      default: 0
    },
    totalEarnings: {
      type: String, // Store as string for large numbers
      default: '0'
    },
    followers: {
      type: Number,
      default: 0
    },
    following: {
      type: Number,
      default: 0
    }
  },
  preferences: {
    notifications: {
      email: {
        type: Boolean,
        default: true
      },
      push: {
        type: Boolean,
        default: true
      }
    },
    privacy: {
      showEmail: {
        type: Boolean,
        default: false
      },
      showWallet: {
        type: Boolean,
        default: true
      }
    }
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  lastActive: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
userSchema.index({ walletAddress: 1 });
userSchema.index({ username: 1 });
userSchema.index({ 'stats.totalMinted': -1 });
userSchema.index({ 'stats.totalEarnings': -1 });
userSchema.index({ createdAt: -1 });

module.exports = mongoose.model('User', userSchema);
