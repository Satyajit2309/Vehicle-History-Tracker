import React, { useState } from 'react';
import { useContracts } from '../hooks/useContracts';

const OwnershipTransferForm = ({ tokenId, currentOwner }) => {
  const [recipient, setRecipient] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const contracts = useContracts();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      if (!contracts?.vehicleToken) {
        throw new Error('Contracts not initialized');
      }

      if (!recipient) {
        throw new Error('Please enter recipient address');
      }

      // Basic address validation
      if (!/^0x[a-fA-F0-9]{40}$/.test(recipient)) {
        throw new Error('Invalid Ethereum address');
      }

      const tx = await contracts.vehicleToken.transferFrom(
        currentOwner,
        recipient,
        tokenId
      );

      await tx.wait();
      
      setRecipient('');
      setSuccess('Ownership transferred successfully!');
      
    } catch (err) {
      setError(err.message || 'Failed to transfer ownership');
      console.error('Error transferring ownership:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="vehicle-card">
      <h2 className="text-xl font-semibold mb-4">Transfer Ownership</h2>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {success}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">Current Owner</label>
          <input
            type="text"
            value={currentOwner}
            className="form-input bg-gray-100"
            readOnly
          />
        </div>
        
        <div>
          <label className="form-label">Recipient Address</label>
          <input
            type="text"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className="form-input"
            placeholder="0x..."
            required
          />
        </div>
        
        <button
          type="submit"
          disabled={isLoading}
          className="btn-primary w-full disabled:opacity-50"
        >
          {isLoading ? 'Transferring...' : 'Transfer Ownership'}
        </button>
      </form>
    </div>
  );
};

export default OwnershipTransferForm;