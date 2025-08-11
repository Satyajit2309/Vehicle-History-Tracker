import React, { useState } from "react";
import QRCode from "qrcode.react";

export default function QRDisplay() {
  const [vin, setVin] = useState("VIN123456789");

  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="text-lg font-semibold mb-2">Vehicle QR</h3>
      <input className="border p-2 w-full mb-2" value={vin} onChange={(e) => setVin(e.target.value)} />
      <div className="flex items-center gap-4">
        <QRCode value={vin} />
        <div>
          <p className="text-sm text-red-600">Scan this QR to get the VIN.</p>
        </div>
      </div>
    </div>
  );
}
