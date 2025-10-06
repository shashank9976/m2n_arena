import { Link } from 'react-router-dom';
import { ArrowRight, Zap, Shield, Globe, Coins } from 'lucide-react';
import { useNFT } from '../contexts/NFTContext';
import NFTCard from './NFTCard';

export default function Home() {
  const { nfts } = useNFT();
  const featuredNFTs = nfts.slice(0, 3);
  const trendingNFTs = nfts.filter(nft => nft.likes > 150).slice(0, 4);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              Create, Trade & Own
            </h1>
            <h2 className="text-3xl md:text-5xl font-bold mb-8">
              Digital Media as NFTs
            </h2>
            <p className="text-xl md:text-2xl text-purple-200 mb-10 max-w-3xl mx-auto">
              The first decentralized platform for minting photos and videos as NFTs with crypto payments via SideShift
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/marketplace"
                className="inline-flex items-center px-8 py-4 bg-white text-purple-900 rounded-lg hover:bg-purple-50 transition-all duration-200 font-semibold"
              >
                Explore Marketplace
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
              <Link
                to="/upload"
                className="inline-flex items-center px-8 py-4 border-2 border-white text-white rounded-lg hover:bg-white hover:text-purple-900 transition-all duration-200 font-semibold"
              >
                Start Creating
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-bold text-gray-900 mb-4">Why Choose NFTMedia?</h3>
            <p className="text-xl text-gray-600">Built for creators, by creators</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-purple-600" />
              </div>
              <h4 className="text-xl font-semibold mb-2">Instant Minting</h4>
              <p className="text-gray-600">Upload and mint your photos and videos as NFTs in seconds</p>
            </div>
            
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-blue-600" />
              </div>
              <h4 className="text-xl font-semibold mb-2">Decentralized Storage</h4>
              <p className="text-gray-600">Your media is stored on IPFS for permanent, censorship-resistant access</p>
            </div>
            
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Coins className="w-8 h-8 text-green-600" />
              </div>
              <h4 className="text-xl font-semibold mb-2">Crypto Payments</h4>
              <p className="text-gray-600">Buy NFTs with any cryptocurrency using SideShift integration</p>
            </div>
            
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Globe className="w-8 h-8 text-indigo-600" />
              </div>
              <h4 className="text-xl font-semibold mb-2">Creator Royalties</h4>
              <p className="text-gray-600">Earn ongoing royalties from every resale of your NFTs</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured NFTs */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h3 className="text-4xl font-bold text-gray-900 mb-2">Featured Creations</h3>
              <p className="text-xl text-gray-600">Discover exceptional NFTs from top creators</p>
            </div>
            <Link
              to="/marketplace"
              className="text-purple-600 hover:text-purple-700 font-semibold flex items-center"
            >
              View All
              <ArrowRight className="ml-1 w-4 h-4" />
            </Link>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredNFTs.map((nft) => (
              <NFTCard key={nft.tokenId} nft={nft} />
            ))}
          </div>
        </div>
      </section>

      {/* Trending NFTs */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h3 className="text-4xl font-bold text-gray-900 mb-2">Trending Now</h3>
              <p className="text-xl text-gray-600">Most popular NFTs this week</p>
            </div>
            <Link
              to="/marketplace?sort=trending"
              className="text-purple-600 hover:text-purple-700 font-semibold flex items-center"
            >
              See More
              <ArrowRight className="ml-1 w-4 h-4" />
            </Link>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {trendingNFTs.map((nft) => (
              <NFTCard key={nft.tokenId} nft={nft} compact />
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-r from-purple-600 to-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold mb-2">12.5K+</div>
              <div className="text-purple-200">NFTs Created</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">3.2K+</div>
              <div className="text-purple-200">Active Creators</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">45.8K+</div>
              <div className="text-purple-200">Total Sales</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">1.2M+</div>
              <div className="text-purple-200">Community Members</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-4xl font-bold text-gray-900 mb-6">Ready to Start Your NFT Journey?</h3>
          <p className="text-xl text-gray-600 mb-10">
            Join thousands of creators who are already monetizing their digital media
          </p>
          <Link
            to="/upload"
            className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-200 font-semibold"
          >
            Create Your First NFT
            <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}