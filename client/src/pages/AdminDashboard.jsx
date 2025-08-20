import React, { useState, useEffect } from 'react';
import { useWeb3 } from '../context/Web3Provider';
import AdminGarageTable from '../components/AdminGarageTable';
import axios from 'axios';

const AdminDashboard = () => {
  const { account } = useWeb3();
  const [pendingGarages, setPendingGarages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [mintForm, setMintForm] = useState({
    to: '',
    normalizedVIN: '',
    generateQR: false
  });

  useEffect(() => {
    fetchPendingGarages();
  }, []);

  const fetchPendingGarages = async () => {
    try {
      const response = await axios.get('/api/garages/pending', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      setPendingGarages(response.data);
    } catch (error) {
      console.error('Error fetching pending garages:', error);
      alert('Failed to fetch pending garages: ' + (error.response?.data?.error || error.message));
    } finally {
      setIsLoading(false);
    }
  };

  const handleMintSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const response = await axios.post('/api/vehicles/mint', mintForm, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      alert('Vehicle minted successfully!');
      setMintForm({ to: '', normalizedVIN: '', generateQR: false });
      
      if (response.data.qrUrl) {
        alert(`QR Code generated: ${response.data.qrUrl}`);
      }
    } catch (error) {
      console.error('Error minting vehicle:', error);
      alert('Failed to mint vehicle: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setMintForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  if (!account) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
            <p>Please connect your wallet to access the admin dashboard.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-center mb-8">Admin Dashboard</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Garage Approvals */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Pending Garage Applications</h2>
            {isLoading ? (
              <p className="text-gray-500">Loading applications...</p>
            ) : (
              <AdminGarageTable 
                garages={pendingGarages} 
                onUpdate={fetchPendingGarages}
              />
            )}
          </div>

          {/* Mint Vehicle */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Mint New Vehicle</h2>
            <div className="bg-white rounded-lg shadow-md p-6">
              <form onSubmit={handleMintSubmit} className="space-y-4">
                <div>
                  <label className="form-label">Owner Address</label>
                  <input
                    type="text"
                    name="to"
                    value={mintForm.to}
                    onChange={handleInputChange}
                    className="form-input"
                    required
                    placeholder="0x..."
                  />
                </div>

                <div>
                  <label className="form-label">VIN Number</label>
                  <input
                    type="text"
                    name="normalizedVIN"
                    value={mintForm.normalizedVIN}
                    onChange={handleInputChange}
                    className="form-input"
                    required
                    placeholder="17-character VIN"
                    maxLength={17}
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Enter the 17-character Vehicle Identification Number
                  </p>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="generateQR"
                    checked={mintForm.generateQR}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 block text-sm text-gray-900">
                    Generate QR Code
                  </label>
                </div>

                <button type="submit" className="btn-primary w-full">
                  Mint Vehicle
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="mt-12">
          <h2 className="text-xl font-semibold mb-4">System Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <h3 className="text-2xl font-bold text-blue-600 mb-2">{pendingGarages.length}</h3>
              <p className="text-gray-600">Pending Garage Applications</p>
            </div>
            
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <h3 className="text-2xl font-bold text-green-600 mb-2">-</h3>
              <p className="text-gray-600">Total Vehicles</p>
            </div>
            
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <h3 className="text-2xl font-bold text-purple-600 mb-2">-</h3>
              <p className="text-gray-600">Total Service Records</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;