import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, Eye, Share2, Clock, Star, Shield, ExternalLink, ArrowLeft } from 'lucide-react';
import { useNFT } from '../contexts/NFTContext';
import { ImageWithFallback } from './figma/ImageWithFallback';
import PaymentModal from './PaymentModal';

export default function NFTDetail() {
  const { tokenId } = useParams<{ tokenId: string }>();
  const { nfts, toggleLike, isConnected, wallet } = useNFT();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  
  const nft = nfts.find(n => n.tokenId === tokenId);

  if (!nft) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">NFT Not Found</h1>
          <Link 
            to="/marketplace"
            className="text-purple-600 hover:text-purple-700"
          >
            Return to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const handleShare = () => {
    navigator.share?.({
      title: nft.title,
      text: nft.description,
      url: window.location.href
    }) || navigator.clipboard.writeText(window.location.href);
  };

  const handleLike = () => {
    if (isConnected) {
      toggleLike(nft.tokenId);
    }
  };

  const isOwner = wallet === nft.owner;
  const canBuy = isConnected && !isOwner && nft.isForSale;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <Link 
        to="/marketplace"
        className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Marketplace
      </Link>

      <div className="grid lg:grid-cols-2 gap-12">
        {/* NFT Media */}
        <div className="space-y-6">
          <div className="relative bg-gray-100 rounded-2xl overflow-hidden aspect-square">
            <ImageWithFallback
              src={nft.image}
              alt={nft.title}
              className="w-full h-full object-cover"
            />
            
            {/* Overlay Actions */}
            <div className="absolute top-4 right-4 flex space-x-2">
              <button
                onClick={handleLike}
                className={`p-3 rounded-full backdrop-blur-sm transition-all ${
                  nft.isLiked 
                    ? 'bg-red-500 text-white' 
                    : 'bg-white bg-opacity-80 text-gray-600 hover:bg-red-500 hover:text-white'
                }`}
              >
                <Heart className={`w-5 h-5 ${nft.isLiked ? 'fill-current' : ''}`} />
              </button>
              <button
                onClick={handleShare}
                className="p-3 bg-white bg-opacity-80 text-gray-600 rounded-full backdrop-blur-sm hover:bg-white transition-all"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>

            {/* Rarity Badge */}
            <div className="absolute top-4 left-4">
              <div className={`px-3 py-1 rounded-full text-sm font-medium capitalize flex items-center ${
                nft.rarity === 'common' ? 'bg-gray-100 text-gray-800' :
                nft.rarity === 'rare' ? 'bg-blue-100 text-blue-800' :
                nft.rarity === 'epic' ? 'bg-purple-100 text-purple-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                <Star className="w-3 h-3 mr-1" />
                {nft.rarity}
              </div>
            </div>
          </div>

          {/* NFT Properties */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Properties</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-600">Type</div>
                <div className="font-semibold capitalize">{nft.category}</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-600">Rarity</div>
                <div className="font-semibold capitalize">{nft.rarity}</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-600">Royalty</div>
                <div className="font-semibold">{nft.royalty}%</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-600">Created</div>
                <div className="font-semibold">{nft.createdAt}</div>
              </div>
            </div>
          </div>
        </div>

        {/* NFT Details */}
        <div className="space-y-6">
          {/* Title and Stats */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{nft.title}</h1>
            <div className="flex items-center space-x-6 text-gray-600">
              <div className="flex items-center space-x-1">
                <Heart className="w-4 h-4" />
                <span>{nft.likes} likes</span>
              </div>
              <div className="flex items-center space-x-1">
                <Eye className="w-4 h-4" />
                <span>{nft.views} views</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
            <p className="text-gray-700 leading-relaxed">{nft.description}</p>
          </div>

          {/* Creator & Owner Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-1">Creator</div>
              <Link 
                to={`/profile/${nft.creator}`}
                className="font-semibold text-purple-600 hover:text-purple-700"
              >
                {formatAddress(nft.creator)}
              </Link>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-1">Owner</div>
              <Link 
                to={`/profile/${nft.owner}`}
                className="font-semibold text-purple-600 hover:text-purple-700"
              >
                {formatAddress(nft.owner)}
              </Link>
            </div>
          </div>

          {/* Price and Sale Info */}
          {nft.isForSale && (
            <div className="bg-white border-2 border-purple-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Current Price</h3>
                <div className="text-right">
                  <div className="text-3xl font-bold text-purple-600">
                    {nft.price} {nft.currency}
                  </div>
                  <div className="text-sm text-gray-600">≈ $4,250 USD</div>
                </div>
              </div>

              {canBuy && (
                <button
                  onClick={() => setShowPaymentModal(true)}
                  className="w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-200 font-semibold"
                >
                  Buy Now
                </button>
              )}

              {isOwner && (
                <div className="space-y-2">
                  <button className="w-full py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold">
                    Update Price
                  </button>
                  <button className="w-full py-3 border border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 transition-colors">
                    Remove from Sale
                  </button>
                </div>
              )}

              {!isConnected && (
                <div className="text-center text-gray-600">
                  <p className="mb-3">Connect your wallet to purchase this NFT</p>
                  <button className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                    Connect Wallet
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Trading History */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Trading History</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <Clock className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <div className="font-medium">Minted</div>
                    <div className="text-sm text-gray-600">{nft.createdAt}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold">—</div>
                  <div className="text-sm text-gray-600">by {formatAddress(nft.creator)}</div>
                </div>
              </div>

              {nft.owner !== nft.creator && (
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <ExternalLink className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-medium">Sale</div>
                      <div className="text-sm text-gray-600">2 days ago</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{nft.price} {nft.currency}</div>
                    <div className="text-sm text-gray-600">to {formatAddress(nft.owner)}</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Blockchain Info */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <Shield className="w-5 h-5 mr-2 text-green-600" />
              Blockchain Details
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Token ID</span>
                <span className="font-medium">#{nft.tokenId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Token Standard</span>
                <span className="font-medium">ERC-721</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Blockchain</span>
                <span className="font-medium">Polygon</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Contract Address</span>
                <span className="font-medium">0x742d...8abc</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <PaymentModal
          nft={nft}
          onClose={() => setShowPaymentModal(false)}
        />
      )}
    </div>
  );
}