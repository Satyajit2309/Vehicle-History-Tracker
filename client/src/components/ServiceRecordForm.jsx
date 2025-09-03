// client/src/components/ServiceRecordForm.jsx
import React, { useState } from 'react';
import { ethers } from 'ethers';
import { useWeb3 } from '../context/Web3Provider';
import { getContracts } from '../hooks/useContracts';

const ServiceRecordForm = ({ vin: propVIN, onSuccess }) => {
  const [formData, setFormData] = useState({
    vin: propVIN || '',   // user enters VIN string (17 chars)
    workType: '',
    summary: '',
    odometer: '',
    ipfsCID: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { signer } = useWeb3();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      if (!signer) throw new Error('Wallet not connected');

      const vin = formData.vin?.trim();
      if (!vin || vin.length !== 17) {
        throw new Error('VIN must be exactly 17 characters');
      }

      const odometer = parseInt(formData.odometer, 10);
      if (Number.isNaN(odometer) || odometer < 0) {
        throw new Error('Enter a valid odometer value');
      }

      // Encode VIN → bytes17
      let vinBytes = ethers.hexlify(ethers.toUtf8Bytes(vin));
      vinBytes = ethers.zeroPadValue(vinBytes, 17);

      // tokenId = keccak256(VIN)
      const tokenId = ethers.keccak256(vinBytes);

      const contracts = getContracts(signer);
      if (!contracts?.serviceRegistry) throw new Error('Service registry contract not available');

      // Call addRecord with tokenId + RecordInput tuple
      const tx = await contracts.serviceRegistry.addRecord(
        tokenId,
        [
          formData.workType,
          formData.summary,
          formData.ipfsCID,
          odometer
        ]
      );

      await tx.wait();

      // reset form
      setFormData({
        vin: propVIN || '',
        workType: '',
        summary: '',
        odometer: '',
        ipfsCID: '',
      });

      onSuccess?.();
      alert('✅ Service record added successfully!');
    } catch (err) {
      console.error('Error adding service record:', err);
      setError(err.message || 'Failed to add service record');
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
        {!propVIN && (
          <div>
            <label className="form-label">Vehicle VIN (17 chars)</label>
            <input
              type="text"
              name="vin"
              value={formData.vin}
              onChange={handleChange}
              className="form-input"
              placeholder="e.g. VIN123456789ABCDE"
              required
            />
          </div>
        )}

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
