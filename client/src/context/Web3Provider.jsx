import React, { createContext, useContext, useEffect, useState } from 'react';
import { initWeb3, getAddress, switchOrAddNetwork } from '../lib/web3';
import { initContracts } from '../lib/contracts';

const Web3Context = createContext();

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
};

export const Web3Provider = ({ children }) => {
  const [account, setAccount] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [contracts, setContracts] = useState(null);

  const connectWallet = async () => {
    try {
      setIsLoading(true);
      const hasProvider = await initWeb3();
      
      if (!hasProvider) {
        throw new Error('Please install MetaMask');
      }

      // Request account access
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      
      // Switch to correct network
      const targetChainId = import.meta.env.VITE_CHAIN_ID || 1337;
      await switchOrAddNetwork(parseInt(targetChainId));

      // Get account and chain info
      const address = await getAddress();
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });

      setAccount(address);
      setChainId(parseInt(chainId, 16));
      setIsConnected(true);

      // Initialize contracts
      const initializedContracts = await initContracts();
      setContracts(initializedContracts);

    } catch (error) {
      console.error('Error connecting wallet:', error);
      alert(`Error connecting wallet: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
    setChainId(null);
    setIsConnected(false);
    setContracts(null);
    
    // Clear any stored wallet connection data
    if (window.ethereum && window.ethereum.removeAllListeners) {
      window.ethereum.removeAllListeners();
    }
    
    // Clear localStorage
    localStorage.removeItem('walletconnect');
    localStorage.removeItem('WEB3_CONNECT_CACHED_PROVIDER');
  };

  useEffect(() => {
    const checkConnection = async () => {
      if (window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          if (accounts.length > 0) {
            await connectWallet();
          }
        } catch (error) {
          console.error('Error checking connection:', error);
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };

    checkConnection();

    // Listen for account changes
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length === 0) {
          disconnectWallet();
        } else {
          setAccount(accounts[0]);
        }
      });

      window.ethereum.on('chainChanged', (chainId) => {
        setChainId(parseInt(chainId, 16));
        window.location.reload();
      });
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', () => {});
        window.ethereum.removeListener('chainChanged', () => {});
      }
    };
  }, []);

  const value = {
    account,
    chainId,
    isConnected,
    isLoading,
    contracts,
    connectWallet,
    disconnectWallet
  };

  return (
    <Web3Context.Provider value={value}>
      {children}
    </Web3Context.Provider>
  );
};