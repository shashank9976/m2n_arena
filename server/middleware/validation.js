const Joi = require('joi');

/**
 * Validate media upload request
 */
const validateMediaUpload = (req, res, next) => {
  const schema = Joi.object({
    title: Joi.string().required().max(100).trim(),
    description: Joi.string().max(1000).trim().allow(''),
    mediaType: Joi.string().valid('photo', 'video').required(),
    price: Joi.string().pattern(/^\d+(\.\d{1,18})?$/).allow('0'),
    royaltyPercentage: Joi.number().integer().min(0).max(1000),
    tags: Joi.string().max(500).trim().allow(''),
    category: Joi.string().valid('art', 'photography', 'video', 'music', 'other'),
    creatorAddress: Joi.string().pattern(/^0x[a-fA-F0-9]{40}$/).required()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      error: 'Validation failed',
      details: error.details.map(detail => detail.message)
    });
  }

  next();
};

/**
 * Validate payment creation request
 */
const validatePaymentCreation = (req, res, next) => {
  const schema = Joi.object({
    nftId: Joi.number().integer().positive().required(),
    buyerAddress: Joi.string().pattern(/^0x[a-fA-F0-9]{40}$/).required(),
    depositCoin: Joi.string().required(),
    depositNetwork: Joi.string().required(),
    settleCoin: Joi.string().required(),
    settleNetwork: Joi.string().required(),
    settleAddress: Joi.string().required(),
    refundAddress: Joi.string().pattern(/^0x[a-fA-F0-9]{40}$/).required()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      error: 'Validation failed',
      details: error.details.map(detail => detail.message)
    });
  }

  next();
};

/**
 * Validate user profile update
 */
const validateUserUpdate = (req, res, next) => {
  const schema = Joi.object({
    username: Joi.string().alphanum().min(3).max(30).trim(),
    displayName: Joi.string().max(50).trim(),
    bio: Joi.string().max(500).trim().allow(''),
    avatar: Joi.string().uri().allow(''),
    coverImage: Joi.string().uri().allow(''),
    socialLinks: Joi.object({
      twitter: Joi.string().uri().allow(''),
      instagram: Joi.string().uri().allow(''),
      website: Joi.string().uri().allow('')
    }),
    preferences: Joi.object({
      notifications: Joi.object({
        email: Joi.boolean(),
        push: Joi.boolean()
      }),
      privacy: Joi.object({
        showEmail: Joi.boolean(),
        showWallet: Joi.boolean()
      })
    })
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      error: 'Validation failed',
      details: error.details.map(detail => detail.message)
    });
  }

  next();
};

/**
 * Validate wallet address parameter
 */
const validateWalletAddress = (req, res, next) => {
  const { address } = req.params;
  
  if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
    return res.status(400).json({
      error: 'Invalid wallet address format'
    });
  }

  next();
};

/**
 * Validate token ID parameter
 */
const validateTokenId = (req, res, next) => {
  const { tokenId } = req.params;
  
  if (!/^\d+$/.test(tokenId) || parseInt(tokenId) <= 0) {
    return res.status(400).json({
      error: 'Invalid token ID format'
    });
  }

  next();
};

module.exports = {
  validateMediaUpload,
  validatePaymentCreation,
  validateUserUpdate,
  validateWalletAddress,
  validateTokenId
};
