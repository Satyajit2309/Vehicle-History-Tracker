import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useVehicle } from '../hooks/useVehicle';
import VehicleHistoryCard from '../components/VehicleHistoryCard';

const ScanPage = () => {
  const { tokenId } = useParams();
  const { vehicle, records, isLoading, error } = useVehicle(tokenId);
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-gray-500">Loading vehicle history...</p>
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

  // Pagination
  const totalPages = Math.ceil(records.length / recordsPerPage);
  const currentRecords = records.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );

  const shortenAddress = (address) => {
    return `${address.slice(0, 8)}...${address.slice(-6)}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Vehicle Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Vehicle History</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h2 className="text-lg font-semibold mb-2">Vehicle Information</h2>
              <div className="space-y-2 text-sm text-gray-600">
                <p><span className="font-medium">Token ID:</span> {shortenAddress(vehicle.tokenId)}</p>
                <p><span className="font-medium">Owner:</span> {shortenAddress(vehicle.owner)}</p>
                <p><span className="font-medium">Total Records:</span> {vehicle.recordCount}</p>
                {vehicle.lastServiceAt && (
                  <p><span className="font-medium">Last Service:</span> {new Date(vehicle.lastServiceAt).toLocaleDateString()}</p>
                )}
              </div>
            </div>
            
            <div>
              <h2 className="text-lg font-semibold mb-2">Service History Summary</h2>
              <div className="space-y-2 text-sm text-gray-600">
                <p>{vehicle.recordCount} service records found</p>
                <p>First record: {records.length > 0 ? new Date(records[records.length - 1].timestamp).toLocaleDateString() : 'N/A'}</p>
                <p>Most recent: {records.length > 0 ? new Date(records[0].timestamp).toLocaleDateString() : 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Service Records */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Service Records</h2>
          
          {currentRecords.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <p className="text-gray-500">No service records found for this vehicle.</p>
            </div>
          ) : (
            <>
              {currentRecords.map((record, index) => (
                <VehicleHistoryCard key={index} record={record} />
              ))}
              
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center mt-8">
                  <nav className="flex items-center space-x-2">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className="px-3 py-1 rounded border border-gray-300 disabled:opacity-50"
                    >
                      Previous
                    </button>
                    
                    <span className="text-sm text-gray-600">
                      Page {currentPage} of {totalPages}
                    </span>
                    
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="px-3 py-1 rounded border border-gray-300 disabled:opacity-50"
                    >
                      Next
                    </button>
                  </nav>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ScanPage;