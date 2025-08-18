import React, { useState } from 'react';
import { ethers } from 'ethers';

const HomePage = () => {
  const [vin, setVin] = useState('');
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Function to fetch vehicle history from the backend API
  const fetchHistory = async () => {
    setLoading(true);
    setError('');
    setHistory(null);

    if (!vin) {
      setError('Please enter a VIN.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/history/${vin}`);
      const data = await response.json();

      if (response.ok) {
        // Deconstruct the array returned from the smart contract
        const [owner, make, model, year, mileage, serviceHistory] = data;
        setHistory({ owner, make, model, year, mileage, serviceHistory });
      } else {
        setError(data.message);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch data. Make sure the server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-white rounded-lg shadow-lg max-w-2xl mx-auto my-12">
      <h2 className="text-3xl font-bold mb-6 text-center text-gray-800">
        Vehicle History Lookup
      </h2>
      <div className="w-full flex flex-col items-center mb-6">
        <input
          type="text"
          placeholder="Enter VIN"
          value={vin}
          onChange={(e) => setVin(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
        />
        <button
          onClick={fetchHistory}
          disabled={loading}
          className="w-full bg-blue-600 text-white font-semibold py-3 px-6 rounded-md shadow-md hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50"
        >
          {loading ? 'Searching...' : 'Search History'}
        </button>
      </div>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {history && (
        <div className="w-full mt-4 p-6 bg-gray-50 rounded-lg shadow-inner">
          <h3 className="text-2xl font-semibold text-gray-700 mb-4">
            Vehicle Details
          </h3>
          <p className="mb-2"><strong>Owner:</strong> <span className="break-all">{history.owner}</span></p>
          <p className="mb-2"><strong>Make:</strong> {history.make}</p>
          <p className="mb-2"><strong>Model:</strong> {history.model}</p>
          <p className="mb-2"><strong>Year:</strong> {Number(history.year)}</p>
          <p className="mb-2"><strong>Mileage:</strong> {Number(history.mileage)}</p>

          <h4 className="text-xl font-semibold text-gray-600 mt-6 mb-3">
            Service History
          </h4>
          {history.serviceHistory.length > 0 ? (
            <ul className="space-y-4">
              {history.serviceHistory.map((record, index) => (
                <li key={index} className="bg-white p-4 rounded-lg shadow-sm">
                  <p className="font-medium text-gray-900">{record[0]}</p>
                  <p className="text-sm text-gray-500">
                    Date: {new Date(Number(record[1]) * 1000).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-gray-500 break-all">
                    Garage: {record[2]}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500">No service records found.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default HomePage;