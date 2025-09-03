import React, { useState, useEffect } from 'react';
import { useWeb3 } from '../context/Web3Provider';
import { useAuth } from '../hooks/useAuth';
import AdminGarageTable from '../components/AdminGarageTable';
import ProtectedRoute from '../components/ProtectedRoute';
import axios from 'axios';

const AdminDashboardContent = () => {
  const { account } = useWeb3();
  const { user } = useAuth();
  const [pendingGarages, setPendingGarages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMinting, setIsMinting] = useState(false);
  const [mintError, setMintError] = useState('');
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
    
    setIsMinting(true);
    setMintError('');
    
    try {
      // Validate inputs
      if (!mintForm.to || !mintForm.normalizedVIN) {
        throw new Error('Please fill in all required fields');
      }
      
      if (mintForm.normalizedVIN.length !== 17) {
        throw new Error('VIN must be exactly 17 characters');
      }

      const response = await axios.post('/api/vehicles/mint', mintForm, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      alert(`Vehicle minted successfully! Transaction: ${response.data.transactionHash}`);
      setMintForm({ to: '', normalizedVIN: '', generateQR: false });
      
      if (response.data.qrUrl) {
        alert(`QR Code generated: ${response.data.qrUrl}`);
      }
    } catch (error) {
      console.error('Error minting vehicle:', error);
      const errorMsg = error.response?.data?.error || error.message;
      setMintError(`Failed to mint vehicle: ${errorMsg}`);
    } finally {
      setIsMinting(false);
    }
  };

  // Rest of the AdminDashboard UI will go here
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-center mb-8">Admin Dashboard</h1>
        
        {/* Pending Garage Applications */}
        <div className="mb-12">
          <h2 className="text-xl font-semibold mb-4">Pending Garage Applications</h2>
          {isLoading ? (
            <p className="text-gray-500">Loading applications...</p>
          ) : (
            <AdminGarageTable garages={pendingGarages} onUpdate={fetchPendingGarages} />
          )}
        </div>

        {/* Mint Vehicle Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Mint New Vehicle</h2>
          {mintError && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {mintError}
            </div>
          )}
          <form onSubmit={handleMintSubmit} className="space-y-4">
            <div>
              <label className="form-label">Owner Address</label>
              <input
                type="text"
                name="to"
                value={mintForm.to}
                onChange={(e) => setMintForm({ ...mintForm, to: e.target.value })}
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
                onChange={(e) => setMintForm({ ...mintForm, normalizedVIN: e.target.value })}
                className="form-input"
                required
                placeholder="17-character VIN"
                maxLength={17}
              />
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                name="generateQR"
                checked={mintForm.generateQR}
                onChange={(e) => setMintForm({ ...mintForm, generateQR: e.target.checked })}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label className="ml-2 block text-sm text-gray-900">Generate QR Code</label>
            </div>
            <button type="submit" className="btn-primary w-full" disabled={isMinting}>
              {isMinting ? 'Minting...' : 'Mint Vehicle'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  return (
    <ProtectedRoute requiredRole="ADMIN">
      <AdminDashboardContent />
    </ProtectedRoute>
  );
};

export default AdminDashboard;