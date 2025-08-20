import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-gray-800 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-semibold mb-4">Vehicle History Tracker</h3>
            <p className="text-gray-300">
              Blockchain-based vehicle history tracking system for transparent and tamper-proof records.
            </p>
          </div>
          
          <div>
            <h4 className="text-md font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li><a href="/" className="text-gray-300 hover:text-white">Home</a></li>
              <li><a href="/scan" className="text-gray-300 hover:text-white">Scan QR</a></li>
              <li><a href="/garage" className="text-gray-300 hover:text-white">Garage Dashboard</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-md font-semibold mb-4">Contact</h4>
            <p className="text-gray-300">support@vehiclehistory.com</p>
            <p className="text-gray-300">+1 (555) 123-4567</p>
          </div>
        </div>
        
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; {new Date().getFullYear()} Vehicle History Tracker. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;