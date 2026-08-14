import React from 'react';
import { motion } from 'framer-motion';
import { Map, AlertOctagon, Route as RouteIcon, Target } from 'lucide-react';

export default function PredictiveRouting() {
  return (
    <div className="glass-panel p-6 rounded-2xl border border-warning/20 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none"><Map size={120}/></div>
      
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <RouteIcon className="text-warning" size={18} />
            Predictive Sabotage Routing (GNN)
          </h3>
          <p className="text-xs text-textMuted mt-1">Real-time Graph Neural Network Threat Prediction</p>
        </div>
        <span className="bg-warning/20 text-warning text-xs px-3 py-1 rounded-full border border-warning/30 font-bold animate-pulse">
          PRE-CRIME ALERT
        </span>
      </div>

      {/* SVG Map Visualization */}
      <div className="relative w-full h-48 bg-black/40 rounded-xl border border-white/5 overflow-hidden flex items-center justify-center">
        
        {/* Background Grid */}
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '20px 20px' }}></div>

        <svg width="100%" height="100%" viewBox="0 0 400 200" className="absolute inset-0">
          {/* Normal Route (Green) */}
          <path d="M 50,150 C 150,150 200,80 350,80" fill="none" stroke="#10B981" strokeWidth="3" strokeDasharray="5,5" opacity="0.5" />
          <circle cx="50" cy="150" r="4" fill="#10B981" />
          <circle cx="350" cy="80" r="4" fill="#10B981" />
          <text x="35" y="145" fill="#10B981" fontSize="10">Origin</text>
          <text x="340" y="70" fill="#10B981" fontSize="10">Dest</text>

          {/* Deviated Route (Red) */}
          <motion.path 
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            d="M 175,115 L 200,160 L 280,170" 
            fill="none" 
            stroke="#EF4444" 
            strokeWidth="3" 
          />
          
          {/* Truck Position */}
          <circle cx="175" cy="115" r="5" fill="#fff" className="shadow-[0_0_10px_#fff]" />
          <text x="160" y="105" fill="#fff" fontSize="10">SHP-8924</text>
          
          {/* Predictive Threat Zone (Pulsing Red) */}
          <motion.circle 
            animate={{ r: [15, 25, 15], opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            cx="280" cy="170" fill="#EF4444" 
          />
          <circle cx="280" cy="170" r="4" fill="#EF4444" />
        </svg>
        
        {/* Threat Intel Overlay */}
        <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-md border border-danger/30 p-3 rounded-lg shadow-xl">
          <div className="flex items-center gap-2 mb-1">
            <Target size={14} className="text-danger" />
            <span className="text-xs font-bold text-white uppercase">Threat Zone Identified</span>
          </div>
          <p className="text-[10px] text-textMuted max-w-[150px]">
            GNN predicts a 92% probability of cargo theft at unauthorized Route 66 off-ramp warehouse based on historical deviation graphs.
          </p>
        </div>

      </div>
    </div>
  );
}
