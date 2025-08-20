import React from 'react';
import { useParams } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Provider';
import { useVehicle } from '../hooks/useVehicle';
import OwnershipTransferForm from '../components/OwnershipTransferForm';

const TransferOwnership = () => {
  const { tokenId } = useParams();
  const { account } = useWeb3();
  const { vehicle, isLoading, error } = useVehicle(tokenId);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-gray-500">Loading vehicle information...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            <p>Error: {error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
            <p>Vehicle not found</p>
          </div>
        </div>
      </div>
    );
  }

  const isOwner = account && account.toLowerCase() === vehicle.owner.toLowerCase();

  if (!isOwner) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            <p>You are not the owner of this vehicle. Only the owner can transfer ownership.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-center mb-8">Transfer Vehicle Ownership</h1>
        
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Vehicle Information</h2>
          <div className="space-y-2 text-sm text-gray-600">
            <p><span className="font-medium">Token ID:</span> {vehicle.tokenId}</p>
            <p><span className="font-medium">Current Owner:</span> {vehicle.owner}</p>
            <p><span className="font-medium">Service Records:</span> {vehicle.recordCount}</p>
          </div>
        </div>

        <OwnershipTransferForm 
          tokenId={tokenId} 
          currentOwner={vehicle.owner}
        />

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-8">
          <h3 className="font-semibold text-blue-800 mb-2">Important Notice</h3>
          <p className="text-sm text-blue-600">
            Ownership transfer is irreversible and will be recorded on the blockchain.
            Make sure you trust the recipient address before proceeding.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TransferOwnership;