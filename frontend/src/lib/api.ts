import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';

export const api = axios.create({
  baseURL: `${API_BASE}/api`,
  timeout: 20000
});

// Media
export async function fetchMedia(params: Record<string, any> = {}) {
  const { data } = await api.get('/media', { params });
  return data;
}

export async function fetchMediaById(tokenId: string) {
  const { data } = await api.get(`/media/${tokenId}`);
  return data;
}

export async function toggleLike(tokenId: string, userAddress: string) {
  const { data } = await api.post(`/media/${tokenId}/like`, { userAddress });
  return data;
}

export async function uploadAndMint(formData: FormData, onUploadProgress?: (p: number) => void) {
  const { data } = await api.post('/media/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (evt) => {
      if (!evt.total) return;
      const p = Math.round((evt.loaded * 100) / evt.total);
      onUploadProgress?.(p);
    }
  });
  return data;
}

export async function setForSale(tokenId: string, price: string, isForSale: boolean, walletAddress: string) {
  const { data } = await api.post(`/media/${tokenId}/sale`, { price, isForSale, walletAddress });
  return data;
}

// NFT
export async function fetchTrending() {
  const { data } = await api.get('/nft/trending');
  return data;
}

export async function fetchStats() {
  const { data } = await api.get('/nft/stats');
  return data;
}

// User
export async function fetchUser(address: string) {
  const { data } = await api.get(`/user/${address}`);
  return data;
}

export async function fetchUserMedia(address: string, params: Record<string, any> = {}) {
  const { data } = await api.get(`/user/${address}/media`, { params });
  return data;
}

// Payment
export async function listCoins() {
  const { data } = await api.get('/payment/coins');
  return data;
}

export async function createShift(payload: any) {
  const { data } = await api.post('/payment/create', payload);
  return data;
}

export async function getShiftStatus(shiftId: string) {
  const { data } = await api.get(`/payment/status/${shiftId}`);
  return data;
}


