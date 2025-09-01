import React from 'react';
import axios from 'axios';

const AdminGarageTable = ({ garages, onUpdate }) => {
  const handleApprove = async (garage) => {
    try {
      // Make sure we're passing the garage's wallet address, not any private key
      console.log('Approving garage with wallet:', garage.wallet);
      
      const response = await axios.post(`/api/garages/${garage.wallet}/approve`, {}, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      alert(`Garage ${garage.name} approved successfully! Transaction: ${response.data.transactionHash}`);
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error approving garage:', error);
      const errorMsg = error.response?.data?.error || error.response?.data?.details || error.message;
      alert(`Failed to approve garage: ${errorMsg}`);
    }
  };

  const handleReject = async (wallet) => {
    try {
      await axios.post(`/api/garages/${encodeURIComponent(wallet)}/reject`, {}, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      alert('Garage application rejected!');
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error rejecting garage:', error);
      alert('Failed to reject garage: ' + (error.response?.data?.error || error.message));
    }
  };

  const shortenAddress = (address) => {
    return `${address.slice(0, 8)}...${address.slice(-6)}`;
  };

  if (garages.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <p className="text-gray-500 text-center">No pending garage applications</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Garage
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Contact
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Wallet Address
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {garages.map((garage) => (
            <tr key={garage.wallet}>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">{garage.name}</div>
                {garage.metadataURI && (
                  <div className="text-sm text-gray-500">
                    <a 
                      href={garage.metadataURI} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      View Documents
                    </a>
                  </div>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900">{garage.contactEmail}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900 font-mono">{shortenAddress(garage.wallet)}</div>
                <div className="text-xs text-gray-500">Full: {garage.wallet}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button
                  onClick={() => handleApprove(garage)}
                  className="text-green-600 hover:text-green-900 mr-4"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleReject(garage.wallet)}
                  className="text-red-600 hover:text-red-900"
                >
                  Reject
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminGarageTable;