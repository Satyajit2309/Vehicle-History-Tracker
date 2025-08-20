import React from 'react';

const VehicleHistoryCard = ({ record }) => {
  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const shortenAddress = (address) => {
    return `${address.slice(0, 8)}...${address.slice(-6)}`;
  };

  return (
    <div className="service-record bg-white rounded-lg shadow-md p-4 mb-4">
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-lg font-semibold text-blue-600">{record.workType}</h3>
        <span className="text-sm text-gray-500">{formatDate(record.timestamp)}</span>
      </div>
      
      <div className="mb-3">
        <p className="text-gray-700">{record.summary}</p>
      </div>
      
      <div className="flex justify-between items-center text-sm text-gray-500">
        <div>
          <span className="font-medium">Odometer:</span> {record.odometer} miles
        </div>
        
        <div>
          <span className="font-medium">Garage:</span> {shortenAddress(record.garage)}
        </div>
        
        {record.ipfsCID && (
          <a 
            href={`https://ipfs.io/ipfs/${record.ipfsCID}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            View Documents
          </a>
        )}
      </div>
    </div>
  );
};

export default VehicleHistoryCard;