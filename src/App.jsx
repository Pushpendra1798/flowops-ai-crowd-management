import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import AdminDashboard from './pages/AdminDashboard';
import AttendeeApp from './pages/AttendeeApp';
import { engine } from './SimulationEngine';

function Home() {
  const navigate = useNavigate();
  return (
    <div className="app-container flex-center">
      <div className="glass-panel" style={{ maxWidth: '400px', textAlign: 'center' }}>
        <h1 className="glow-text-primary" style={{ marginBottom: '20px' }}>FlowOps System</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '30px' }}>
          Select your portal to experience AI-Powered Crowd Management.
        </p>
        <div className="grid-layout grid-cols-1">
          <button className="btn-primary" onClick={() => navigate('/admin')}>
            Enter Admin Dashboard
          </button>
          <button className="btn-outline" onClick={() => navigate('/attendee')}>
            Enter Attendee Interface
          </button>
        </div>
      </div>
    </div>
  );
}

function App() {
  useEffect(() => {
    // Start our data simulation globally
    engine.start();
    return () => engine.stop();
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/attendee" element={<AttendeeApp />} />
      </Routes>
    </Router>
  );
}

export default App;
