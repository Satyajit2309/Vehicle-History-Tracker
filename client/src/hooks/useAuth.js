import { useState, useEffect } from 'react';
import axios from 'axios';
import { useWeb3 } from '../context/Web3Provider';
import { signMessage } from '../lib/web3';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { account, isConnected } = useWeb3();

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('token');
    if (token) {
      fetchProfile();
    } else {
      setIsLoading(false);
    }
  }, [isConnected, account]);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await axios.get('/api/auth/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setUser(response.data.user);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Failed to fetch profile:', error);
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  const login = async () => {
    if (!account) {
      setError('Wallet not connected');
      return false;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Get nonce from server
      const nonceResponse = await axios.get(`/api/auth/nonce?wallet=${account}`);
      const { nonce } = nonceResponse.data;

      // Sign message with wallet
      const message = `Sign this message to authenticate: ${nonce}`;
      const signature = await signMessage(message);

      // Verify signature with server
      const verifyResponse = await axios.post('/api/auth/verify', {
        wallet: account,
        signature,
        nonce
      });

      const { token, user: userData } = verifyResponse.data;

      // Store token and user data
      localStorage.setItem('token', token);
      setUser(userData);
      setIsAuthenticated(true);

      return true;
    } catch (error) {
      console.error('Login error:', error);
      setError(error.response?.data?.error || 'Login failed');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setIsAuthenticated(false);
  };

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    fetchProfile
  };
};