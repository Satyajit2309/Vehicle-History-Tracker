import React from 'react';
import { useParams } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Provider';
import { useVehicle } from '../hooks/useVehicle';
import VehicleHistoryCard from '../components/VehicleHistoryCard';
import OwnershipTransferForm from '../components/OwnershipTransferForm';
import QRDisplay from '../components/QRDisplay';

const VehicleDetail = () => {
  const { tokenId } = useParams();
  const { account } = useWeb3();
  const { vehicle, records, isLoading, error, refetch } = useVehicle(tokenId);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-gray-500">Loading vehicle details...</p>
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

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Vehicle Header */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
              <div className="flex justify-between items-start mb-4">
                <h1 className="text-2xl font-bold text-gray-900">Vehicle Details</h1>
                {isOwner && <QRDisplay tokenId={tokenId} />}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h2 className="text-lg font-semibold mb-2">Vehicle Information</h2>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p><span className="font-medium">Token ID:</span> {vehicle.tokenId}</p>
                    <p><span className="font-medium">Owner:</span> {vehicle.owner}</p>
                    <p><span className="font-medium">Total Records:</span> {vehicle.recordCount}</p>
                    {vehicle.lastServiceAt && (
                      <p><span className="font-medium">Last Service:</span> {new Date(vehicle.lastServiceAt).toLocaleDateString()}</p>
                    )}
                  </div>
                </div>
                
                <div>
                  <h2 className="text-lg font-semibold mb-2">Ownership</h2>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p>Current owner: {vehicle.owner}</p>
                    <p className={isOwner ? 'text-green-600 font-medium' : 'text-gray-600'}>
                      {isOwner ? 'You are the owner of this vehicle' : 'You are not the owner of this vehicle'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {isOwner && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold mb-4">Owner Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="font-semibold text-blue-800 mb-2">QR Code</h3>
                    <QRDisplay tokenId={tokenId} />
                    <p className="text-sm text-blue-600 mt-2">
                      Share this QR code to allow others to view the vehicle history.
                    </p>
                  </div>
                  
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h3 className="font-semibold text-green-800 mb-2">Transfer Ownership</h3>
                    <p className="text-sm text-green-600 mb-3">
                      Transfer this vehicle to another owner.
                    </p>
                    <Link 
                      to={`/transfer/${tokenId}`}
                      className="btn-primary inline-block"
                    >
                      Transfer Vehicle
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* Ownership Transfer */}
            {isOwner && (
              <div className="mb-8">
                <OwnershipTransferForm 
                  tokenId={tokenId} 
                  currentOwner={vehicle.owner}
                  onSuccess={refetch}
                />
              </div>
            )}

            
            

            {/* Service Records */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Service Records ({records.length})</h2>
              
              {records.length === 0 ? (
                <div className="bg-white rounded-lg shadow-md p-6 text-center">
                  <p className="text-gray-500">No service records found for this vehicle.</p>
                </div>
              ) : (
                records.map((record, index) => (
                  <VehicleHistoryCard key={index} record={record} />
                ))
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {isOwner && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-800 mb-2">Owner Actions</h3>
                <p className="text-sm text-blue-600">
                  As the owner, you can transfer ownership of this vehicle to another address.
                </p>
              </div>
            )}

            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="font-semibold mb-4">Vehicle QR Code</h3>
              <QRDisplay tokenId={tokenId} size={150} />
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="font-semibold mb-4">About This Vehicle</h3>
              <p className="text-sm text-gray-600">
                This vehicle's history is stored on the blockchain, ensuring all records are
                tamper-proof and verifiable. Each service record is added by verified garages
                and cannot be modified or deleted.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VehicleDetail;