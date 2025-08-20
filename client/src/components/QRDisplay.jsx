import React from 'react';
import QRCode from 'qrcode.react';

const QRDisplay = ({ tokenId, size = 200 }) => {
  const url = `${window.location.origin}/scan/${tokenId}`;

  const downloadQR = () => {
    const canvas = document.getElementById('qrcode');
    const pngUrl = canvas.toDataURL('image/png');
    const downloadLink = document.createElement('a');
    downloadLink.href = pngUrl;
    downloadLink.download = `vehicle-${tokenId}.png`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  return (
    <div className="flex flex-col items-center p-4 bg-white rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4">Vehicle QR Code</h3>
      
      <QRCode
        id="qrcode"
        value={url}
        size={size}
        level="H"
        includeMargin
      />
      
      <p className="text-sm text-gray-600 mt-4 text-center">
        Scan this QR code to view the vehicle's service history
      </p>
      
      <button
        onClick={downloadQR}
        className="btn-secondary mt-4"
      >
        Download QR Code
      </button>
    </div>
  );
};

export default QRDisplay;