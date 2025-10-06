const express = require('express');
const User = require('../models/User');
const Media = require('../models/Media');
const Transaction = require('../models/Transaction');

const router = express.Router();

/**
 * @route GET /api/user/:address
 * @desc Get user profile
 */
router.get('/:address', async (req, res) => {
  try {
    const { address } = req.params;

    const user = await User.findOne({ walletAddress: address.toLowerCase() });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get user's media
    const media = await Media.find({ 
      creator: address.toLowerCase(),
      status: 'minted'
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    res.json({
      ...user.toObject(),
      recentMedia: media
    });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

/**
 * @route PUT /api/user/:address
 * @desc Update user profile
 */
router.put('/:address', async (req, res) => {
  try {
    const { address } = req.params;
    const updates = req.body;

    // Remove sensitive fields
    delete updates.walletAddress;
    delete updates.stats;
    delete updates.isVerified;

    const user = await User.findOneAndUpdate(
      { walletAddress: address.toLowerCase() },
      { $set: updates },
      { new: true, upsert: true }
    );

    res.json(user);

  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user profile' });
  }
});

/**
 * @route GET /api/user/:address/media
 * @desc Get user's media
 */
router.get('/:address/media', async (req, res) => {
  try {
    const { address } = req.params;
    const { page = 1, limit = 20, mediaType, category } = req.query;

    const query = { 
      creator: address.toLowerCase(),
      status: 'minted'
    };

    if (mediaType) query.mediaType = mediaType;
    if (category) query.category = category;

    const media = await Media.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Media.countDocuments(query);

    res.json({
      media,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });

  } catch (error) {
    console.error('Get user media error:', error);
    res.status(500).json({ error: 'Failed to fetch user media' });
  }
});

/**
 * @route GET /api/user/:address/sales
 * @desc Get user's sales
 */
router.get('/:address/sales', async (req, res) => {
  try {
    const { address } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const sales = await Transaction.find({
      sellerAddress: address.toLowerCase(),
      status: 'settled'
    })
      .sort({ settledAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('nftId', 'title mediaType ipfsHash')
      .lean();

    const total = await Transaction.countDocuments({
      sellerAddress: address.toLowerCase(),
      status: 'settled'
    });

    res.json({
      sales,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });

  } catch (error) {
    console.error('Get user sales error:', error);
    res.status(500).json({ error: 'Failed to fetch user sales' });
  }
});

/**
 * @route GET /api/user/:address/purchases
 * @desc Get user's purchases
 */
router.get('/:address/purchases', async (req, res) => {
  try {
    const { address } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const purchases = await Transaction.find({
      buyerAddress: address.toLowerCase(),
      status: 'settled'
    })
      .sort({ settledAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('nftId', 'title mediaType ipfsHash')
      .lean();

    const total = await Transaction.countDocuments({
      buyerAddress: address.toLowerCase(),
      status: 'settled'
    });

    res.json({
      purchases,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });

  } catch (error) {
    console.error('Get user purchases error:', error);
    res.status(500).json({ error: 'Failed to fetch user purchases' });
  }
});

/**
 * @route GET /api/user/:address/stats
 * @desc Get user statistics
 */
router.get('/:address/stats', async (req, res) => {
  try {
    const { address } = req.params;

    const user = await User.findOne({ walletAddress: address.toLowerCase() });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get additional stats
    const totalViews = await Media.aggregate([
      { $match: { creator: address.toLowerCase(), status: 'minted' } },
      { $group: { _id: null, totalViews: { $sum: '$views' } } }
    ]);

    const totalLikes = await Media.aggregate([
      { $match: { creator: address.toLowerCase(), status: 'minted' } },
      { $group: { _id: null, totalLikes: { $sum: '$likes' } } }
    ]);

    const totalEarnings = await Transaction.aggregate([
      { $match: { sellerAddress: address.toLowerCase(), status: 'settled' } },
      { $group: { _id: null, totalEarnings: { $sum: { $toDouble: '$sellerAmount' } } } }
    ]);

    res.json({
      ...user.stats,
      totalViews: totalViews[0]?.totalViews || 0,
      totalLikes: totalLikes[0]?.totalLikes || 0,
      totalEarnings: totalEarnings[0]?.totalEarnings || 0
    });

  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ error: 'Failed to fetch user statistics' });
  }
});

/**
 * @route GET /api/user/:address/activity
 * @desc Get user activity feed
 */
router.get('/:address/activity', async (req, res) => {
  try {
    const { address } = req.params;
    const { page = 1, limit = 20 } = req.query;

    // Get recent media uploads
    const recentMedia = await Media.find({
      creator: address.toLowerCase(),
      status: 'minted'
    })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('tokenId title mediaType createdAt')
      .lean();

    // Get recent sales
    const recentSales = await Transaction.find({
      sellerAddress: address.toLowerCase(),
      status: 'settled'
    })
      .sort({ settledAt: -1 })
      .limit(5)
      .populate('nftId', 'title mediaType')
      .select('nftId price settledAt')
      .lean();

    // Get recent purchases
    const recentPurchases = await Transaction.find({
      buyerAddress: address.toLowerCase(),
      status: 'settled'
    })
      .sort({ settledAt: -1 })
      .limit(5)
      .populate('nftId', 'title mediaType')
      .select('nftId price settledAt')
      .lean();

    res.json({
      recentMedia,
      recentSales,
      recentPurchases
    });

  } catch (error) {
    console.error('Get user activity error:', error);
    res.status(500).json({ error: 'Failed to fetch user activity' });
  }
});

module.exports = router;
