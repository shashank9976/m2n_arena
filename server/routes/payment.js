const express = require('express');
const sideshiftService = require('../services/sideshiftService');
const blockchainService = require('../services/blockchainService');
const Transaction = require('../models/Transaction');
const Media = require('../models/Media');
const User = require('../models/User');

const router = express.Router();

/**
 * @route GET /api/payment/coins
 * @desc Get supported coins for payment
 */
router.get('/coins', async (req, res) => {
  try {
    const coins = await sideshiftService.getSupportedCoins();
    res.json(coins);
  } catch (error) {
    console.error('Get coins error:', error);
    res.status(500).json({ error: 'Failed to fetch supported coins' });
  }
});

/**
 * @route POST /api/payment/quote
 * @desc Get payment quote
 */
router.post('/quote', async (req, res) => {
  try {
    const { depositCoin, depositNetwork, settleCoin, settleNetwork, depositAmount } = req.body;

    const quote = await sideshiftService.getShiftQuote({
      depositCoin,
      depositNetwork,
      settleCoin,
      settleNetwork,
      depositAmount
    });

    res.json(quote);
  } catch (error) {
    console.error('Get quote error:', error);
    res.status(500).json({ error: 'Failed to get payment quote' });
  }
});

/**
 * @route POST /api/payment/create
 * @desc Create payment shift for NFT purchase
 */
router.post('/create', async (req, res) => {
  try {
    const {
      nftId,
      buyerAddress,
      depositCoin,
      depositNetwork,
      settleCoin,
      settleNetwork,
      settleAddress,
      refundAddress
    } = req.body;

    // Get NFT details
    const media = await Media.findOne({ tokenId: parseInt(nftId) });
    if (!media) {
      return res.status(404).json({ error: 'NFT not found' });
    }

    if (!media.isForSale) {
      return res.status(400).json({ error: 'NFT is not for sale' });
    }

    // Get user IP for compliance
    const userIP = req.ip || req.connection.remoteAddress || '127.0.0.1';

    // Create variable shift for flexible payment
    const shiftData = {
      depositCoin,
      depositNetwork,
      settleCoin,
      settleNetwork,
      settleAddress,
      refundAddress
    };

    const shift = await sideshiftService.createVariableShift(shiftData, userIP);

    // Create transaction record
    const transaction = new Transaction({
      shiftId: shift.id,
      nftId: parseInt(nftId),
      buyerAddress: buyerAddress.toLowerCase(),
      sellerAddress: media.creator,
      depositCoin,
      depositNetwork,
      depositAmount: shift.depositMin,
      depositAddress: shift.depositAddress,
      settleCoin,
      settleNetwork,
      settleAddress,
      price: media.price,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    });

    await transaction.save();

    // Start monitoring the shift
    sideshiftService.monitorShift(shift.id, async (shiftStatus) => {
      await handleShiftStatusChange(shift.id, shiftStatus);
    });

    res.json({
      success: true,
      shiftId: shift.id,
      depositAddress: shift.depositAddress,
      depositMin: shift.depositMin,
      depositMax: shift.depositMax,
      expiresAt: transaction.expiresAt,
      nft: {
        tokenId: media.tokenId,
        title: media.title,
        price: media.price,
        creator: media.creator
      }
    });

  } catch (error) {
    console.error('Create payment error:', error);
    res.status(500).json({ error: 'Failed to create payment' });
  }
});

/**
 * @route GET /api/payment/status/:shiftId
 * @desc Get payment status
 */
router.get('/status/:shiftId', async (req, res) => {
  try {
    const { shiftId } = req.params;

    const transaction = await Transaction.findOne({ shiftId });
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Get latest status from SideShift
    const shiftStatus = await sideshiftService.getShiftStatus(shiftId);

    res.json({
      transaction,
      shiftStatus
    });

  } catch (error) {
    console.error('Get payment status error:', error);
    res.status(500).json({ error: 'Failed to get payment status' });
  }
});

/**
 * @route POST /api/payment/complete
 * @desc Complete NFT purchase after payment
 */
router.post('/complete', async (req, res) => {
  try {
    const { shiftId } = req.body;

    const transaction = await Transaction.findOne({ shiftId });
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    if (transaction.status === 'settled') {
      return res.json({ 
        success: true, 
        message: 'Transaction already completed',
        transaction 
      });
    }

    // Get latest shift status
    const shiftStatus = await sideshiftService.getShiftStatus(shiftId);

    if (shiftStatus.status === 'settled') {
      // Complete the purchase
      const result = await completePurchase(transaction);
      res.json({ success: true, result });
    } else {
      res.json({ 
        success: false, 
        status: shiftStatus.status,
        message: 'Payment not yet settled'
      });
    }

  } catch (error) {
    console.error('Complete payment error:', error);
    res.status(500).json({ error: 'Failed to complete payment' });
  }
});

/**
 * @route GET /api/payment/history/:address
 * @desc Get payment history for user
 */
router.get('/history/:address', async (req, res) => {
  try {
    const { address } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const transactions = await Transaction.find({
      $or: [
        { buyerAddress: address.toLowerCase() },
        { sellerAddress: address.toLowerCase() }
      ]
    })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('nftId', 'title mediaType ipfsHash')
      .lean();

    const total = await Transaction.countDocuments({
      $or: [
        { buyerAddress: address.toLowerCase() },
        { sellerAddress: address.toLowerCase() }
      ]
    });

    res.json({
      transactions,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });

  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({ error: 'Failed to fetch payment history' });
  }
});

/**
 * Handle shift status changes
 */
async function handleShiftStatusChange(shiftId, shiftStatus) {
  try {
    const transaction = await Transaction.findOne({ shiftId });
    if (!transaction) {
      console.error(`Transaction not found for shift ${shiftId}`);
      return;
    }

    // Update transaction status
    transaction.status = shiftStatus.status;
    
    if (shiftStatus.status === 'settled') {
      transaction.settledAt = new Date();
      transaction.settleAmount = shiftStatus.settleAmount;
      
      // Complete the purchase
      await completePurchase(transaction);
    } else if (shiftStatus.status === 'failed' || shiftStatus.status === 'expired') {
      transaction.errorMessage = shiftStatus.error || 'Transaction failed';
    }

    await transaction.save();
    console.log(`Transaction ${shiftId} status updated to ${shiftStatus.status}`);

  } catch (error) {
    console.error(`Error handling shift status change for ${shiftId}:`, error);
  }
}

/**
 * Complete NFT purchase
 */
async function completePurchase(transaction) {
  try {
    // Purchase NFT on blockchain
    const purchaseResult = await blockchainService.purchaseMedia(
      transaction.nftId,
      transaction.buyerAddress,
      transaction.price
    );

    // Update transaction with blockchain data
    transaction.transactionHash = purchaseResult.transactionHash;
    transaction.blockNumber = purchaseResult.blockNumber;
    transaction.status = 'settled';
    await transaction.save();

    // Update media record
    await Media.updateOne(
      { tokenId: transaction.nftId },
      { 
        isForSale: false,
        price: '0',
        $inc: { views: 1 }
      }
    );

    // Update user stats
    await User.updateOne(
      { walletAddress: transaction.sellerAddress },
      { $inc: { 'stats.totalSold': 1 } }
    );

    await User.updateOne(
      { walletAddress: transaction.buyerAddress },
      { $inc: { 'stats.totalMinted': 1 } }
    );

    console.log(`Purchase completed for NFT ${transaction.nftId}`);
    return purchaseResult;

  } catch (error) {
    console.error(`Error completing purchase for transaction ${transaction.shiftId}:`, error);
    transaction.status = 'failed';
    transaction.errorMessage = error.message;
    await transaction.save();
    throw error;
  }
}

module.exports = router;
