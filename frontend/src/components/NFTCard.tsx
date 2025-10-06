import { Link } from 'react-router-dom';
import { Heart, Eye, Play, Star } from 'lucide-react';
import { useNFT, NFT } from '../contexts/NFTContext';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface NFTCardProps {
  nft: NFT;
  compact?: boolean;
}

export default function NFTCard({ nft, compact = false }: NFTCardProps) {
  const { toggleLike, isConnected } = useNFT();

  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isConnected) {
      toggleLike(nft.tokenId);
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-gray-600 bg-gray-100';
      case 'rare': return 'text-blue-600 bg-blue-100';
      case 'epic': return 'text-purple-600 bg-purple-100';
      case 'legendary': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <Link 
      to={`/nft/${nft.tokenId}`}
      className="block bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group"
    >
      <div className="relative">
        <div className={`aspect-square overflow-hidden ${compact ? 'h-48' : 'h-64'}`}>
          <ImageWithFallback
            src={nft.image}
            alt={nft.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {nft.category === 'video' && (
            <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Play className="w-12 h-12 text-white" />
            </div>
          )}
        </div>
        
        {/* Rarity Badge */}
        <div className={`absolute top-2 left-2 px-2 py-1 rounded-full text-xs font-medium capitalize ${getRarityColor(nft.rarity)}`}>
          <Star className="w-3 h-3 inline mr-1" />
          {nft.rarity}
        </div>
        
        {/* Like Button */}
        <button
          onClick={handleLike}
          className={`absolute top-2 right-2 p-2 rounded-full backdrop-blur-sm transition-all ${
            nft.isLiked 
              ? 'bg-red-500 text-white' 
              : 'bg-white bg-opacity-80 text-gray-600 hover:bg-red-500 hover:text-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${nft.isLiked ? 'fill-current' : ''}`} />
        </button>
      </div>
      
      <div className={`p-${compact ? '4' : '6'}`}>
        <div className="flex items-start justify-between mb-2">
          <h3 className={`font-semibold text-gray-900 truncate ${compact ? 'text-lg' : 'text-xl'}`}>
            {nft.title}
          </h3>
          {nft.isForSale && (
            <div className="text-right">
              <div className={`font-bold text-purple-600 ${compact ? 'text-sm' : 'text-lg'}`}>
                {nft.price} {nft.currency}
              </div>
            </div>
          )}
        </div>
        
        {!compact && (
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
            {nft.description}
          </p>
        )}
        
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>by {formatAddress(nft.creator)}</span>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1">
              <Heart className="w-4 h-4" />
              <span>{nft.likes}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Eye className="w-4 h-4" />
              <span>{nft.views}</span>
            </div>
          </div>
        </div>
        
        {!compact && nft.isForSale && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Creator Royalty: {nft.royalty}%</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                nft.isForSale ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
              }`}>
                {nft.isForSale ? 'For Sale' : 'Not Listed'}
              </span>
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}