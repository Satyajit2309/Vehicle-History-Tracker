import React from 'react';

const Header = ({ setPage }) => {
  return (
    <header className="bg-white shadow-md rounded-b-lg">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">
          <a href="#" onClick={() => setPage('home')}>Vehicle Tracker</a>
        </h1>
        <nav className="flex space-x-4">
          <button
            onClick={() => setPage('home')}
            className="text-gray-600 hover:text-blue-600 transition-colors duration-200"
          >
            History Lookup
          </button>
          <button
            onClick={() => setPage('garage')}
            className="text-gray-600 hover:text-blue-600 transition-colors duration-200"
          >
            Garage Login
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Header;