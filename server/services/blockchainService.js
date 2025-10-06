const { ethers } = require('ethers');
const MediaNFT = require('../contracts/MediaNFT.json'); // We'll create this after deployment

class BlockchainService {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(process.env.RPC_URL || "https://sepolia.infura.io/v3/4ff97cef5d7a4ff88c2d80938821228c");
    
    // Only create wallet if private key is available
    if (process.env.PRIVATE_KEY) {
      this.wallet = new ethers.Wallet(process.env.PRIVATE_KEY, this.provider);
    } else {
      console.log("Warning: No private key found, blockchain operations will be limited");
      this.wallet = null;
    }
    
    this.contractAddress = process.env.CONTRACT_ADDRESS || "0x2dDA1264EE6AB75f0FF5441a7f087A59fc631030";
    this.contract = null;
  }

  /**
   * Initialize contract instance
   */
  async initializeContract() {
    if (!this.contractAddress) {
      throw new Error('Contract address not set');
    }
    
    if (!this.wallet) {
      console.log('Warning: No wallet available, using provider-only contract instance');
      this.contract = new ethers.Contract(
        this.contractAddress,
        MediaNFT.abi,
        this.provider
      );
    } else {
      this.contract = new ethers.Contract(
        this.contractAddress,
        MediaNFT.abi,
        this.wallet
      );
    }
    
    console.log('Blockchain service initialized on Sepolia testnet');
  }

  /**
   * Mint a new media NFT
   */
  async mintMedia(recipient, tokenURI, mediaType, ipfsHash, price, royaltyPercentage) {
    try {
      if (!this.contract) {
        await this.initializeContract();
      }

      const tx = await this.contract.mintMedia(
        recipient,
        tokenURI,
        mediaType,
        ipfsHash,
        ethers.parseEther(price.toString()),
        royaltyPercentage
      );

      const receipt = await tx.wait();
      
      // Find the MediaMinted event
      const event = receipt.logs.find(log => {
        try {
          const parsed = this.contract.interface.parseLog(log);
          return parsed.name === 'MediaMinted';
        } catch (e) {
          return false;
        }
      });

      if (event) {
        const parsed = this.contract.interface.parseLog(event);
        return {
          tokenId: parsed.args.tokenId.toString(),
          transactionHash: tx.hash,
          blockNumber: receipt.blockNumber,
          gasUsed: receipt.gasUsed.toString()
        };
      }

      throw new Error('MediaMinted event not found');
    } catch (error) {
      console.error('Error minting NFT:', error);
      throw new Error(`Failed to mint NFT: ${error.message}`);
    }
  }

  /**
   * Purchase media NFT
   */
  async purchaseMedia(tokenId, buyerAddress, price) {
    try {
      if (!this.contract) {
        await this.initializeContract();
      }

      const tx = await this.contract.purchaseMedia(tokenId, {
        value: ethers.parseEther(price.toString())
      });

      const receipt = await tx.wait();
      
      // Find the MediaPurchased event
      const event = receipt.logs.find(log => {
        try {
          const parsed = this.contract.interface.parseLog(log);
          return parsed.name === 'MediaPurchased';
        } catch (e) {
          return false;
        }
      });

      if (event) {
        const parsed = this.contract.interface.parseLog(event);
        return {
          tokenId: parsed.args.tokenId.toString(),
          buyer: parsed.args.buyer,
          seller: parsed.args.seller,
          price: ethers.formatEther(parsed.args.price),
          transactionHash: tx.hash,
          blockNumber: receipt.blockNumber
        };
      }

      throw new Error('MediaPurchased event not found');
    } catch (error) {
      console.error('Error purchasing NFT:', error);
      throw new Error(`Failed to purchase NFT: ${error.message}`);
    }
  }

  /**
   * Set media for sale
   */
  async setForSale(tokenId, price) {
    try {
      if (!this.contract) {
        await this.initializeContract();
      }

      const tx = await this.contract.setForSale(
        tokenId,
        ethers.parseEther(price.toString())
      );

      const receipt = await tx.wait();
      return {
        transactionHash: tx.hash,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      console.error('Error setting for sale:', error);
      throw new Error(`Failed to set for sale: ${error.message}`);
    }
  }

  /**
   * Remove from sale
   */
  async removeFromSale(tokenId) {
    try {
      if (!this.contract) {
        await this.initializeContract();
      }

      const tx = await this.contract.removeFromSale(tokenId);
      const receipt = await tx.wait();
      
      return {
        transactionHash: tx.hash,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      console.error('Error removing from sale:', error);
      throw new Error(`Failed to remove from sale: ${error.message}`);
    }
  }

  /**
   * Get media metadata from contract
   */
  async getMediaMetadata(tokenId) {
    try {
      if (!this.contract) {
        await this.initializeContract();
      }

      const metadata = await this.contract.getMediaMetadata(tokenId);
      return {
        mediaType: metadata.mediaType,
        creator: metadata.creator,
        timestamp: metadata.timestamp.toString(),
        ipfsHash: metadata.ipfsHash,
        price: ethers.formatEther(metadata.price),
        isForSale: metadata.isForSale,
        royaltyPercentage: metadata.royaltyPercentage.toString()
      };
    } catch (error) {
      console.error('Error getting media metadata:', error);
      throw new Error(`Failed to get media metadata: ${error.message}`);
    }
  }

  /**
   * Get social data from contract
   */
  async getSocialData(tokenId) {
    try {
      if (!this.contract) {
        await this.initializeContract();
      }

      const socialData = await this.contract.getSocialData(tokenId);
      return {
        likes: socialData.likes.toString(),
        comments: socialData.comments.toString()
      };
    } catch (error) {
      console.error('Error getting social data:', error);
      throw new Error(`Failed to get social data: ${error.message}`);
    }
  }

  /**
   * Check if user liked a token
   */
  async hasUserLiked(tokenId, userAddress) {
    try {
      if (!this.contract) {
        await this.initializeContract();
      }

      return await this.contract.hasUserLiked(tokenId, userAddress);
    } catch (error) {
      console.error('Error checking like status:', error);
      return false;
    }
  }

  /**
   * Get total supply
   */
  async getTotalSupply() {
    try {
      if (!this.contract) {
        await this.initializeContract();
      }

      const totalSupply = await this.contract.totalSupply();
      return totalSupply.toString();
    } catch (error) {
      console.error('Error getting total supply:', error);
      throw new Error('Failed to get total supply');
    }
  }

  /**
   * Get contract owner
   */
  async getOwner() {
    try {
      if (!this.contract) {
        await this.initializeContract();
      }

      return await this.contract.owner();
    } catch (error) {
      console.error('Error getting owner:', error);
      throw new Error('Failed to get contract owner');
    }
  }

  /**
   * Get platform fee
   */
  async getPlatformFee() {
    try {
      if (!this.contract) {
        await this.initializeContract();
      }

      const fee = await this.contract.platformFee();
      return fee.toString();
    } catch (error) {
      console.error('Error getting platform fee:', error);
      throw new Error('Failed to get platform fee');
    }
  }

  /**
   * Estimate gas for minting
   */
  async estimateMintGas(recipient, tokenURI, mediaType, ipfsHash, price, royaltyPercentage) {
    try {
      if (!this.contract) {
        await this.initializeContract();
      }

      const gasEstimate = await this.contract.mintMedia.estimateGas(
        recipient,
        tokenURI,
        mediaType,
        ipfsHash,
        ethers.parseEther(price.toString()),
        royaltyPercentage
      );

      return gasEstimate.toString();
    } catch (error) {
      console.error('Error estimating gas:', error);
      throw new Error('Failed to estimate gas');
    }
  }
}

module.exports = new BlockchainService();
