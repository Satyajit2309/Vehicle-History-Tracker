import { ethers } from 'ethers';

let provider = null;
let signer = null;

// Clear any existing Ethereum event listeners
export const clearEthListeners = () => {
  if (window.ethereum && window.ethereum.removeAllListeners) {
    window.ethereum.removeAllListeners();
  }
};

export const initWeb3 = async () => {
  clearEthListeners();
  
  if (window.ethereum) {
    try {
      // Request account access
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      });
      
      provider = new ethers.BrowserProvider(window.ethereum);
      signer = await provider.getSigner();
      
      return true;
    } catch (error) {
      console.error('User denied account access:', error);
      return false;
    }
  }
  return false;
};

export const disconnectWeb3 = () => {
  clearEthListeners();
  provider = null;
  signer = null;
};

export const getProvider = () => {
  return provider;
};

export const getSigner = () => {
  return signer;
};

export const getAddress = async () => {
  if (signer) {
    return await signer.getAddress();
  }
  return null;
};

export const switchOrAddNetwork = async (chainId) => {
  if (!window.ethereum) return false;

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: `0x${chainId.toString(16)}` }],
    });
    return true;
  } catch (switchError) {
    if (switchError.code === 4902) {
      try {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: `0x${chainId.toString(16)}`,
              chainName: 'Localhost 8545',
              rpcUrls: ['http://localhost:8545'],
              nativeCurrency: {
                name: 'Ethereum',
                symbol: 'ETH',
                decimals: 18,
              },
            },
          ],
        });
        return true;
      } catch (addError) {
        console.error('Error adding network:', addError);
        return false;
      }
    }
    console.error('Error switching network:', switchError);
    return false;
  }
};

export const signMessage = async (message) => {
  if (signer) {
    return await signer.signMessage(message);
  }
  throw new Error('No signer available');
};

// New function to get current accounts without connecting
export const getCurrentAccounts = async () => {
  if (window.ethereum) {
    try {
      return await window.ethereum.request({ 
        method: 'eth_accounts' 
      });
    } catch (error) {
      console.error('Error getting accounts:', error);
      return [];
    }
  }
  return [];
};