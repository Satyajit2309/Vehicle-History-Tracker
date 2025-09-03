import { useState, useEffect } from 'react';
import { useWeb3 } from '../context/Web3Provider';
import { getContracts } from './useContracts';
import axios from 'axios';

export const useGarage = () => {
  const [garage, setGarage] = useState(null);
  const [isGarage, setIsGarage] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const { account, provider, signer } = useWeb3();

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const checkGarageStatus = async () => {
    if (!account || !signer) return false;

    try {
      const contracts = getContracts(signer);
      
      // Try multiple approaches to check garage status
      try {
        // First try the standard isGarage call
        return await contracts.garageRegistry.isGarage(account);
      } catch (error) {
        console.warn('Standard isGarage call failed, trying fallback:', error.message);
        
        // Fallback: Check if address has GARAGE_ROLE and is active in garage mapping
        const GARAGE_ROLE = await contracts.garageRegistry.GARAGE_ROLE();
        const hasRole = await contracts.garageRegistry.hasRole(GARAGE_ROLE, account);
        
        // Check garage info
        const garageInfo = await contracts.garageRegistry.garages(account);
        return hasRole && garageInfo.active;
      }
    } catch (error) {
      console.error('All garage status checks failed:', error);
      return false;
    }
  };

  const fetchGarageStatus = async () => {
    if (!account) return;

    setIsLoading(true);
    setError(null);

    try {
      // Check on-chain status
      if (signer) {
        try {
          const garageStatus = await checkGarageStatus();
          setIsGarage(garageStatus);
        } catch (chainError) {
          console.error('Blockchain garage check failed:', chainError);
          setIsGarage(false);
        }
      }

      // Fetch application status from backend
      try {
        const response = await axios.get('/api/garages/me', {
          headers: getAuthHeaders()
        });
        setGarage(response.data);
        
        // If backend says approved but blockchain doesn't, update both
        if (response.data.garageDb?.status === 'APPROVED' && !isGarage) {
          setIsGarage(true);
        }
      } catch (err) {
        if (err.response?.status !== 404) {
          setError(err.response?.data?.error || 'Failed to fetch garage status');
        }
      }
    } catch (err) {
      console.error('Error in fetchGarageStatus:', err);
      setError('Failed to fetch garage status');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (account) {
      fetchGarageStatus();
    }
  }, [account, signer]);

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