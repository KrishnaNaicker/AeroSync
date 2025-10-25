import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import FlightScheduler from './pages/FlightScheduler';
import CargoOptimizer from './pages/CargoOptimizer';
import DelayAdvisor from './pages/DelayAdvisor';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-dark-bg">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/flights" element={<FlightScheduler />} />
            <Route path="/cargo" element={<CargoOptimizer />} />
            <Route path="/delays" element={<DelayAdvisor />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;