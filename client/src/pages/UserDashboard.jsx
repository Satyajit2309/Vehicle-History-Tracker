import React, { useState, useEffect } from 'react';
import { useWeb3 } from '../context/Web3Provider';
import { useAuth } from '../hooks/useAuth';
import QRDisplay from '../components/QRDisplay';
import VehicleCard from '../components/VehicleCard'; 
import axios from 'axios';

const UserDashboard = () => {
  const { account } = useWeb3();
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUserVehicles();
  }, [account]);

  const fetchUserVehicles = async () => {
    if (!account) return;
    
    setIsLoading(true);
    setError(null);

    try {
      // This endpoint needs to be created on the server
      const response = await axios.get(`/api/vehicles/owner/${account}`);
      setVehicles(response.data);
    } catch (error) {
      console.error('Error fetching user vehicles:', error);
      setError(error.response?.data?.error || 'Failed to fetch vehicles');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-gray-500">Loading your vehicles...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-center mb-8">My Vehicles</h1>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-8">
            {error}
          </div>
        )}

        {vehicles.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <h2 className="text-xl font-semibold mb-4">No Vehicles Found</h2>
            <p className="text-gray-600 mb-6">
              You don't own any vehicles yet. Vehicles will appear here once they're minted to your address.
            </p>
          </div>
        ) : (
        //   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        //     {vehicles.map((vehicle) => (
        //       <div key={vehicle.tokenId} className="bg-white rounded-lg shadow-md p-6">
        //         <h3 className="text-lg font-semibold mb-4">Vehicle {vehicle.tokenId.slice(0, 10)}...{vehicle.tokenId.slice(-8)}</h3>
                
        //         <div className="space-y-3 mb-4">
        //           <p className="text-sm text-gray-600">
        //             <span className="font-medium">Token ID:</span> {vehicle.tokenId}
        //           </p>
        //           <p className="text-sm text-gray-600">
        //             <span className="font-medium">Service Records:</span> {vehicle.recordCount}
        //           </p>
        //           <p className="text-sm text-gray-600">
        //             <span className="font-medium">Last Service:</span> {vehicle.lastServiceAt ? new Date(vehicle.lastServiceAt).toLocaleDateString() : 'Never'}
        //           </p>
        //         </div>

        //         <div className="flex justify-between items-center">
        //           <QRDisplay tokenId={vehicle.tokenId} size={120} />
                  
        //           <a
        //             href={`/scan/${vehicle.tokenId}`}
        //             className="btn-primary"
        //             target="_blank"
        //             rel="noopener noreferrer"
        //           >
        //             View Details
        //           </a>
        //         </div>
        //       </div>
        //     ))}
        //   </div>
        // Replace the vehicle mapping section with:
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vehicles.map((vehicle) => (
            <VehicleCard key={vehicle.tokenId} vehicle={vehicle} />
        ))}
        </div>

        )}
      </div>
    </div>
  );
};

export default UserDashboard;