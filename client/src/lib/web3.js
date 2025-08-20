import { ethers } from 'ethers';

let provider = null;
let signer = null;

export const initWeb3 = async () => {
  if (window.ethereum) {
    provider = new ethers.BrowserProvider(window.ethereum);
    signer = await provider.getSigner();
    return true;
  }
  return false;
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
    // This error code indicates that the chain has not been added to MetaMask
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