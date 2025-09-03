import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Provider';
import { getContracts } from '../hooks/useContracts';

const ServiceRecordForm = ({ tokenId, onSuccess }) => {
  const [formData, setFormData] = useState({
    workType: '',
    summary: '',
    odometer: '',
    ipfsCID: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { signer } = useWeb3();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // const handleSubmit = async (e) => {
  //   e.preventDefault();
  //   setIsLoading(true);
  //   setError('');
  
  //   try {
  //     if (!signer) throw new Error('Wallet not connected');
  
  //     const contracts = getContracts(signer);
  //     if (!contracts?.serviceRegistry) {
  //       throw new Error('Service registry contract not available');
  //     }
  
  //     // ✅ Pass tuple struct as array (matches RecordInput in ABI)
  //     const tx = await contracts.serviceRegistry.addRecord(tokenId, [
  //       formData.workType,
  //       formData.summary,
  //       formData.ipfsCID,
  //       parseInt(formData.odometer)
  //     ]);
  
  //     await tx.wait();
  
  //     setFormData({ workType: '', summary: '', odometer: '', ipfsCID: '' });
  //     if (onSuccess) onSuccess();
  //     alert('Service record added successfully!');
  //   } catch (err) {
  //     setError(err.message || 'Failed to add service record');
  //     console.error('Error adding service record:', err);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
  
    try {
      if (!signer) throw new Error('Wallet not connected');
  
      const contracts = getContracts(signer);
      if (!contracts?.serviceRegistry) throw new Error('Service registry contract not available');
  
      console.log("ABI functions:", contracts.serviceRegistry.interface.fragments.map(f => f.name));
  
      // Double-check the function exists
      if (!contracts.serviceRegistry.addRecord) {
        throw new Error("addRecord not found in ABI. Check your ABI file.");
      }
  
      const tx = await contracts.serviceRegistry.addRecord(tokenId, {
        workType: formData.workType,
        summary: formData.summary,
        ipfsCID: formData.ipfsCID,
        odometer: parseInt(formData.odometer)
      });
  
      console.log("Transaction:", tx);
  
      await tx.wait();
  
      setFormData({ workType: '', summary: '', odometer: '', ipfsCID: '' });
      if (onSuccess) onSuccess();
      alert('Service record added successfully!');
    } catch (err) {
      setError(err.message || 'Failed to add service record');
      console.error('Error adding service record:', err);
    } finally {
      setIsLoading(false);
    }
  };
  

  return (
    <div className="vehicle-card">
      <h2 className="text-xl font-semibold mb-4">Add Service Record</h2>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">Work Type</label>
          <input
            type="text"
            name="workType"
            value={formData.workType}
            onChange={handleChange}
            className="form-input"
            required
          />
        </div>

        <div>
          <label className="form-label">Summary</label>
          <textarea
            name="summary"
            value={formData.summary}
            onChange={handleChange}
            className="form-input"
            rows="3"
            required
          />
        </div>

        <div>
          <label className="form-label">Odometer</label>
          <input
            type="number"
            name="odometer"
            value={formData.odometer}
            onChange={handleChange}
            className="form-input"
            required
          />
        </div>

        <div>
          <label className="form-label">IPFS CID (Optional)</label>
          <input
            type="text"
            name="ipfsCID"
            value={formData.ipfsCID}
            onChange={handleChange}
            className="form-input"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="btn-primary w-full disabled:opacity-50"
        >
          {isLoading ? 'Adding Record...' : 'Add Service Record'}
        </button>
      </form>
    </div>
  );
};

export default ServiceRecordForm;
