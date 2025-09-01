import { useState, useEffect } from 'react';
import { useWeb3 } from '../context/Web3Provider';
import { useContracts } from './useContracts';
import axios from 'axios';

export const useGarage = () => {
  const [garage, setGarage] = useState(null);
  const [isGarage, setIsGarage] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const { account } = useWeb3();
  const contracts = useContracts();

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const fetchGarageStatus = async () => {
    if (!account) return;

    setIsLoading(true);
    setError(null);

    try {
      // Check on-chain status
      if (contracts) {
        const garageStatus = await contracts.garageRegistry.isGarage(account);
        setIsGarage(garageStatus);
      }

      // Fetch application status from backend
      const response = await axios.get('/api/garages/me', {
        headers: getAuthHeaders()
      });
      setGarage(response.data);
    } catch (err) {
      if (err.response?.status !== 404) {
        setError(err.response?.data?.error || 'Failed to fetch garage status');
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (account) {
      fetchGarageStatus();
    }
  }, [account, contracts]);

  const refetch = () => {
    fetchGarageStatus();
  };

  return {
    garage,
    isGarage,
    isLoading,
    error,
    refetch
  };
};