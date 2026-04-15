import React, { useState, useEffect } from 'react';
import { engine } from '../SimulationEngine';
import { Navigation2, Bell, ShieldAlert, ChevronLeft, Coffee, Info, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AttendeeApp() {
  const [data, setData] = useState({ zones: [], alerts: [] });
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = engine.subscribe((newData) => {
      setData(newData);
    });
    return () => unsubscribe();
  }, []);

  const getOptimizedRoute = (type) => {
    return engine.getBestRoute(type);
  };

  const bestWashroom = getOptimizedRoute('amenity') || { name: 'Finding...' };
  const bestGate = getOptimizedRoute('entry') || { name: 'Finding...' };

  return (
    <div className="app-container" style={{ background: '#f8fafc', color: '#0f172a' }}>
      <header style={{ 
        padding: '20px', 
        background: '#ffffff', 
        borderBottom: '1px solid #e2e8f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
      }}>
        <div className="flex-center" style={{ gap: '10px' }}>
          <button style={{ padding: '6px', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer' }} onClick={() => navigate('/')}>
             <ChevronLeft size={20} color="#0f172a" />
          </button>
          <div>
            <h2 style={{ color: '#3b82f6', margin: 0, fontSize: '1.2rem' }}>Smart Flow Ops</h2>
            <div className="flex-center" style={{ gap: '4px', fontSize: '0.65rem', color: '#64748b', justifyContent: 'flex-start' }}>
              <Zap size={10} color="#64748b" /> Powered by AI Prediction Engine
            </div>
          </div>
        </div>
        <div style={{ position: 'relative' }}>
          <Bell color="#64748b" size={24} />
          {data.alerts.length > 0 && <div style={{ position: 'absolute', top: '-4px', right: '-4px', width: '12px', height: '12px', background: '#ef4444', borderRadius: '50%' }}></div>}
        </div>
      </header>

      <main style={{ padding: '20px', overflowY: 'auto', flex: 1, backgroundColor: '#f1f5f9' }}>
        
        {data.alerts.length > 0 && (
          <div style={{ marginBottom: '20px' }}>
            {data.alerts.slice(0, 1).map((alert, idx) => (
              <div key={idx} style={{
                background: '#fee2e2',
                border: '1px solid #fca5a5',
                color: '#991b1b',
                padding: '16px',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                boxShadow: '0 4px 12px rgba(239, 68, 68, 0.15)',
                animation: 'pulse-danger 2s infinite'
              }}>
                <ShieldAlert size={24} />
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{alert}</span>
              </div>
            ))}
          </div>
        )}

        <h3 style={{ marginBottom: '16px', color: '#334155' }}>Your AI Navigator</h3>

        <div className="grid-layout grid-cols-1" style={{ gap: '16px', marginBottom: '24px' }}>
          
          <div style={{ background: '#fff', borderRadius: '16px', padding: '20px', boxShadow: '0 4px 6px rgba(0,0,0,0.02)', transition: 'all 0.3s ease' }}>
            <div className="flex-between" style={{ marginBottom: '12px' }}>
              <div className="flex-center" style={{ gap: '8px' }}>
                 <Navigation2 size={20} color="#3b82f6" />
                 <span style={{ fontWeight: 600, color: '#334155' }}>Fastest Exit / Entry</span>
              </div>
              <span className="badge" style={{ background: 'linear-gradient(135deg, #dbeafe, #eff6ff)', color: '#1d4ed8', border: '1px solid #bfdbfe' }}>
                AI Recommended Route
              </span>
            </div>
            <h2 style={{ margin: '0 0 8px 0', color: '#0f172a' }}>{bestGate?.name || 'Gate A'}</h2>
            <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
              Forecasted to remain clear for the next 10 minutes.
            </p>
            <button style={{ 
              marginTop: '16px', 
              width: '100%', 
              background: '#3b82f6', 
              color: 'white', 
              padding: '12px', 
              borderRadius: '8px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}>
              Start Navigation
            </button>
          </div>

          <div style={{ background: '#fff', borderRadius: '16px', padding: '20px', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
            <div className="flex-between" style={{ marginBottom: '12px' }}>
              <div className="flex-center" style={{ gap: '8px' }}>
                 <Coffee size={20} color="#f59e0b" />
                 <span style={{ fontWeight: 600, color: '#334155' }}>Amenities</span>
              </div>
              <span className="badge" style={{ background: '#fef3c7', color: '#d97706' }}>Low Wait Time</span>
            </div>
            <h3 style={{ margin: '0 0 4px 0', color: '#0f172a' }}>Head to {bestWashroom?.name || 'Central'}</h3>
            <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
              Predicted wait time is under 2 mins using AI pattern tracking.
            </p>
          </div>

        </div>

        <h3 style={{ marginBottom: '16px', color: '#334155' }}>Live Density Map Analytics</h3>
        
        <div style={{ background: '#fff', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
          {data.zones.map((zone, idx) => (
             <div key={zone.id} style={{ 
               padding: '16px', 
               borderBottom: idx !== data.zones.length - 1 ? '1px solid #f1f5f9' : 'none',
               display: 'flex',
               justifyContent: 'space-between',
               alignItems: 'center',
               transition: 'background 0.3s ease'
             }}>
               <div className="flex-center" style={{ gap: '12px' }}>
                 <div style={{ 
                   width: '12px', 
                   height: '12px', 
                   borderRadius: '50%',
                   background: zone.status === 'Critical' ? '#ef4444' : zone.status === 'Warning' ? '#f59e0b' : '#10b981',
                   boxShadow: `0 0 8px ${zone.status === 'Critical' ? '#ef4444' : zone.status === 'Warning' ? '#f59e0b' : '#10b981'}`
                 }}></div>
                 <span style={{ fontWeight: 500, color: '#334155' }}>{zone.name}</span>
               </div>
               <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>
                 {(zone.density * 100).toFixed(0)}% full
               </span>
             </div>
          ))}
        </div>

      </main>
    </div>
  );
}
