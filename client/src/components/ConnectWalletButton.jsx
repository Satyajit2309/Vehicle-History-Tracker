import React from 'react';
import { useWeb3 } from '../context/Web3Provider';

const ConnectWalletButton = () => {
  const { account, isConnected, isLoading, connectWallet, disconnectWallet } = useWeb3();

  const shortenAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  if (isLoading) {
    return (
      <button className="btn-primary opacity-50 cursor-not-allowed" disabled>
        Connecting...
      </button>
    );
  }

  if (isConnected && account) {
    return (
      <div className="flex items-center space-x-4">
        <span className="text-sm text-gray-700">{shortenAddress(account)}</span>
        <button onClick={disconnectWallet} className="btn-secondary">
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <button onClick={connectWallet} className="btn-primary">
      Connect Wallet
    </button>
  );
};

export default ConnectWalletButton;