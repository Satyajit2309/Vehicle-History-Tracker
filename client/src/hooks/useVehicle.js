import { useState, useEffect } from 'react';
import { useContracts } from './useContracts';
import axios from 'axios';

export const useVehicle = (tokenId) => {
  const [vehicle, setVehicle] = useState(null);
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const contracts = useContracts();

  const fetchVehicle = async () => {
    if (!tokenId) return;

    setIsLoading(true);
    setError(null);

    try {
      // Fetch from backend API which aggregates on-chain data
      const response = await axios.get(`/api/vehicles/${tokenId}`);
      setVehicle(response.data);
      setRecords(response.data.records || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch vehicle data');
      console.error('Error fetching vehicle:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicle();
  }, [tokenId]);

  const refetch = () => {
    fetchVehicle();
  };

  return {
    vehicle,
    records,
    isLoading,
    error,
    refetch
  };
};