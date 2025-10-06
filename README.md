# NFT Media Platform with SideShift Integration

A decentralized photo and video sharing platform that allows users to mint, trade, and share media as NFTs with cryptocurrency payment integration via SideShift.

## 🚀 Features

- **NFT Minting**: Upload photos and videos to create NFTs
- **Decentralized Storage**: Media stored on IPFS for censorship resistance
- **Crypto Payments**: Buy NFTs with any supported cryptocurrency via SideShift
- **Social Features**: Like, comment, and follow creators
- **Creator Royalties**: Earn ongoing royalties from resales
- **Marketplace**: Browse, search, and filter NFTs
- **Wallet Integration**: MetaMask wallet support

## 🛠 Tech Stack

### Frontend
- React 18
- React Router
- Ethers.js
- Styled Components
- React Dropzone
- React QR Code

### Backend
- Node.js
- Express.js
- MongoDB
- IPFS
- Pinata (IPFS pinning)

### Blockchain
- Solidity
- Hardhat
- OpenZeppelin
- Polygon Network

### Payment Integration
- SideShift API
- Multi-cryptocurrency support

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB
- MetaMask wallet
- SideShift account
- IPFS node (or use Infura/Pinata)

## 🔧 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd nft-media-platform
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Install contract dependencies
cd ../contracts
npm install
```

### 3. Environment Setup

Create environment files:

```bash
# Copy example environment files
cp env.example .env
cp server/.env.example server/.env
cp frontend/.env.example frontend/.env
```

Update the environment variables:

#### Root `.env`
```env
# SideShift API Configuration
SIDESHIFT_SECRET=your_sideshift_secret_key_here
SIDESHIFT_AFFILIATE_ID=your_affiliate_id_here
SIDESHIFT_BASE_URL=https://sideshift.ai/api/v2

# Blockchain Configuration
PRIVATE_KEY=your_wallet_private_key_here
RPC_URL=https://polygon-rpc.com
CONTRACT_ADDRESS=your_deployed_contract_address

# IPFS Configuration
IPFS_GATEWAY_URL=https://ipfs.io/ipfs/
PINATA_API_KEY=your_pinata_api_key
PINATA_SECRET_KEY=your_pinata_secret_key

# Database Configuration
DATABASE_URL=mongodb://localhost:27017/nft-media-platform

# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend Configuration
REACT_APP_CONTRACT_ADDRESS=your_deployed_contract_address
REACT_APP_RPC_URL=https://polygon-rpc.com
REACT_APP_CHAIN_ID=137
```

### 4. Database Setup

Start MongoDB:
```bash
# Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Or using local installation
mongod
```

### 5. Deploy Smart Contracts

```bash
cd contracts

# Compile contracts
npm run compile

# Deploy to testnet (Sepolia)
npm run deploy:testnet

# Deploy to mainnet (Polygon)
npm run deploy:polygon
```

Update the `CONTRACT_ADDRESS` in your environment files with the deployed contract address.

### 6. Start the Application

```bash
# Start all services (from root directory)
npm run dev

# Or start individually:

# Start backend server
cd server
npm run dev

# Start frontend (in another terminal)
cd frontend
npm start
```

## 🌐 Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Health Check: http://localhost:5000/api/health

## 📱 Usage

### 1. Connect Wallet
- Click "Connect Wallet" in the header
- Approve the connection in MetaMask
- Ensure you're on the Sepolia testnet

### 2. Upload & Mint NFT
- Navigate to the Upload page
- Drag and drop or select a media file
- Fill in the NFT details (title, description, price, etc.)
- Click "Upload & Mint NFT"
- Wait for the transaction to complete

### 3. Browse Marketplace
- Visit the Marketplace page
- Use filters to find specific NFTs
- Click on any NFT to view details

### 4. Purchase NFT
- Click "Buy" on any NFT for sale
- Choose your preferred cryptocurrency
- Follow the payment instructions
- Wait for the transaction to complete

### 5. Manage Your NFTs
- Visit your profile page
- View your created and collected NFTs
- Update sale prices or remove from sale

## 🚨 Important Notes for Sepolia Testnet

1. **Test First**: Use Sepolia testnet before mainnet
2. **API Keys**: Get real API keys from SideShift and Pinata
3. **Wallet**: Ensure you have ETH for gas fees on Sepolia
4. **Network**: Switch MetaMask to Sepolia testnet
5. **Get Sepolia ETH**: Use [Sepolia Faucet](https://sepoliafaucet.com/) for test ETH
6. **Infura Setup**: Get a free Infura project ID for Sepolia RPC access

## 🔑 API Endpoints

### Media
- `POST /api/media/upload` - Upload and mint NFT
- `GET /api/media` - Get all media with filters
- `GET /api/media/:tokenId` - Get specific media
- `POST /api/media/:tokenId/like` - Toggle like

### NFT
- `GET /api/nft/:tokenId` - Get NFT details
- `GET /api/nft/trending` - Get trending NFTs
- `GET /api/nft/search` - Search NFTs
- `GET /api/nft/stats` - Get platform statistics

### Payment
- `GET /api/payment/coins` - Get supported coins
- `POST /api/payment/create` - Create payment shift
- `GET /api/payment/status/:shiftId` - Get payment status

### User
- `GET /api/user/:address` - Get user profile
- `PUT /api/user/:address` - Update user profile
- `GET /api/user/:address/media` - Get user's media

## 🧪 Testing

```bash
# Test smart contracts
cd contracts
npm test

# Test backend API
cd server
npm test
```

## 🚀 Deployment

### Frontend (Vercel/Netlify)
```bash
cd frontend
npm run build
# Deploy the build folder
```

### Backend (Railway/Heroku)
```bash
cd server
# Configure environment variables
# Deploy the server directory
```

### Smart Contracts
```bash
cd contracts
npm run deploy
```

## 🔒 Security Considerations

- Never commit private keys to version control
- Use environment variables for sensitive data
- Validate all user inputs
- Implement rate limiting
- Use HTTPS in production
- Regularly update dependencies

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Join our community Discord

## 🔗 Links

- [SideShift API Documentation](https://sideshift.ai/api)
- [IPFS Documentation](https://docs.ipfs.io/)
- [Polygon Network](https://polygon.technology/)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/)

---

Built with ❤️ for the decentralized future of media sharing.
