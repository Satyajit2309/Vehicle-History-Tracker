import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Web3Provider } from './context/Web3Provider';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import ScanPage from './pages/ScanPage';
import VehicleDetail from './pages/VehicleDetail';
import GarageDashboard from './pages/GarageDashboard';
import AdminDashboard from './pages/AdminDashboard';
import TransferOwnership from './pages/TransferOwnership';
import ProtectedRoute from './components/ProtectedRoute';
import UserDashboard from './pages/UserDashboard';
import './styles/index.css';

function App() {
  return (
    <Web3Provider>
      <Router>
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/scan" element={<ScanPage />} />
              <Route path="/scan/:tokenId" element={<ScanPage />} />
              <Route path="/vehicle/:tokenId" element={<VehicleDetail />} />
              <Route 
                path="/my-vehicles" 
                element={
                  <ProtectedRoute>
                    <UserDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/garage" 
                element={
                  <ProtectedRoute requiredRole="GARAGE">
                    <GarageDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin" 
                element={
                  <ProtectedRoute requiredRole="ADMIN">
                    <AdminDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route path="/transfer/:tokenId" element={<TransferOwnership />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </Web3Provider>
  );
}

export default App;