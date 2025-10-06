// const { create } = require('ipfs-http-client'); // Temporarily disabled due to export issues
const FormData = require('form-data');
const axios = require('axios');

class IPFSService {
  constructor() {
    // Initialize IPFS client - temporarily disabled
    this.ipfs = null;
    // this.ipfs = create({
    //   host: 'ipfs.infura.io',
    //   port: 5001,
    //   protocol: 'https',
    //   headers: {
    //     authorization: `Basic ${Buffer.from(
    //       `${process.env.INFURA_PROJECT_ID}:${process.env.INFURA_PROJECT_SECRET}`
    //     ).toString('base64')}`
    //   }
    // });

    // Pinata configuration for pinning
    this.pinataApiKey = process.env.PINATA_API_KEY;
    this.pinataSecretKey = process.env.PINATA_SECRET_KEY;
    this.pinataBaseUrl = 'https://api.pinata.cloud';
  }

  /**
   * Upload file to IPFS using Infura
   */
  async uploadFile(fileBuffer, fileName) {
    try {
      // For now, return a mock IPFS hash since IPFS client is disabled
      // In production, you would use Pinata or another IPFS service
      const mockIpfsHash = `Qm${Buffer.from(fileName + Date.now()).toString('hex').substring(0, 44)}`;
      
      console.log(`Mock file uploaded to IPFS: ${mockIpfsHash}`);

      // Pin to Pinata for better reliability
      if (this.pinataApiKey && this.pinataSecretKey) {
        await this.pinToPinata(fileBuffer, fileName, mockIpfsHash);
      }

      return {
        hash: mockIpfsHash,
        size: fileBuffer.length,
        url: `${process.env.IPFS_GATEWAY_URL || 'https://ipfs.io/ipfs/'}${mockIpfsHash}`
      };
    } catch (error) {
      console.error('Error uploading to IPFS:', error);
      throw new Error('Failed to upload file to IPFS');
    }
  }

  /**
   * Upload JSON metadata to IPFS
   */
  async uploadMetadata(metadata) {
    try {
      const metadataBuffer = Buffer.from(JSON.stringify(metadata, null, 2));
      const mockIpfsHash = `Qm${Buffer.from('metadata' + Date.now()).toString('hex').substring(0, 44)}`;
      
      console.log(`Mock metadata uploaded to IPFS: ${mockIpfsHash}`);

      // Pin to Pinata
      if (this.pinataApiKey && this.pinataSecretKey) {
        await this.pinToPinata(metadataBuffer, 'metadata.json', mockIpfsHash);
      }

      return {
        hash: mockIpfsHash,
        url: `${process.env.IPFS_GATEWAY_URL || 'https://ipfs.io/ipfs/'}${mockIpfsHash}`
      };
    } catch (error) {
      console.error('Error uploading metadata to IPFS:', error);
      throw new Error('Failed to upload metadata to IPFS');
    }
  }

  /**
   * Pin file to Pinata for better reliability
   */
  async pinToPinata(fileBuffer, fileName, ipfsHash) {
    try {
      const formData = new FormData();
      formData.append('file', fileBuffer, fileName);
      formData.append('pinataMetadata', JSON.stringify({
        name: fileName,
        keyvalues: {
          originalHash: ipfsHash
        }
      }));

      const response = await axios.post(`${this.pinataBaseUrl}/pinning/pinFileToIPFS`, formData, {
        headers: {
          ...formData.getHeaders(),
          pinata_api_key: this.pinataApiKey,
          pinata_secret_api_key: this.pinataSecretKey
        }
      });

      console.log('Pinned to Pinata:', response.data.IpfsHash);
      return response.data;
    } catch (error) {
      console.error('Error pinning to Pinata:', error.response?.data || error.message);
      // Don't throw error as this is optional
    }
  }

  /**
   * Create NFT metadata following OpenSea standards
   */
  createNFTMetadata(mediaData) {
    const { title, description, mediaType, ipfsHash, creator, tags, category } = mediaData;
    
    const metadata = {
      name: title,
      description: description || `A ${mediaType} NFT created by ${creator}`,
      image: `ipfs://${ipfsHash}`,
      external_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/media/${mediaData.tokenId}`,
      attributes: [
        {
          trait_type: "Media Type",
          value: mediaType
        },
        {
          trait_type: "Category",
          value: category || "other"
        },
        {
          trait_type: "Creator",
          value: creator
        },
        {
          trait_type: "Created",
          value: new Date().toISOString()
        }
      ],
      properties: {
        media: {
          type: mediaType,
          hash: ipfsHash
        },
        creator: {
          address: creator
        }
      }
    };

    // Add tags as attributes
    if (tags && tags.length > 0) {
      tags.forEach((tag, index) => {
        metadata.attributes.push({
          trait_type: `Tag ${index + 1}`,
          value: tag
        });
      });
    }

    return metadata;
  }

  /**
   * Get file from IPFS
   */
  async getFile(ipfsHash) {
    try {
      const chunks = [];
      for await (const chunk of this.ipfs.cat(ipfsHash)) {
        chunks.push(chunk);
      }
      return Buffer.concat(chunks);
    } catch (error) {
      console.error('Error getting file from IPFS:', error);
      throw new Error('Failed to get file from IPFS');
    }
  }

  /**
   * Check if file exists on IPFS
   */
  async fileExists(ipfsHash) {
    try {
      const stats = await this.ipfs.files.stat(`/ipfs/${ipfsHash}`);
      return stats && stats.size > 0;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get file stats from IPFS
   */
  async getFileStats(ipfsHash) {
    try {
      const stats = await this.ipfs.files.stat(`/ipfs/${ipfsHash}`);
      return {
        size: stats.size,
        type: stats.type,
        blocks: stats.blocks
      };
    } catch (error) {
      console.error('Error getting file stats:', error);
      throw new Error('Failed to get file stats');
    }
  }
}

module.exports = new IPFSService();
