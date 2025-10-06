import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState } from 'react';
import Header from './components/Header';
import Home from './components/Home';
import Upload from './components/Upload';
import Marketplace from './components/Marketplace';
import NFTDetail from './components/NFTDetail';
import Profile from './components/Profile';
import { NFTProvider } from './contexts/NFTContext';

function App() {
  return (
    <NFTProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Header />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/upload" element={<Upload />} />
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/nft/:tokenId" element={<NFTDetail />} />
              <Route path="/profile/:address" element={<Profile />} />
            </Routes>
          </main>
        </div>
      </Router>
    </NFTProvider>
  );
}

export default App;