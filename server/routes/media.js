const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Media = require('../models/Media');
const User = require('../models/User');
const ipfsService = require('../services/ipfsService');
const blockchainService = require('../services/blockchainService');
const { validateMediaUpload } = require('../middleware/validation');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|mp4|mov|avi|webm/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image and video files are allowed'));
    }
  }
});

/**
 * @route POST /api/media/upload
 * @desc Upload media and mint NFT
 */
router.post('/upload', upload.single('media'), validateMediaUpload, async (req, res) => {
  try {
    const { title, description, mediaType, price, royaltyPercentage, tags, category, creatorAddress } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Upload file to IPFS
    console.log('Uploading file to IPFS...');
    const ipfsResult = await ipfsService.uploadFile(file.buffer, file.originalname);
    
    // Create or update user
    let user = await User.findOne({ walletAddress: creatorAddress.toLowerCase() });
    if (!user) {
      user = new User({
        walletAddress: creatorAddress.toLowerCase(),
        displayName: `User_${creatorAddress.slice(0, 6)}`
      });
      await user.save();
    }

    // Create NFT metadata
    const metadata = ipfsService.createNFTMetadata({
      title,
      description,
      mediaType,
      ipfsHash: ipfsResult.hash,
      creator: creatorAddress,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      category: category || 'other'
    });

    // Upload metadata to IPFS
    console.log('Uploading metadata to IPFS...');
    const metadataResult = await ipfsService.uploadMetadata(metadata);

    // Create media record in database
    const media = new Media({
      creator: creatorAddress.toLowerCase(),
      mediaType,
      title,
      description,
      ipfsHash: ipfsResult.hash,
      metadataHash: metadataResult.hash,
      price: price || '0',
      isForSale: price && parseFloat(price) > 0,
      royaltyPercentage: royaltyPercentage || 250,
      tags: tags ? tags.split(',').map(tag => tag.trim().toLowerCase()) : [],
      category: category || 'other',
      status: 'minting'
    });

    await media.save();

    // Mint NFT on blockchain
    console.log('Minting NFT on blockchain...');
    const mintResult = await blockchainService.mintMedia(
      creatorAddress,
      `ipfs://${metadataResult.hash}`,
      mediaType,
      ipfsResult.hash,
      price || '0',
      royaltyPercentage || 250
    );

    // Update media record with blockchain data
    media.tokenId = parseInt(mintResult.tokenId);
    media.status = 'minted';
    media.transactionHash = mintResult.transactionHash;
    media.blockNumber = mintResult.blockNumber;
    await media.save();

    // Update user stats
    user.stats.totalMinted += 1;
    await user.save();

    res.json({
      success: true,
      media: {
        tokenId: media.tokenId,
        ipfsHash: ipfsResult.hash,
        metadataHash: metadataResult.hash,
        transactionHash: mintResult.transactionHash,
        url: ipfsResult.url,
        metadataUrl: metadataResult.url
      }
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ 
      error: 'Upload failed', 
      message: error.message 
    });
  }
});

/**
 * @route GET /api/media
 * @desc Get all media with pagination and filters
 */
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      mediaType,
      category,
      creator,
      isForSale,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      search
    } = req.query;

    const query = { status: 'minted' };

    // Apply filters
    if (mediaType) query.mediaType = mediaType;
    if (category) query.category = category;
    if (creator) query.creator = creator.toLowerCase();
    if (isForSale !== undefined) query.isForSale = isForSale === 'true';

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const media = await Media.find(query)
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('creator', 'displayName avatar')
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
    console.error('Get media error:', error);
    res.status(500).json({ error: 'Failed to fetch media' });
  }
});

/**
 * @route GET /api/media/:tokenId
 * @desc Get specific media by token ID
 */
router.get('/:tokenId', async (req, res) => {
  try {
    const { tokenId } = req.params;

    const media = await Media.findOne({ tokenId: parseInt(tokenId) })
      .populate('creator', 'displayName avatar bio stats')
      .lean();

    if (!media) {
      return res.status(404).json({ error: 'Media not found' });
    }

    // Increment view count
    await Media.updateOne(
      { tokenId: parseInt(tokenId) },
      { $inc: { views: 1 } }
    );

    res.json(media);

  } catch (error) {
    console.error('Get media error:', error);
    res.status(500).json({ error: 'Failed to fetch media' });
  }
});

/**
 * @route GET /api/media/creator/:address
 * @desc Get media by creator address
 */
router.get('/creator/:address', async (req, res) => {
  try {
    const { address } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const media = await Media.find({ 
      creator: address.toLowerCase(),
      status: 'minted'
    })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Media.countDocuments({ 
      creator: address.toLowerCase(),
      status: 'minted'
    });

    res.json({
      media,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });

  } catch (error) {
    console.error('Get creator media error:', error);
    res.status(500).json({ error: 'Failed to fetch creator media' });
  }
});

/**
 * @route PUT /api/media/:tokenId/sale
 * @desc Update sale status
 */
router.put('/:tokenId/sale', async (req, res) => {
  try {
    const { tokenId } = req.params;
    const { price, isForSale } = req.body;
    const { walletAddress } = req.body;

    const media = await Media.findOne({ tokenId: parseInt(tokenId) });
    if (!media) {
      return res.status(404).json({ error: 'Media not found' });
    }

    if (media.creator.toLowerCase() !== walletAddress.toLowerCase()) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Update blockchain
    if (isForSale && price > 0) {
      await blockchainService.setForSale(tokenId, price);
    } else {
      await blockchainService.removeFromSale(tokenId);
    }

    // Update database
    media.price = price.toString();
    media.isForSale = isForSale;
    await media.save();

    res.json({ success: true, media });

  } catch (error) {
    console.error('Update sale error:', error);
    res.status(500).json({ error: 'Failed to update sale status' });
  }
});

/**
 * @route POST /api/media/:tokenId/like
 * @desc Toggle like on media
 */
router.post('/:tokenId/like', async (req, res) => {
  try {
    const { tokenId } = req.params;
    const { walletAddress } = req.body;

    // Toggle like on blockchain
    await blockchainService.toggleLike(tokenId, walletAddress);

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
    console.error('Like error:', error);
    res.status(500).json({ error: 'Failed to toggle like' });
  }
});

module.exports = router;
