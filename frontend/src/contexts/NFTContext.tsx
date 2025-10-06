import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { connectWallet as mmConnect } from '../lib/wallet';
import { fetchMedia, toggleLike as apiToggleLike, setForSale as apiSetForSale, uploadAndMint } from '../lib/api';

export interface NFT {
  tokenId: string;
  title: string;
  description: string;
  image: string;
  creator: string;
  owner: string;
  price: string;
  currency: string;
  category: 'photo' | 'video';
  likes: number;
  views: number;
  isLiked: boolean;
  isForSale: boolean;
  royalty: number;
  createdAt: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

interface NFTContextType {
  nfts: NFT[];
  wallet: string | null;
  isConnected: boolean;
  connectWallet: () => void;
  disconnectWallet: () => void;
  addNFT: (nft: Omit<NFT, 'tokenId' | 'createdAt' | 'likes' | 'views' | 'isLiked'>) => void;
  toggleLike: (tokenId: string) => void;
  updateNFTPrice: (tokenId: string, price: string, isForSale: boolean) => void;
}

const NFTContext = createContext<NFTContextType | null>(null);

// Mock data
const mockNFTs: NFT[] = [
  {
    tokenId: '1',
    title: 'Sunset Paradise',
    description: 'A breathtaking sunset captured at the perfect moment',
    image: 'https://images.unsplash.com/photo-1668214748283-a4471ef4ccf4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdW5zZXQlMjBsYW5kc2NhcGUlMjBwaG90b2dyYXBoeXxlbnwxfHx8fDE3NTk2MDkyNDF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    creator: '0x742d35Cc6634C0532925a3b8D2b4E7F72C8a8abc',
    owner: '0x742d35Cc6634C0532925a3b8D2b4E7F72C8a8abc',
    price: '2.5',
    currency: 'ETH',
    category: 'photo',
    likes: 142,
    views: 1250,
    isLiked: false,
    isForSale: true,
    royalty: 10,
    createdAt: '2024-01-15',
    rarity: 'rare'
  },
  {
    tokenId: '2',
    title: 'Urban Dreams',
    description: 'City lights reflecting in the rain - a moment of urban poetry',
    image: 'https://images.unsplash.com/photo-1624537354079-5cea130cf69b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaXR5JTIwbGlnaHRzJTIwdXJiYW4lMjBwaG90b2dyYXBoeXxlbnwxfHx8fDE3NTk2MDkyNDR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    creator: '0x8Ba1f109551bD432803012645Hac136c82416cc',
    owner: '0x8Ba1f109551bD432803012645Hac136c82416cc',
    price: '1.8',
    currency: 'ETH',
    category: 'photo',
    likes: 89,
    views: 654,
    isLiked: true,
    isForSale: true,
    royalty: 7.5,
    createdAt: '2024-01-14',
    rarity: 'common'
  },
  {
    tokenId: '3',
    title: 'Ocean Waves',
    description: 'Mesmerizing waves in slow motion - nature\'s rhythm',
    image: 'https://images.unsplash.com/photo-1609836964884-99e9b93230e0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvY2VhbiUyMHdhdmVzJTIwbmF0dXJlfGVufDF8fHx8MTc1OTYwOTI0N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    creator: '0x742d35Cc6634C0532925a3b8D2b4E7F72C8a8abc',
    owner: '0x9Cd1f109551bD432803012645Hac136c82416dd',
    price: '5.0',
    currency: 'ETH',
    category: 'video',
    likes: 256,
    views: 2100,
    isLiked: false,
    isForSale: false,
    royalty: 12,
    createdAt: '2024-01-13',
    rarity: 'epic'
  },
  {
    tokenId: '4',
    title: 'Mountain Peak',
    description: 'Standing at the top of the world - pure serenity',
    image: 'https://images.unsplash.com/photo-1676831140178-4f8f5118e254?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3VudGFpbiUyMHBlYWslMjBsYW5kc2NhcGV8ZW58MXx8fHwxNzU5NjA3NTIyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    creator: '0x8Ba1f109551bD432803012645Hac136c82416cc',
    owner: '0x8Ba1f109551bD432803012645Hac136c82416cc',
    price: '3.2',
    currency: 'ETH',
    category: 'photo',
    likes: 178,
    views: 987,
    isLiked: false,
    isForSale: true,
    royalty: 8,
    createdAt: '2024-01-12',
    rarity: 'rare'
  },
  {
    tokenId: '5',
    title: 'Digital Dreams',
    description: 'A journey through digital landscapes - the future is now',
    image: 'https://images.unsplash.com/photo-1633743252577-ccb68cbdb6ed?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaWdpdGFsJTIwYXJ0JTIwYWJzdHJhY3R8ZW58MXx8fHwxNzU5NTg1NDA1fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    creator: '0x9Cd1f109551bD432803012645Hac136c82416dd',
    owner: '0x9Cd1f109551bD432803012645Hac136c82416dd',
    price: '10.0',
    currency: 'ETH',
    category: 'video',
    likes: 423,
    views: 3500,
    isLiked: true,
    isForSale: true,
    royalty: 15,
    createdAt: '2024-01-11',
    rarity: 'legendary'
  }
];

export function NFTProvider({ children }: { children: ReactNode }) {
  const [nfts, setNFTs] = useState<NFT[]>([]);
  const [wallet, setWallet] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchMedia();
        // Expect backend to return media array with fields compatible to NFT interface
        setNFTs(data?.items || []);
      } catch {
        // Fallback to mock if API not ready
        setNFTs(mockNFTs);
      }
    })();
  }, []);

  const connectWallet = async () => {
    const { address } = await mmConnect();
    setWallet(address);
    setIsConnected(true);
  };

  const disconnectWallet = () => {
    setWallet(null);
    setIsConnected(false);
  };

  const addNFT = async (newNFT: Omit<NFT, 'tokenId' | 'createdAt' | 'likes' | 'views' | 'isLiked'> & { file?: File }) => {
    if (!wallet) throw new Error('Connect wallet first');
    const form = new FormData();
    if ((newNFT as any).file) form.append('file', (newNFT as any).file);
    form.append('title', newNFT.title);
    form.append('description', newNFT.description);
    form.append('price', newNFT.price);
    form.append('mediaType', newNFT.category);
    form.append('royaltyPercentage', String(newNFT.royalty ?? 0));
    form.append('creator', wallet);
    const res = await uploadAndMint(form);
    // Refetch list
    const data = await fetchMedia();
    setNFTs(data?.items || []);
    return res;
  };

  const toggleLike = async (tokenId: string) => {
    if (!wallet) throw new Error('Connect wallet first');
    // optimistic
    setNFTs(prev => prev.map(n => n.tokenId === tokenId ? { ...n, isLiked: !n.isLiked, likes: n.isLiked ? n.likes - 1 : n.likes + 1 } : n));
    try { await apiToggleLike(tokenId, wallet); } catch { /* ignore revert */ }
  };

  const updateNFTPrice = async (tokenId: string, price: string, isForSale: boolean) => {
    if (!wallet) throw new Error('Connect wallet first');
    setNFTs(prev => prev.map(n => n.tokenId === tokenId ? { ...n, price, isForSale } : n));
    try { await apiSetForSale(tokenId, price, isForSale, wallet); } catch { /* ignore revert */ }
  };

  return (
    <NFTContext.Provider value={{
      nfts,
      wallet,
      isConnected,
      connectWallet,
      disconnectWallet,
      addNFT,
      toggleLike,
      updateNFTPrice
    }}>
      {children}
    </NFTContext.Provider>
  );
}

export function useNFT() {
  const context = useContext(NFTContext);
  if (!context) {
    throw new Error('useNFT must be used within an NFTProvider');
  }
  return context;
}