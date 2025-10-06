import { useState, useMemo } from 'react';
import { Search, Filter, Grid, List, TrendingUp, Clock } from 'lucide-react';
import { useNFT } from '../contexts/NFTContext';
import NFTCard from './NFTCard';

export default function Marketplace() {
  const { nfts } = useNFT();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'photo' | 'video'>('all');
  const [selectedRarity, setSelectedRarity] = useState<'all' | 'common' | 'rare' | 'epic' | 'legendary'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'price_low' | 'price_high' | 'likes'>('newest');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);

  const filteredAndSortedNFTs = useMemo(() => {
    let filtered = nfts.filter(nft => {
      // Search filter
      if (searchTerm && !nft.title.toLowerCase().includes(searchTerm.toLowerCase()) && 
          !nft.description.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false;
      }

      // Category filter
      if (selectedCategory !== 'all' && nft.category !== selectedCategory) {
        return false;
      }

      // Rarity filter
      if (selectedRarity !== 'all' && nft.rarity !== selectedRarity) {
        return false;
      }

      // Price range filter
      if (priceRange.min && parseFloat(nft.price) < parseFloat(priceRange.min)) {
        return false;
      }
      if (priceRange.max && parseFloat(nft.price) > parseFloat(priceRange.max)) {
        return false;
      }

      return true;
    });

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'price_low':
          return parseFloat(a.price) - parseFloat(b.price);
        case 'price_high':
          return parseFloat(b.price) - parseFloat(a.price);
        case 'likes':
          return b.likes - a.likes;
        default:
          return 0;
      }
    });

    return filtered;
  }, [nfts, searchTerm, selectedCategory, selectedRarity, sortBy, priceRange]);

  const stats = useMemo(() => {
    const forSale = nfts.filter(nft => nft.isForSale);
    const totalVolume = forSale.reduce((sum, nft) => sum + parseFloat(nft.price), 0);
    const avgPrice = forSale.length > 0 ? totalVolume / forSale.length : 0;
    
    return {
      total: nfts.length,
      forSale: forSale.length,
      totalVolume: totalVolume.toFixed(1),
      avgPrice: avgPrice.toFixed(2)
    };
  }, [nfts]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">NFT Marketplace</h1>
        <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600">
          <span>Total: {stats.total} NFTs</span>
          <span>For Sale: {stats.forSale} NFTs</span>
          <span>Total Volume: {stats.totalVolume} ETH</span>
          <span>Avg Price: {stats.avgPrice} ETH</span>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-8">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search Bar */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search NFTs by name or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          {/* Quick Filters */}
          <div className="flex items-center gap-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
              <option value="likes">Most Liked</option>
            </select>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center px-4 py-3 border rounded-lg transition-colors ${
                showFilters 
                  ? 'border-purple-500 bg-purple-50 text-purple-600' 
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <Filter className="w-5 h-5 mr-2" />
              Filters
            </button>

            <div className="flex border border-gray-300 rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-3 ${viewMode === 'grid' ? 'bg-purple-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-3 ${viewMode === 'list' ? 'bg-purple-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="grid md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="all">All Categories</option>
                  <option value="photo">Photos</option>
                  <option value="video">Videos</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Rarity</label>
                <select
                  value={selectedRarity}
                  onChange={(e) => setSelectedRarity(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="all">All Rarities</option>
                  <option value="common">Common</option>
                  <option value="rare">Rare</option>
                  <option value="epic">Epic</option>
                  <option value="legendary">Legendary</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Min Price (ETH)</label>
                <input
                  type="number"
                  step="0.1"
                  value={priceRange.min}
                  onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="0.0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Max Price (ETH)</label>
                <input
                  type="number"
                  step="0.1"
                  value={priceRange.max}
                  onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="100.0"
                />
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('all');
                  setSelectedRarity('all');
                  setPriceRange({ min: '', max: '' });
                  setSortBy('newest');
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Clear All Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">
          {filteredAndSortedNFTs.length} NFT{filteredAndSortedNFTs.length !== 1 ? 's' : ''} Found
        </h2>
        
        {/* Trending Categories */}
        <div className="flex items-center space-x-2 text-sm">
          <TrendingUp className="w-4 h-4 text-purple-600" />
          <span className="text-gray-600">Trending:</span>
          <button
            onClick={() => setSelectedCategory('photo')}
            className="text-purple-600 hover:text-purple-700"
          >
            Photography
          </button>
          <span className="text-gray-300">•</span>
          <button
            onClick={() => setSortBy('likes')}
            className="text-purple-600 hover:text-purple-700"
          >
            Most Liked
          </button>
        </div>
      </div>

      {/* NFT Grid/List */}
      {filteredAndSortedNFTs.length > 0 ? (
        <div className={`grid gap-6 ${
          viewMode === 'grid' 
            ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
            : 'grid-cols-1'
        }`}>
          {filteredAndSortedNFTs.map((nft) => (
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
            <Search className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No NFTs Found</h3>
          <p className="text-gray-600 mb-6">Try adjusting your search or filter criteria</p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('all');
              setSelectedRarity('all');
              setPriceRange({ min: '', max: '' });
            }}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* Load More (Pagination placeholder) */}
      {filteredAndSortedNFTs.length > 0 && (
        <div className="text-center mt-12">
          <button className="px-8 py-3 border border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 hover:bg-gray-50 transition-colors">
            Load More NFTs
          </button>
        </div>
      )}
    </div>
  );
}