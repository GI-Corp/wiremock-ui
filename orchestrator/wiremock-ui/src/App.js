import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Mappings from './pages/Mappings';
import Requests from './pages/Requests';
import Recordings from './pages/Recordings';
import NearMisses from './pages/NearMisses';
import Files from './pages/Files';
import Settings from './pages/Settings';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/mappings" element={<Mappings />} />
            <Route path="/requests" element={<Requests />} />
            <Route path="/recordings" element={<Recordings />} />
            <Route path="/near-misses" element={<NearMisses />} />
            <Route path="/files" element={<Files />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
