import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Provider';
import { useAuth } from '../hooks/useAuth';
import { Link } from 'react-router-dom';
import LoginModal from './LoginModal';

const UserMenu = () => {
  const { account, disconnectWallet, connectWallet } = useWeb3();
  const { user, isAuthenticated, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const handleLogout = () => {
    logout();
    disconnectWallet();
    setIsMenuOpen(false);
  };

  const handleSwitchAccount = async () => {
    try {
      // Request MetaMask to show account selection
      await window.ethereum.request({
        method: 'wallet_requestPermissions',
        params: [{ eth_accounts: {} }]
      });
      
      // This will trigger the accountsChanged event and reload the page
    } catch (error) {
      console.error('Error switching account:', error);
    }
  };

  const handleLoginSuccess = () => {
    setIsLoginModalOpen(false);
  };

  if (!account) {
    return (
      <>
        <button
          onClick={() => setIsLoginModalOpen(true)}
          className="btn-primary"
        >
          Login
        </button>
        <LoginModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          onSuccess={handleLoginSuccess}
        />
      </>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-700">
            Connected: {account.slice(0, 8)}...{account.slice(-6)}
          </span>
          <button
            onClick={handleSwitchAccount}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Switch
          </button>
          <button
            onClick={() => setIsLoginModalOpen(true)}
            className="btn-primary"
          >
            Complete Login
          </button>
        </div>
        <LoginModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          onSuccess={handleLoginSuccess}
        />
      </>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        className="flex items-center space-x-2 bg-gray-100 rounded-full px-4 py-2 hover:bg-gray-200"
      >
        <span className="text-sm font-medium">
          {user?.email || user?.wallet.slice(0, 8)}...{user?.wallet.slice(-6)}
        </span>
        <span className={`transform transition-transform ${isMenuOpen ? 'rotate-180' : ''}`}>
          ▼
        </span>
      </button>

      {isMenuOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50">
          <div className="px-4 py-2 border-b">
            <p className="text-sm text-gray-600">Role: {user?.role}</p>
            <p className="text-xs text-gray-500 mt-1">
              {account.slice(0, 8)}...{account.slice(-6)}
            </p>
          </div>
          {/* New Quick Access Link */}
          <Link
            to="/my-vehicles"
            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            onClick={() => setIsMenuOpen(false)}
          >
            My Vehicles
          </Link>
          <button
            onClick={handleSwitchAccount}
            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
          >
            Switch Account
          </button>
          <button
            onClick={handleLogout}
            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
};

export default UserMenu;
