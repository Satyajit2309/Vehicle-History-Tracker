import React from "react";
import VehicleForm from "./components/VehicleForm";
import QRDisplay from "./components/QRDisplay";
import VehicleHistory from "./components/VehicleHistory";

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">🚗 Vehicle History Tracker</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-6">
            <VehicleForm />
            <QRDisplay />
          </div>
          <div>
            <VehicleHistory />
          </div>
        </div>
      </div>
    </div>
  );
}
