import React, { useState } from 'react';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import GarageDashboard from './pages/GarageDashboard';
import './App.css';

function App() {
  const [page, setPage] = useState('home');

  return (
    <div className="min-h-screen bg-gray-100 font-inter">
      <Header setPage={setPage} />
      <main className="container mx-auto p-4">
        {page === 'home' && <HomePage />}
        {page === 'garage' && <GarageDashboard />}
      </main>
    </div>
  );
}

export default App;