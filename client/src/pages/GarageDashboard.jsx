import React, { useState, useEffect } from 'react';
import { useWeb3 } from '../context/Web3Provider';
import { useAuth } from '../hooks/useAuth';
import { useGarage } from '../hooks/useGarage';
import ServiceRecordForm from '../components/ServiceRecordForm';
import ProtectedRoute from '../components/ProtectedRoute';
import axios from 'axios';

const GarageDashboardContent = () => {
  const { account } = useWeb3();
  const { user } = useAuth();
  const { garage, isGarage, isLoading, error, refetch } = useGarage();
  const [activeTab, setActiveTab] = useState('status');
  const [applicationData, setApplicationData] = useState({
    name: '',
    contactEmail: '',
    metadataURI: ''
  });

  useEffect(() => {
    if (garage) {
      setApplicationData({
        name: garage.garageDb?.name || '',
        contactEmail: garage.garageDb?.contactEmail || '',
        metadataURI: garage.garageDb?.metadataURI || ''
      });
    }
  }, [garage]);

  const handleApplicationSubmit = async (e) => {
    e.preventDefault();
    
    try {
      await axios.post('/api/garages/apply', applicationData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      alert('Application submitted successfully!');
      refetch();
    } catch (error) {
      console.error('Error submitting application:', error);
      alert('Failed to submit application: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleInputChange = (e) => {
    setApplicationData({
      ...applicationData,
      [e.target.name]: e.target.value
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-gray-500">Loading garage information...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-center mb-8">Garage Dashboard</h1>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 mb-8">
          <button
            onClick={() => setActiveTab('status')}
            className={`py-2 px-4 font-medium ${
              activeTab === 'status'
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Status
          </button>
          <button
            onClick={() => setActiveTab('application')}
            className={`py-2 px-4 font-medium ${
              activeTab === 'application'
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Application
          </button>
          <button
            onClick={() => setActiveTab('records')}
            className={`py-2 px-4 font-medium ${
              activeTab === 'records'
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Add Record
          </button>
        </div>

        {/* Status Tab */}
        {activeTab === 'status' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Garage Status</h2>
            
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                {error}
              </div>
            )}

            {garage ? (
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium text-gray-700">Application Status</h3>
                  <p className={`text-lg ${
                    garage.garageDb.status === 'APPROVED' ? 'text-green-600' :
                    garage.garageDb.status === 'PENDING' ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {garage.garageDb.status}
                  </p>
                </div>

                <div>
                  <h3 className="font-medium text-gray-700">On-Chain Verification</h3>
                  <p className={garage.onChain.isGarage ? 'text-green-600' : 'text-red-600'}>
                    {garage.onChain.isGarage ? 'Verified Garage' : 'Not Verified'}
                  </p>
                </div>
                
                {garage.garageDb.status === 'APPROVED' && !garage.onChain.isGarage && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <h4 className="font-semibold text-yellow-800 mb-2">Attention Needed</h4>
                    <p className="text-sm text-yellow-600">
                      Your garage is approved in our system but not yet on the blockchain.
                      This might take a few minutes to sync, or please contact support if it persists.
                    </p>
                  </div>
                )}

                {garage.garageDb.status === 'APPROVED' && garage.onChain.isGarage && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h4 className="font-semibold text-green-800 mb-2">You're all set!</h4>
                    <p className="text-sm text-green-600">
                      Your garage is fully verified and you can now add service records to vehicles.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">You haven't applied for garage verification yet.</p>
                <button
                  onClick={() => setActiveTab('application')}
                  className="btn-primary"
                >
                  Apply Now
                </button>
              </div>
            )}
          </div>
        )}

        {/* Application Tab */}
        {activeTab === 'application' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Garage Application</h2>
            
            {garage?.garageDb ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-yellow-700">
                  You have already submitted an application. Current status: <strong>{garage.garageDb.status}</strong>
                </p>
              </div>
            ) : (
              <form onSubmit={handleApplicationSubmit} className="space-y-4">
                <div>
                  <label className="form-label">Garage Name</label>
                  <input
                    type="text"
                    name="name"
                    value={applicationData.name}
                    onChange={handleInputChange}
                    className="form-input"
                    required
                  />
                </div>

                <div>
                  <label className="form-label">Contact Email</label>
                  <input
                    type="email"
                    name="contactEmail"
                    value={applicationData.contactEmail}
                    onChange={handleInputChange}
                    className="form-input"
                    required
                  />
                </div>

                <div>
                  <label className="form-label">Document URL (Optional)</label>
                  <input
                    type="url"
                    name="metadataURI"
                    value={applicationData.metadataURI}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="https://... or ipfs://..."
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Link to your business license, insurance documents, or other verification materials.
                  </p>
                </div>

                <button type="submit" className="btn-primary w-full">
                  Submit Application
                </button>
              </form>
            )}
          </div>
        )}

        {/* Add Record Tab */}
        {activeTab === 'records' && (
          <div>
            {isGarage ? (
              <ServiceRecordForm 
                onSuccess={() => alert('Service record added successfully!')}
              />
            ) : (
              <div className="bg-white rounded-lg shadow-md p-6 text-center">
                <p className="text-gray-500 mb-4">
                  You need to be a verified garage to add service records.
                </p>
                {!garage && (
                  <button
                    onClick={() => setActiveTab('application')}
                    className="btn-primary"
                  >
                    Apply for Verification
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const GarageDashboard = () => {
  return (
    <ProtectedRoute requiredRole="GARAGE">
      <GarageDashboardContent />
    </ProtectedRoute>
  );
};

export default GarageDashboard;