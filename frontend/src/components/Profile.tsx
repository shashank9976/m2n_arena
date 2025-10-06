import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Copy, ExternalLink, Settings, Grid, List, Calendar, Trophy, Heart, Eye } from 'lucide-react';
import { useNFT } from '../contexts/NFTContext';
import NFTCard from './NFTCard';

export default function Profile() {
  const { address } = useParams<{ address: string }>();
  const { nfts, wallet, isConnected } = useNFT();
  const [activeTab, setActiveTab] = useState<'created' | 'collected' | 'liked'>('created');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const isOwnProfile = wallet === address;

  const userNFTs = useMemo(() => {
    switch (activeTab) {
      case 'created':
        return nfts.filter(nft => nft.creator === address);
      case 'collected':
        return nfts.filter(nft => nft.owner === address && nft.creator !== address);
      case 'liked':
        return nfts.filter(nft => nft.isLiked); // In real app, this would be user-specific
      default:
        return [];
    }
  }, [nfts, address, activeTab]);

  const stats = useMemo(() => {
    const created = nfts.filter(nft => nft.creator === address);
    const collected = nfts.filter(nft => nft.owner === address);
    const totalLikes = created.reduce((sum, nft) => sum + nft.likes, 0);
    const totalViews = created.reduce((sum, nft) => sum + nft.views, 0);
    const totalVolume = created
      .filter(nft => nft.owner !== nft.creator)
      .reduce((sum, nft) => sum + parseFloat(nft.price), 0);

    return {
      created: created.length,
      collected: collected.length,
      totalLikes,
      totalViews,
      totalVolume: totalVolume.toFixed(2)
    };
  }, [nfts, address]);

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const copyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Profile Header */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden mb-8">
        {/* Cover Image */}
        <div className="h-32 bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600"></div>
        
        {/* Profile Info */}
        <div className="px-6 pb-6">
          <div className="flex items-start justify-between -mt-16 mb-4">
            <div className="w-32 h-32 bg-white rounded-full border-4 border-white shadow-lg flex items-center justify-center">
              <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
                <span className="text-2xl font-bold text-white">
                  {address?.slice(2, 4).toUpperCase()}
                </span>
              </div>
            </div>
            
            {isOwnProfile && (
              <button className="mt-4 px-4 py-2 border border-gray-300 rounded-lg hover:border-gray-400 transition-colors flex items-center">
                <Settings className="w-4 h-4 mr-2" />
                Edit Profile
              </button>
            )}
          </div>

          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {isOwnProfile ? 'Your Profile' : `Creator ${formatAddress(address!)}`}
            </h1>
            <div className="flex items-center space-x-4 text-gray-600">
              <div className="flex items-center space-x-2">
                <span className="font-mono text-sm">{formatAddress(address!)}</span>
                <button 
                  onClick={copyAddress}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button className="text-gray-400 hover:text-gray-600">
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center space-x-1">
                <Calendar className="w-4 h-4" />
                <span className="text-sm">Joined Jan 2024</span>
              </div>
            </div>
          </div>

          {/* Bio */}
          <p className="text-gray-700 mb-6 max-w-2xl">
            Digital artist and photographer passionate about creating unique NFTs. 
            Exploring the intersection of technology and creativity through blockchain art.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{stats.created}</div>
              <div className="text-sm text-gray-600">Created</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{stats.collected}</div>
              <div className="text-sm text-gray-600">Collected</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{stats.totalLikes}</div>
              <div className="text-sm text-gray-600">Total Likes</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{stats.totalViews}</div>
              <div className="text-sm text-gray-600">Total Views</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{stats.totalVolume}</div>
              <div className="text-sm text-gray-600">Volume (ETH)</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs and Controls */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          {/* Tabs */}
          <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('created')}
              className={`px-4 py-2 rounded-md transition-all ${
                activeTab === 'created'
                  ? 'bg-white text-purple-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Created ({stats.created})
            </button>
            <button
              onClick={() => setActiveTab('collected')}
              className={`px-4 py-2 rounded-md transition-all ${
                activeTab === 'collected'
                  ? 'bg-white text-purple-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Collected ({stats.collected})
            </button>
            {isOwnProfile && (
              <button
                onClick={() => setActiveTab('liked')}
                className={`px-4 py-2 rounded-md transition-all ${
                  activeTab === 'liked'
                    ? 'bg-white text-purple-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Heart className="w-4 h-4 inline mr-1" />
                Liked
              </button>
            )}
          </div>

          {/* View Mode Toggle */}
          <div className="flex border border-gray-300 rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-3 ${viewMode === 'grid' ? 'bg-purple-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-3 ${viewMode === 'list' ? 'bg-purple-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* NFT Grid */}
      {userNFTs.length > 0 ? (
        <div className={`grid gap-6 ${
          viewMode === 'grid' 
            ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
            : 'grid-cols-1'
        }`}>
          {userNFTs.map((nft) => (
            <NFTCard 
              key={nft.tokenId} 
              nft={nft} 
              compact={viewMode === 'grid'}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            {activeTab === 'created' && <Trophy className="w-10 h-10 text-gray-400" />}
            {activeTab === 'collected' && <Grid className="w-10 h-10 text-gray-400" />}
            {activeTab === 'liked' && <Heart className="w-10 h-10 text-gray-400" />}
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {activeTab === 'created' && 'No NFTs Created Yet'}
            {activeTab === 'collected' && 'No NFTs Collected Yet'}
            {activeTab === 'liked' && 'No Liked NFTs Yet'}
          </h3>
          <p className="text-gray-600 mb-6">
            {activeTab === 'created' && isOwnProfile && 'Start creating your first NFT to build your collection'}
            {activeTab === 'created' && !isOwnProfile && 'This creator hasn\'t made any NFTs yet'}
            {activeTab === 'collected' && isOwnProfile && 'Browse the marketplace to find NFTs you love'}
            {activeTab === 'collected' && !isOwnProfile && 'This user hasn\'t collected any NFTs yet'}
            {activeTab === 'liked' && 'Heart NFTs you love to keep track of your favorites'}
          </p>
          {isOwnProfile && activeTab === 'created' && (
            <Link
              to="/upload"
              className="inline-flex items-center px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Create Your First NFT
            </Link>
          )}
          {isOwnProfile && activeTab === 'collected' && (
            <Link
              to="/marketplace"
              className="inline-flex items-center px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Explore Marketplace
            </Link>
          )}
        </div>
      )}

      {/* Achievement Badges (if own profile) */}
      {isOwnProfile && stats.created > 0 && (
        <div className="mt-12 bg-white rounded-xl shadow-md p-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
            <Trophy className="w-5 h-5 mr-2 text-yellow-500" />
            Achievements
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.created >= 1 && (
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-center">
                <div className="text-2xl mb-2">🎨</div>
                <div className="font-semibold text-purple-900">First Creation</div>
                <div className="text-sm text-purple-600">Created your first NFT</div>
              </div>
            )}
            {stats.created >= 5 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                <div className="text-2xl mb-2">🚀</div>
                <div className="font-semibold text-blue-900">Rising Creator</div>
                <div className="text-sm text-blue-600">Created 5+ NFTs</div>
              </div>
            )}
            {stats.totalLikes >= 100 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                <div className="text-2xl mb-2">❤️</div>
                <div className="font-semibold text-red-900">Community Favorite</div>
                <div className="text-sm text-red-600">100+ total likes</div>
              </div>
            )}
            {stats.totalVolume !== '0.00' && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <div className="text-2xl mb-2">💰</div>
                <div className="font-semibold text-green-900">First Sale</div>
                <div className="text-sm text-green-600">Made your first sale</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}