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
          <form className="space-y-4">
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
            <button type="submit" className="btn-primary w-full">Mint Vehicle</button>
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
