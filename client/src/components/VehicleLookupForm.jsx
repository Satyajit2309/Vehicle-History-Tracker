import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const VehicleLookupForm = () => {
  const [tokenId, setTokenId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    if (!tokenId) {
      setError('Please enter a token ID');
      setIsLoading(false);
      return;
    }

    // Basic validation for token ID format (0x + 64 hex chars)
    if (!/^0x[a-fA-F0-9]{64}$/.test(tokenId)) {
      setError('Invalid token ID format. Should be 0x followed by 64 hexadecimal characters.');
      setIsLoading(false);
      return;
    }

    navigate(`/scan/${tokenId}`);
  };

  return (
    <div className="vehicle-card">
      <h2 className="text-xl font-semibold mb-4">Lookup Vehicle History</h2>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">Vehicle Token ID</label>
          <input
            type="text"
            value={tokenId}
            onChange={(e) => setTokenId(e.target.value)}
            className="form-input"
            placeholder="0x..."
            required
          />
          <p className="text-sm text-gray-500 mt-1">
            Enter the vehicle's token ID (64-character hexadecimal starting with 0x)
          </p>
        </div>
        
        <button
          type="submit"
          disabled={isLoading}
          className="btn-primary w-full disabled:opacity-50"
        >
          {isLoading ? 'Looking up...' : 'Lookup Vehicle'}
        </button>
      </form>
    </div>
  );
};

export default VehicleLookupForm;