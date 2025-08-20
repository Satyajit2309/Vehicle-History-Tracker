import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import VehicleLookupForm from '../components/VehicleLookupForm';
import axios from 'axios';

const HomePage = () => {
  const [latestVehicles, setLatestVehicles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLatestVehicles = async () => {
      try {
        const response = await axios.get('/api/vehicles?limit=5');
        setLatestVehicles(response.data);
      } catch (error) {
        console.error('Error fetching latest vehicles:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLatestVehicles();
  }, []);

  const shortenAddress = (address) => {
    return `${address.slice(0, 8)}...${address.slice(-6)}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-blue-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Blockchain-Powered Vehicle History
          </h1>
          <p className="text-xl mb-8 max-w-3xl mx-auto">
            Transparent, tamper-proof service records and ownership history on the blockchain.
            Never buy a used car with hidden problems again.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/scan" className="btn-primary bg-white text-blue-600 hover:bg-gray-100">
              Scan Vehicle QR
            </Link>
            <Link to="/garage" className="btn-secondary border border-white">
              Garage Registration
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose Our Platform?</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Tamper-Proof Records</h3>
              <p className="text-gray-600">
                All service records are stored on the blockchain, making them immutable and verifiable.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Instant Verification</h3>
              <p className="text-gray-600">
                Quickly verify vehicle history with a simple QR code scan. No more hidden issues.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Trusted Network</h3>
              <p className="text-gray-600">
                Only verified garages can add records, ensuring data quality and reliability.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Vehicle Lookup Section */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-8">Lookup Vehicle History</h2>
          <VehicleLookupForm />
        </div>
      </section>

      {/* Latest Vehicles Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-8">Recently Updated Vehicles</h2>
          
          {isLoading ? (
            <div className="text-center">
              <p className="text-gray-500">Loading recent vehicles...</p>
            </div>
          ) : latestVehicles.length === 0 ? (
            <div className="text-center">
              <p className="text-gray-500">No vehicles found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {latestVehicles.map((vehicle) => (
                <div key={vehicle.tokenId} className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold mb-2">Vehicle {shortenAddress(vehicle.tokenId)}</h3>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p>Owner: {shortenAddress(vehicle.owner)}</p>
                    <p>Service Records: {vehicle.recordCount}</p>
                    {vehicle.lastServiceAt && (
                      <p>Last Service: {new Date(vehicle.lastServiceAt).toLocaleDateString()}</p>
                    )}
                  </div>
                  <Link 
                    to={`/scan/${vehicle.tokenId}`}
                    className="inline-block mt-4 text-blue-600 hover:underline"
                  >
                    View History →
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;