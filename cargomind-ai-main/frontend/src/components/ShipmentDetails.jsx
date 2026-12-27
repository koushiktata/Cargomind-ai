import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Box, Navigation, Thermometer, Wifi, Mic2, Crosshair, Activity } from 'lucide-react';
import DigitalTwin from './DigitalTwin';

export default function ShipmentDetails({ shipment }) {
  const [telemetry, setTelemetry] = useState(shipment.telemetry);
  const [simAlert, setSimAlert] = useState(null);

  useEffect(() => {
    // Listen for simulator events
    const handleSim = (e) => {
      if (e.detail.type === 'vibration') setTelemetry(prev => ({ ...prev, vibration: 8.5 }));
      if (e.detail.type === 'temperature') setTelemetry(prev => ({ ...prev, temperature: 32.4 }));
      setSimAlert(e.detail);
    };
    
    window.addEventListener('iot-anomaly', handleSim);
    return () => window.removeEventListener('iot-anomaly', handleSim);
  }, []);

  const isHighRisk = shipment.status === 'Critical' || shipment.status === 'High Risk';
  const isAnomalous = isHighRisk || telemetry.vibration > 5;
  // Only call it an impact when the vibration reading supports that
  const anomalyLabel = telemetry.vibration >= 4 ? `Impact detected (${telemetry.vibration}G)` : shipment.anomalyType;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-8 pb-12"
    >
      {/* Header Info */}
      <div className="glass-panel p-4 sm:p-8 rounded-3xl flex flex-wrap gap-4 justify-between items-center relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-primary/20 text-primary">
              <Box size={24} />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold">{shipment.id} Details</h2>
          </div>
          <p className="text-textMuted flex flex-wrap items-center gap-2">
            <span className="font-bold text-white">{shipment.type}</span> • {shipment.origin} to {shipment.destination}
          </p>
        </div>
        <div className="relative z-10 text-right">
          <div className={`px-4 py-1.5 rounded-full text-xs font-bold border ${isHighRisk ? 'bg-danger/10 border-danger/20 text-danger' : 'bg-warning/10 border-warning/20 text-warning'}`}>
            Status: {shipment.status}
          </div>
          <p className="text-[10px] text-textMuted mt-2 uppercase tracking-widest">Last Sync: 2 mins ago</p>
        </div>
      </div>

      {simAlert && (
        <div role="alert" className="glass-panel p-4 rounded-2xl border-warning/50 text-sm">
          <span className="font-bold text-warning uppercase tracking-wider">Simulated event: </span>
          {simAlert.message} ({simAlert.value})
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 xl:gap-8">
        {/* 3D Digital Twin View */}
        <div className="xl:col-span-2 glass-panel rounded-3xl h-[360px] sm:h-[500px] relative overflow-hidden flex flex-col">
          <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5 backdrop-blur-sm">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider">3D Digital Twin</h3>
              <p className="text-[10px] text-textMuted">Live Spatial Telemetry Map</p>
            </div>
            <div className="flex gap-2">
               <button className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-textMuted hover:text-white">
                 <Navigation size={14} />
               </button>
            </div>
          </div>
          <div className="flex-1 min-h-0 bg-black/20">
            <DigitalTwin isAnomalous={isAnomalous} quadrant={shipment.anomalousQuadrant} label={anomalyLabel} />
          </div>
          
          {/* Anomaly Label Overlay */}
          {isAnomalous && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="absolute top-24 right-3 sm:right-6 max-w-[60%] glass-panel p-4 rounded-xl border-danger/30 bg-danger/5 backdrop-blur-md z-20"
            >
              <div className="flex items-center gap-2 text-danger mb-1">
                <Crosshair size={16} />
                <span className="text-[10px] font-bold uppercase tracking-tighter">Spatial Anomaly</span>
              </div>
              <p className="text-xs font-bold">Quadrant {shipment.anomalousQuadrant} Alert</p>
              <p className="text-[10px] text-textMuted mt-1">{anomalyLabel}</p>
            </motion.div>
          )}
        </div>

        {/* Cargo Integrity Gauge */}
        <div className="glass-panel p-8 rounded-3xl flex flex-col justify-center items-center text-center">
          <h3 className="text-lg font-bold mb-8">Cargo Integrity</h3>
          <div className="relative w-48 h-48 flex items-center justify-center">
             {/* Simple CSS Circular Progress Fallback */}
             <div className="absolute inset-0 rounded-full border-[10px] border-white/5"></div>
             <div 
               className="absolute inset-0 rounded-full border-[10px] border-primary border-t-transparent animate-spin-slow"
               style={{ transform: `rotate(${(shipment.trustScore || 0) * 3.6}deg)` }}
             ></div>
             <div className="text-center z-10">
               <span className="text-4xl font-black block">{shipment.trustScore || 0}%</span>
               <span className="text-[10px] text-textMuted uppercase tracking-widest font-bold">Health</span>
             </div>
          </div>
          <p className="text-xs text-textMuted mt-4 px-6 italic">Health score is calculated via fusion of vibration, temperature, and CV seal analysis.</p>
        </div>
      </div>

      {/* Live Telemetry Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 xl:gap-6">
        {[
          { label: 'Temperature', value: `${telemetry.temperature}°C`, icon: Thermometer, color: telemetry.temperature > 30 ? 'text-warning' : 'text-primary' },
          { label: 'Vibration Impact', value: `${telemetry.vibration}G`, icon: Activity, color: telemetry.vibration > 5 ? 'text-danger' : 'text-primary' },
          { label: 'Acoustic Sensor', value: '42 dB', icon: Mic2, color: 'text-primary' },
          { label: 'Connectivity', value: `${telemetry.connectivity}%`, icon: Wifi, color: 'text-success' },
        ].map((sensor, i) => (
          <div key={i} className="glass-panel p-4 xl:p-6 rounded-2xl flex flex-col items-center text-center group hover:bg-white/5 transition-colors">
            <div className={`p-4 rounded-2xl bg-white/5 ${sensor.color} mb-4 group-hover:scale-110 transition-transform`}>
              <sensor.icon size={24} />
            </div>
            <p className="text-[10px] text-textMuted uppercase font-bold tracking-widest mb-1">{sensor.label}</p>
            <h4 className="text-xl font-bold">{sensor.value}</h4>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
