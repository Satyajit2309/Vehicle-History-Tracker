import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Provider';

const WalletSwitch = () => {
  const { account, connectWallet } = useWeb3();
  const [isSwitching, setIsSwitching] = useState(false);

  const handleSwitchWallet = async () => {
    setIsSwitching(true);
    try {
      // Request account switch in MetaMask
      await window.ethereum.request({
        method: 'wallet_requestPermissions',
        params: [{ eth_accounts: {} }]
      });
      
      // Reload the page to reset state
      window.location.reload();
    } catch (error) {
      console.error('Error switching wallet:', error);
    } finally {
      setIsSwitching(false);
    }
  };

  if (!account) return null;

  return (
    <button
      onClick={handleSwitchWallet}
      disabled={isSwitching}
      className="text-sm text-blue-600 hover:text-blue-800 disabled:opacity-50"
    >
      {isSwitching ? 'Switching...' : 'Switch Wallet'}
    </button>
  );
};

export default WalletSwitch;