import { BrowserProvider, JsonRpcProvider, ethers } from 'ethers';

const CHAIN_ID = Number(import.meta.env.VITE_CHAIN_ID || 11155111);
const RPC_URL = import.meta.env.VITE_RPC_URL || 'https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID';

export async function getProvider() {
  if ((window as any).ethereum) {
    return new BrowserProvider((window as any).ethereum);
  }
  return new JsonRpcProvider(RPC_URL);
}

export async function connectWallet() {
  if (!(window as any).ethereum) throw new Error('MetaMask not installed');
  const provider = new BrowserProvider((window as any).ethereum);
  await provider.send('eth_requestAccounts', []);
  const signer = await provider.getSigner();
  const network = await provider.getNetwork();
  if (Number(network.chainId) !== CHAIN_ID) {
    await switchNetwork(CHAIN_ID);
  }
  return { provider, signer, address: await signer.getAddress() };
}

export async function switchNetwork(chainId: number) {
  const hex = '0x' + chainId.toString(16);
  try {
    await (window as any).ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: hex }]
    });
  } catch (err: any) {
    if (err?.code === 4902) {
      await (window as any).ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [{
          chainId: hex,
          chainName: 'Sepolia Testnet',
          nativeCurrency: { name: 'Ethereum', symbol: 'ETH', decimals: 18 },
          rpcUrls: [RPC_URL],
          blockExplorerUrls: ['https://sepolia.etherscan.io']
        }]
      });
    } else {
      throw err;
    }
  }
}


