// SimulationEngine.js
// Simulates real-time crowd movement, density metrics, and AI predictions

const ZONES = [
  { id: 'gate_a', name: 'Entry gate A', capacity: 2000, type: 'entry' },
  { id: 'gate_b', name: 'Entry gate B', capacity: 2500, type: 'entry' },
  { id: 'concourse_west', name: 'West Concourse', capacity: 4000, type: 'path' },
  { id: 'concourse_east', name: 'East Concourse', capacity: 4000, type: 'path' },
  { id: 'food_court', name: 'Food Court Area', capacity: 1500, type: 'amenity' },
  { id: 'washroom_central', name: 'Central Washrooms', capacity: 500, type: 'amenity' }
];

class SimulationEngine {
  constructor() {
    this.zones = ZONES.map(z => ({
      ...z,
      currentCount: Math.floor(Math.random() * z.capacity * 0.4), // start at ~20-40% full
      trend: Math.random() > 0.5 ? 1 : -1, // increasing or decreasing
      status: 'Normal', // Normal, Warning, Critical
      history: Array.from({length: 10}, () => Math.floor(Math.random() * 20)),
      predictedHistory: Array.from({length: 10}, () => Math.floor(Math.random() * 25)),
      predictionAlert: null
    }));
    this.globalAlerts = [];
    this.listeners = new Set();
    this.intervalId = null;
  }

  start() {
    if (this.intervalId) return;
    this.intervalId = setInterval(() => {
      this._tick();
    }, 2500); // Update every 2.5 seconds
  }

  stop() {
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = null;
  }

  _tick() {
    this.globalAlerts = []; // Reset alerts on tick
    
    this.zones = this.zones.map(zone => {
      // Base fluctuation mechanics
      const fluctuation = Math.floor(zone.capacity * (Math.random() * 0.08 - 0.02)); 
      
      if (Math.random() < 0.15) zone.trend *= -1; // 15% chance to flip trend
      
      let newCount = zone.currentCount + (fluctuation * zone.trend);
      if (newCount < 0) newCount = 0;
      if (newCount > zone.capacity * 1.2) newCount = zone.capacity * 1.2;

      const density = newCount / zone.capacity;
      
      // Calculate AI prediction (linear simulated extrapolation + random noise)
      let predictedDensity = density + (zone.trend * (Math.random() * 0.2 + 0.1));
      if (predictedDensity < 0) predictedDensity = 0.05;
      if (predictedDensity > 1.2) predictedDensity = 1.15;
      
      let status = 'Normal';
      if (density > 0.85) status = 'Critical';
      else if (density > 0.65) status = 'Warning';

      let predictionAlert = null;
      if (predictedDensity > 0.85 && status !== 'Critical') {
        const confidence = (Math.random() * 15 + 80).toFixed(1); // 80-95%
        predictionAlert = `High congestion expected at ${zone.name} in 5 minutes (Confidence: ${confidence}%)`;
      }

      // Generate global alerts for Attendee view redirects
      if (status === 'Critical') {
        const fallback = this.getBestRoute(zone.type);
        const fallbackName = fallback ? fallback.name : 'an alternate area';
        this.globalAlerts.push(`🚨 High crowd detected at ${zone.name} — redirecting to ${fallbackName}`);
      }

      const newHistory = [...zone.history, Math.round(density * 100)].slice(-10);
      const newPredictedHistory = [...zone.predictedHistory, Math.round(predictedDensity * 100)].slice(-10);

      return {
        ...zone,
        currentCount: Math.round(newCount),
        density: density,
        predictedDensity: predictedDensity,
        status,
        history: newHistory,
        predictedHistory: newPredictedHistory,
        predictionAlert
      };
    });

    this._notify();
  }

  getBestRoute(targetType, excludeId = null) {
      const targets = this.zones.filter(z => z.type === targetType && z.id !== excludeId);
      if(targets.length === 0) return null;
      // Sort by projected lowest density
      targets.sort((a,b) => a.density - b.density);
      return targets[0];
  }

  subscribe(callback) {
    this.listeners.add(callback);
    callback({ zones: this.zones, alerts: this.globalAlerts });
    return () => this.listeners.delete(callback);
  }

  _notify() {
    const data = { zones: [...this.zones], alerts: [...this.globalAlerts] };
    this.listeners.forEach(cb => cb(data));
  }
}

export const engine = new SimulationEngine();
