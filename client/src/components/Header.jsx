import React from 'react';
import { Link } from 'react-router-dom';
import UserMenu from './UserMenu';

const Header = () => {
  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center">
            <h1 className="text-xl font-bold text-blue-600">Vehicle History Tracker</h1>
          </Link>
          
          <nav className="hidden md:flex space-x-8">
            <Link to="/" className="text-gray-700 hover:text-blue-600">Home</Link>
            <Link to="/scan" className="text-gray-700 hover:text-blue-600">Scan QR</Link>
            <Link to="/my-vehicles" className="text-gray-700 hover:text-blue-600">My Vehicles</Link>
            <Link to="/garage" className="text-gray-700 hover:text-blue-600">Garage Dashboard</Link>
            <Link to="/admin" className="text-gray-700 hover:text-blue-600">Admin</Link>
          </nav>
          
          <UserMenu />
        </div>
      </div>
    </header>
  );
};

export default Header;