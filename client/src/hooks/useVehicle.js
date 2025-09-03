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
      // Use absolute URL as temporary workaround
      const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';
      const response = await axios.get(`${API_BASE}/api/vehicles/${tokenId}`);
      
      setVehicle(response.data);
      setRecords(response.data.records || []);
    } catch (err) {
      console.error('Error fetching vehicle:', err);
      setError(err.response?.data?.error || 'Failed to fetch vehicle data');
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