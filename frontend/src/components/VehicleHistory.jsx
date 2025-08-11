import React, { useState } from "react";
import axios from "axios";

export default function VehicleHistory() {
  const [vin, setVin] = useState("");
  const [history, setHistory] = useState(null);

  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";


  const fetchHistory = async () => {
    try {
      const res = await axios.get(`${API_BASE}/vehicle_history/${encodeURIComponent(vin)}/`);
      setHistory(res.data);
    } catch (err) {
      console.error(err);
      alert("Could not fetch history.");
    }
  };

  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="text-lg font-semibold mb-2">Lookup Vehicle</h3>
      <div className="flex gap-2 mb-3">
        <input className="border p-2 flex-1" value={vin} onChange={(e) => setVin(e.target.value)} placeholder="Enter VIN or scan QR" />
        <button onClick={fetchHistory} className="bg-green-600 text-white px-4 py-2 rounded">Get History</button>
      </div>

      {history && (
        <div className="text-sm">
          <p><strong>VIN:</strong> {vin}</p>
          <p><strong>Current Owner:</strong> {history.current_owner}</p>

          <h4 className="mt-3 font-semibold">Service Records</h4>
          {history.service_records.length === 0 ? (
            <p className="text-gray-500">No records</p>
          ) : (
            <ul className="list-disc pl-6">
              {history.service_records.map((r, i) => (
                <li key={i}>
                  <div>{r.description}</div>
                  <div className="text-xs text-gray-600">IPFS: {r.ipfs_hash || "—"}</div>
                  <div className="text-xs text-gray-600">By: {r.garage_address}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
