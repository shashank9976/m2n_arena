const express = require('express');
const blockchainService = require('../services/blockchainService');
const Media = require('../models/Media');
const User = require('../models/User');

const router = express.Router();

/**
 * @route GET /api/nft/:tokenId
 * @desc Get NFT details from blockchain
 */
router.get('/:tokenId', async (req, res) => {
  try {
    const { tokenId } = req.params;

    // Get blockchain data
    const blockchainData = await blockchainService.getMediaMetadata(tokenId);
    const socialData = await blockchainService.getSocialData(tokenId);

    // Get database data
    const media = await Media.findOne({ tokenId: parseInt(tokenId) })
      .populate('creator', 'displayName avatar bio stats')
      .lean();

    if (!media) {
      return res.status(404).json({ error: 'NFT not found' });
    }

    res.json({
      ...media,
      blockchain: blockchainData,
      social: socialData
    });

  } catch (error) {
    console.error('Get NFT error:', error);
    res.status(500).json({ error: 'Failed to fetch NFT details' });
  }
});

/**
 * @route GET /api/nft/:tokenId/owner
 * @desc Get NFT owner
 */
router.get('/:tokenId/owner', async (req, res) => {
  try {
    const { tokenId } = req.params;

    // This would require a contract method to get owner
    // For now, we'll get it from the database
    const media = await Media.findOne({ tokenId: parseInt(tokenId) });
    if (!media) {
      return res.status(404).json({ error: 'NFT not found' });
    }

    res.json({ owner: media.creator });

  } catch (error) {
    console.error('Get NFT owner error:', error);
    res.status(500).json({ error: 'Failed to fetch NFT owner' });
  }
});

/**
 * @route GET /api/nft/:tokenId/likes
 * @desc Check if user liked NFT
 */
router.get('/:tokenId/likes/:userAddress', async (req, res) => {
  try {
    const { tokenId, userAddress } = req.params;

    const hasLiked = await blockchainService.hasUserLiked(tokenId, userAddress);
    res.json({ hasLiked });

  } catch (error) {
    console.error('Check like error:', error);
    res.status(500).json({ error: 'Failed to check like status' });
  }
});

/**
 * @route POST /api/nft/:tokenId/like
 * @desc Toggle like on NFT
 */
router.post('/:tokenId/like', async (req, res) => {
  try {
    const { tokenId } = req.params;
    const { userAddress } = req.body;

    // Toggle like on blockchain
    await blockchainService.toggleLike(tokenId, userAddress);

    // Get updated social data
    const socialData = await blockchainService.getSocialData(tokenId);

    // Update database
    await Media.updateOne(
      { tokenId: parseInt(tokenId) },
      { 
        likes: parseInt(socialData.likes),
        comments: parseInt(socialData.comments)
      }
    );

    res.json({ success: true, socialData });

  } catch (error) {
    console.error('Toggle like error:', error);
    res.status(500).json({ error: 'Failed to toggle like' });
  }
});

/**
 * @route GET /api/nft/stats
 * @desc Get platform statistics
 */
router.get('/stats', async (req, res) => {
  try {
    const totalSupply = await blockchainService.getTotalSupply();
    const totalMedia = await Media.countDocuments({ status: 'minted' });
    const totalUsers = await User.countDocuments();
    const totalSales = await Media.countDocuments({ 
      status: 'minted',
      isForSale: false 
    });

    // Get top creators
    const topCreators = await User.find()
      .sort({ 'stats.totalMinted': -1 })
      .limit(10)
      .select('walletAddress displayName stats avatar')
      .lean();

    // Get recent activity
    const recentMedia = await Media.find({ status: 'minted' })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('creator', 'displayName avatar')
      .select('tokenId title mediaType creator createdAt')
      .lean();

    res.json({
      totalSupply,
      totalMedia,
      totalUsers,
      totalSales,
      topCreators,
      recentMedia
    });

  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

/**
 * @route GET /api/nft/trending
 * @desc Get trending NFTs
 */
router.get('/trending', async (req, res) => {
  try {
    const { limit = 20 } = req.query;

    const trending = await Media.find({ status: 'minted' })
      .sort({ 
        likes: -1,
        views: -1,
        createdAt: -1
      })
      .limit(parseInt(limit))
      .populate('creator', 'displayName avatar')
      .lean();

    res.json(trending);

  } catch (error) {
    console.error('Get trending error:', error);
    res.status(500).json({ error: 'Failed to fetch trending NFTs' });
  }
});

/**
 * @route GET /api/nft/search
 * @desc Search NFTs
 */
router.get('/search', async (req, res) => {
  try {
    const {
      q,
      mediaType,
      category,
      minPrice,
      maxPrice,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 20
    } = req.query;

    const query = { status: 'minted' };

    // Text search
    if (q) {
      query.$text = { $search: q };
    }

    // Filters
    if (mediaType) query.mediaType = mediaType;
    if (category) query.category = category;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = minPrice;
      if (maxPrice) query.price.$lte = maxPrice;
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const nfts = await Media.find(query)
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('creator', 'displayName avatar')
      .lean();

    const total = await Media.countDocuments(query);

    res.json({
      nfts,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });

  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Failed to search NFTs' });
  }
});

module.exports = router;
