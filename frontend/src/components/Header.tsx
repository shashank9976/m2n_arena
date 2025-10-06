import { Link } from 'react-router-dom';
import { Wallet, Upload, Grid3X3, User, LogOut } from 'lucide-react';
import { useNFT } from '../contexts/NFTContext';

export default function Header() {
  const { wallet, isConnected, connectWallet, disconnectWallet } = useNFT();

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">N</span>
            </div>
            <span className="text-xl font-bold text-gray-900">NFTMedia</span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link 
              to="/" 
              className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md transition-colors"
            >
              Discover
            </Link>
            <Link 
              to="/marketplace" 
              className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md transition-colors flex items-center space-x-1"
            >
              <Grid3X3 className="w-4 h-4" />
              <span>Marketplace</span>
            </Link>
            {isConnected && (
              <Link 
                to="/upload" 
                className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md transition-colors flex items-center space-x-1"
              >
                <Upload className="w-4 h-4" />
                <span>Create</span>
              </Link>
            )}
          </nav>

          {/* Wallet Connection */}
          <div className="flex items-center space-x-4">
            {isConnected ? (
              <div className="flex items-center space-x-3">
                <Link 
                  to={`/profile/${wallet}`}
                  className="flex items-center space-x-2 px-3 py-2 rounded-lg border border-gray-200 hover:border-gray-300 transition-colors"
                >
                  <User className="w-4 h-4 text-gray-600" />
                  <span className="text-sm text-gray-700">{formatAddress(wallet!)}</span>
                </Link>
                <button
                  onClick={disconnectWallet}
                  className="p-2 text-gray-600 hover:text-gray-900 transition-colors"
                  title="Disconnect Wallet"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={connectWallet}
                className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-200"
              >
                <Wallet className="w-4 h-4" />
                <span>Connect Wallet</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden border-t border-gray-200 py-3">
          <nav className="flex items-center justify-around">
            <Link 
              to="/" 
              className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md transition-colors text-sm"
            >
              Discover
            </Link>
            <Link 
              to="/marketplace" 
              className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md transition-colors text-sm"
            >
              Marketplace
            </Link>
            {isConnected && (
              <Link 
                to="/upload" 
                className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md transition-colors text-sm"
              >
                Create
              </Link>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}