import React from 'react';
import QRDisplay from './QRDisplay';

const VehicleCard = ({ vehicle }) => {
  const shortenTokenId = (tokenId) => {
    return `${tokenId.slice(0, 10)}...${tokenId.slice(-8)}`;
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <h3 className="text-lg font-semibold mb-4">
        Vehicle {shortenTokenId(vehicle.tokenId)}
      </h3>
      
      <div className="space-y-3 mb-4">
        <p className="text-sm text-gray-600">
          <span className="font-medium">Token ID:</span> {shortenTokenId(vehicle.tokenId)}
        </p>
        <p className="text-sm text-gray-600">
          <span className="font-medium">Service Records:</span> {vehicle.recordCount}
        </p>
        {vehicle.lastServiceAt && (
          <p className="text-sm text-gray-600">
            <span className="font-medium">Last Service:</span> {new Date(vehicle.lastServiceAt).toLocaleDateString()}
          </p>
        )}
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <QRDisplay tokenId={vehicle.tokenId} size={100} />
        
        <div className="flex flex-col gap-2">
          <a
            href={`/scan/${vehicle.tokenId}`}
            className="btn-primary text-center"
            target="_blank"
            rel="noopener noreferrer"
          >
            View History
          </a>
          
          <a
            href={`/vehicle/${vehicle.tokenId}`}
            className="btn-secondary text-center"
          >
            Manage Vehicle
          </a>
        </div>
      </div>
    </div>
  );
};

export default VehicleCard;