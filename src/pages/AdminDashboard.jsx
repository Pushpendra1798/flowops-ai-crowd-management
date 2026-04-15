import React, { useState, useEffect } from 'react';
import { engine } from '../SimulationEngine';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, AlertTriangle, Users, Map as MapIcon, ChevronLeft, Cpu, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const [data, setData] = useState({ zones: [], alerts: [] });
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = engine.subscribe((newData) => {
      setData(newData);
    });
    return () => unsubscribe();
  }, []);

  const totalCapacity = data.zones.reduce((acc, z) => acc + z.capacity, 0);
  const totalCount = data.zones.reduce((acc, z) => acc + z.currentCount, 0);
  const overallDensity = totalCapacity > 0 ? (totalCount / totalCapacity) * 100 : 0;
  
  const criticalZones = data.zones.filter(z => z.status === 'Critical');

  // Helper to format chart data
  const formatChartData = (history, predHistory) => history.map((val, i) => ({ 
    time: i, 
    actual: val, 
    predicted: predHistory ? predHistory[i] : val + (Math.random()*10 - 2) 
  }));

  return (
    <div className="app-container">
      <header className="header-nav">
        <div className="flex-center" style={{ gap: '15px' }}>
          <button className="btn-outline" style={{ padding: '6px' }} onClick={() => navigate('/')}>
            <ChevronLeft size={20} />
          </button>
          <div>
            <h2 className="glow-text-primary">FlowOps Admin</h2>
            <div className="flex-center" style={{ gap: '6px', fontSize: '0.75rem', color: 'var(--success)', marginTop: '4px' }}>
              <Cpu size={12} /> Simulated LSTM-based Forecasting Running
            </div>
          </div>
        </div>
        <div className="flex-center" style={{ gap: '15px' }}>
          {data.alerts.length > 0 && (
             <div className="badge badge-danger pulse-border flex-center" style={{ gap: '6px', padding: '6px 12px' }}>
               <ShieldAlert size={14} /> Active Interventions ({data.alerts.length})
             </div>
          )}
          <span className="badge badge-success">Live Engine</span>
        </div>
      </header>
      
      <main className="content-area">
        {/* Top KPIs */}
        <div className="grid-layout grid-cols-4" style={{ marginBottom: '24px' }}>
          <div className="glass-panel">
            <div className="flex-between" style={{ marginBottom: '10px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Total Attendance</span>
              <Users size={20} color="var(--primary)" />
            </div>
            <h2>{totalCount.toLocaleString()}</h2>
            <small style={{ color: 'var(--success)' }}>Active tracking enabled</small>
          </div>
          <div className="glass-panel">
            <div className="flex-between" style={{ marginBottom: '10px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Overall Density</span>
              <Activity size={20} color="var(--primary)" />
            </div>
            <h2>{overallDensity.toFixed(1)}%</h2>
            <div style={{ width: '100%', height: '4px', background: 'var(--panel-border)', borderRadius: '2px', marginTop: '10px' }}>
              <div style={{ width: `${overallDensity}%`, height: '100%', background: 'var(--primary)', borderRadius: '2px', transition: 'width 0.5s ease-in-out' }} />
            </div>
          </div>
          <div className="glass-panel" style={{ border: criticalZones.length > 0 ? '1px solid var(--danger)' : '' }}>
            <div className="flex-between" style={{ marginBottom: '10px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Critical High-Risk</span>
              <AlertTriangle size={20} color={criticalZones.length > 0 ? "var(--danger)" : "var(--success)"} />
            </div>
            <h2 className={criticalZones.length > 0 ? "glow-text-danger pulse-border" : ""}>
              {criticalZones.length} Zones
            </h2>
            <small style={{ color: criticalZones.length > 0 ? 'var(--danger)' : 'var(--success)' }}>
              {criticalZones.length > 0 ? "Routing interventions active" : "Normal operation thresholds"}
            </small>
          </div>
          <div className="glass-panel" style={{ background: 'linear-gradient(to bottom right, rgba(25, 33, 50, 0.4), rgba(59, 130, 246, 0.1))' }}>
            <div className="flex-between" style={{ marginBottom: '10px' }}>
              <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>AI Prediction Engine</span>
              <Cpu size={20} color="var(--primary)" />
            </div>
            <p style={{ margin: '8px 0', fontSize: '0.85rem' }}>Model: <span style={{ color: 'var(--primary)' }}>DeepFlow-LSTM</span></p>
            <p style={{ margin: 0, fontSize: '0.85rem' }}>Forecasting horizon: <span style={{ color: 'white' }}>10 mins</span></p>
          </div>
        </div>

        {/* Maps and Data */}
        <div className="grid-layout grid-cols-3">
          
          {/* Main Map Area */}
          <div className="glass-panel" style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column' }}>
            <div className="flex-between" style={{ marginBottom: '20px' }}>
              <div>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  Live Density Map <span className="badge" style={{ background: 'var(--primary-glow)', color: '#fff' }}>AI Overlay</span>
                </h3>
              </div>
              <MapIcon size={24} color="var(--text-muted)" />
            </div>
            
            {/* Grid Based Heatmap Visualization */}
            <div style={{
              flex: 1,
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gridTemplateRows: 'repeat(2, 1fr)',
              gap: '12px',
              minHeight: '400px',
              padding: '16px',
              background: 'rgba(0,0,0,0.5)',
              borderRadius: '12px',
              position: 'relative',
              overflow: 'hidden'
            }}>
                {data.zones.map((zone, idx) => {
                  let bgColor = 'rgba(16, 185, 129, 0.2)'; // green (low)
                  let borderColor = 'rgba(16, 185, 129, 0.6)';
                  if (zone.status === 'Warning') {
                    bgColor = 'rgba(245, 158, 11, 0.2)'; // yellow (moderate)
                    borderColor = 'rgba(245, 158, 11, 0.6)';
                  } else if (zone.status === 'Critical') {
                    bgColor = 'rgba(239, 68, 68, 0.3)'; // red (high)
                    borderColor = 'rgba(239, 68, 68, 0.8)';
                  }
                  
                  return (
                    <div key={zone.id} style={{
                      background: bgColor,
                      border: `1px solid ${borderColor}`,
                      borderRadius: '8px',
                      padding: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      alignItems: 'center',
                      textAlign: 'center',
                      transition: 'all 0.4s ease',
                      position: 'relative'
                    }}>
                      <h4 style={{ color: 'white', marginBottom: '8px', zIndex: 2 }}>{zone.name}</h4>
                      <strong style={{ fontSize: '1.5rem', color: 'white', zIndex: 2, marginBottom: '4px' }}>
                        {(zone.density * 100).toFixed(0)}%
                      </strong>
                      <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.7)', zIndex: 2 }}>
                        Predicted: {(zone.predictedDensity * 100).toFixed(0)}%
                      </span>

                      {/* Animated prediction warning overlay if trending dangerous */}
                      {zone.predictionAlert && zone.status !== 'Critical' && (
                        <div style={{ position: 'absolute', top: '8px', right: '8px' }}>
                           <AlertTriangle size={16} color="var(--warning)" />
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
            
            {/* Global Alerts Feed below map */}
            {data.alerts.length > 0 && (
              <div style={{ marginTop: '16px', borderTop: '1px solid var(--panel-border)', paddingTop: '16px' }}>
                <h4 style={{ marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase' }}>Live Intervention Logs</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {data.alerts.map((alert, idx) => (
                    <div key={idx} style={{ padding: '10px 16px', background: 'var(--danger-glow)', borderRadius: '6px', color: '#fff', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <AlertTriangle size={16} /> {alert}
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Right sidebar details - Graphs & predictions */}
          <div>
            <div className="glass-panel" style={{ height: '100%', overflowY: 'auto' }}>
              <h3 style={{ marginBottom: '20px' }}>AI Predictive Analytics</h3>
              {data.zones.map(zone => (
                <div key={zone.id} style={{
                  marginBottom: '20px',
                  padding: '16px',
                  borderRadius: '12px',
                  background: 'rgba(0,0,0,0.3)',
                  border: zone.status === 'Critical' ? '1px solid var(--danger)' : '1px solid transparent',
                  position: 'relative',
                  transition: 'border 0.3s'
                }}>
                  <div className="flex-between">
                    <strong style={{ fontSize: '1.05rem' }}>{zone.name}</strong>
                    <span className={`badge ${zone.status === 'Critical' ? 'badge-danger' : zone.status === 'Warning' ? 'badge-warning' : 'badge-success'}`}>
                      {zone.status}
                    </span>
                  </div>
                  
                  {/* Tooltip Alert from AI engine if expected to congestion */}
                  {zone.predictionAlert && (
                    <div style={{ marginTop: '12px', padding: '8px', background: 'rgba(245, 158, 11, 0.1)', borderLeft: '3px solid var(--warning)', fontSize: '0.8rem', color: 'var(--text-main)' }}>
                      <strong>AI Alert: </strong> {zone.predictionAlert}
                    </div>
                  )}

                  <div style={{ marginTop: '16px', height: '80px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={formatChartData(zone.history, zone.predictedHistory)}>
                         <defs>
                           <linearGradient id={`colorActual_${zone.id}`} x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor={zone.status === 'Critical' ? 'var(--danger)' : 'var(--primary)'} stopOpacity={0.3}/>
                             <stop offset="95%" stopColor={zone.status === 'Critical' ? 'var(--danger)' : 'var(--primary)'} stopOpacity={0}/>
                           </linearGradient>
                           <linearGradient id={`colorPred_${zone.id}`} x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="var(--warning)" stopOpacity={0.3}/>
                             <stop offset="95%" stopColor="var(--warning)" stopOpacity={0}/>
                           </linearGradient>
                         </defs>
                         <XAxis dataKey="time" hide />
                         <YAxis domain={[0, 100]} hide />
                         <Tooltip contentStyle={{ background: '#1f2937', border: 'none', borderRadius: '4px' }} />
                         {/* Actual density area */}
                         <Area type="monotone" dataKey="actual" name="Actual %" stroke={zone.status === 'Critical' ? 'var(--danger)' : 'var(--primary)'} fillOpacity={1} fill={`url(#colorActual_${zone.id})`} strokeWidth={2} />
                         {/* Predicted density area */}
                         <Area type="monotone" dataKey="predicted" name="Predicted %" stroke="var(--warning)" strokeDasharray="3 3" fillOpacity={1} fill={`url(#colorPred_${zone.id})`} strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex-between" style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ width: '8px', height: '8px', background: zone.status === 'Critical' ? 'var(--danger)' : 'var(--primary)', borderRadius: '50%' }}></span> Actual: {(zone.density * 100).toFixed(0)}%
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                       <span style={{ width: '8px', height: '8px', background: 'var(--warning)', borderRadius: '50%' }}></span> Pred: {(zone.predictedDensity * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
