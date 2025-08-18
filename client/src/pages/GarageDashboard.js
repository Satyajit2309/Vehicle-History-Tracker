import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';

const GarageDashboard = () => {
  const [garageAddress, setGarageAddress] = useState('');
  const [vin, setVin] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  // Function to connect to MetaMask and get the user's address
  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        await window.ethereum.request({ method: 'eth_requestAccounts' });
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        setGarageAddress(await signer.getAddress());
      } catch (error) {
        console.error("User denied account access or another error occurred.");
        setStatus("Please connect your wallet to submit a record.");
      }
    } else {
      setStatus("MetaMask is not installed. Please install it to use this feature.");
    }
  };

  // Function to submit a new service record to the backend API
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus('');

    if (!garageAddress) {
      setStatus("Please connect your wallet first.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/service', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ vin, description, garageAddress }),
      });

      const data = await response.json();
      if (response.ok) {
        setStatus(`Success! Transaction hash: ${data.transactionHash}`);
        setVin('');
        setDescription('');
      } else {
        setStatus(`Error: ${data.message}`);
      }
    } catch (error) {
      console.error("Failed to submit record:", error);
      setStatus("Failed to submit record. Make sure the server is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (window.ethereum) {
      connectWallet();
    }
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-white rounded-lg shadow-lg max-w-2xl mx-auto my-12">
      <h2 className="text-3xl font-bold mb-6 text-center text-gray-800">
        Garage Dashboard
      </h2>
      <div className="w-full text-center mb-6">
        {garageAddress ? (
          <p className="text-sm text-gray-600 break-all">
            Wallet connected: <span className="font-mono text-blue-600">{garageAddress}</span>
          </p>
        ) : (
          <button
            onClick={connectWallet}
            className="bg-blue-600 text-white font-semibold py-2 px-4 rounded-md shadow-md hover:bg-blue-700 transition-colors duration-200"
          >
            Connect Wallet
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="w-full flex flex-col items-center space-y-4">
        <input
          type="text"
          placeholder="Vehicle VIN"
          value={vin}
          onChange={(e) => setVin(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
        <textarea
          placeholder="Service Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          rows="4"
          required
        />
        <button
          type="submit"
          disabled={loading || !garageAddress}
          className="w-full bg-green-600 text-white font-semibold py-3 px-6 rounded-md shadow-md hover:bg-green-700 transition-colors duration-200 disabled:opacity-50"
        >
          {loading ? 'Submitting...' : 'Submit Service Record'}
        </button>
      </form>

      {status && <p className="mt-4 text-center text-sm font-medium">{status}</p>}
    </div>
  );
};

export default GarageDashboard;