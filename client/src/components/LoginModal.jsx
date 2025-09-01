import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Provider';
import { useAuth } from '../hooks/useAuth';

const LoginModal = ({ isOpen, onClose, onSuccess }) => {
  const { account, connectWallet } = useWeb3();
  const { login, isLoading, error } = useAuth();
  const [isConnecting, setIsConnecting] = useState(false);

  const handleConnectWallet = async () => {
    setIsConnecting(true);
    try {
      await connectWallet();
    } catch (error) {
      console.error('Failed to connect wallet:', error);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleLogin = async () => {
    const success = await login();
    if (success && onSuccess) {
      onSuccess();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-96 max-w-full mx-4">
        <h2 className="text-2xl font-bold mb-4">Login / Register</h2>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {!account ? (
          <div className="text-center">
            <p className="text-gray-600 mb-4">Connect your wallet to continue</p>
            <button
              onClick={handleConnectWallet}
              disabled={isConnecting}
              className="btn-primary w-full disabled:opacity-50"
            >
              {isConnecting ? 'Connecting...' : 'Connect Wallet'}
            </button>
          </div>
        ) : (
          <div className="text-center">
            <p className="text-gray-600 mb-2">Connected wallet:</p>
            <p className="font-mono text-sm mb-4 bg-gray-100 p-2 rounded">
              {account.slice(0, 8)}...{account.slice(-6)}
            </p>
            <button
              onClick={handleLogin}
              disabled={isLoading}
              className="btn-primary w-full disabled:opacity-50"
            >
              {isLoading ? 'Signing...' : 'Sign Message to Login'}
            </button>
            <p className="text-xs text-gray-500 mt-2">
              Signing proves you own this wallet and creates your account
            </p>
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-4 text-gray-500 hover:text-gray-700 text-sm"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default LoginModal;