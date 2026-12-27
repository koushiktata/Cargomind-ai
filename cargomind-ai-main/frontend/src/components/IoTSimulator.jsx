import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings2, Zap, Hammer, ThermometerSun, ShieldOff, Crosshair } from 'lucide-react';

export default function IoTSimulator() {
  const [isOpen, setIsOpen] = useState(false);
  
  const triggerAnomaly = (type, value, message) => {
    // Dispatch a global custom event that the rest of the application will listen to
    window.dispatchEvent(new CustomEvent('iot-anomaly', { 
      detail: { type, value, message } 
    }));
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-4 left-3 lg:bottom-8 lg:left-8 bg-black/80 border border-warning/50 text-warning p-3 lg:px-4 lg:py-2 rounded-full font-mono text-xs flex items-center gap-2 hover:bg-warning/20 transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] z-50"
      >
        <Settings2 size={14} />
        <span className="sr-only lg:not-sr-only">{isOpen ? "CLOSE IOT SIMULATOR" : "JUDGE DEMO: IOT SIMULATOR"}</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 20, x: -20 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: 20, x: -20 }}
            className="fixed bottom-20 left-3 lg:left-8 w-80 max-w-[calc(100vw-1.5rem)] max-h-[calc(100dvh-6rem)] overflow-y-auto glass-panel-highlight border border-warning/50 rounded-2xl p-4 z-50 shadow-2xl"
          >
            <div className="flex items-center gap-2 mb-4 border-b border-white/10 pb-2">
              <Zap className="text-warning animate-pulse" size={18} />
              <h3 className="text-white font-bold text-sm uppercase tracking-wider">Live IoT Injector</h3>
            </div>
            
            <p className="text-xs text-textMuted mb-4">
              Use this panel during the hackathon pitch to physically simulate hardware attacks in real-time. Watch the dashboard react.
            </p>

            <div className="space-y-3">
              <button 
                onClick={() => triggerAnomaly('vibration', '8.5G', 'Crowbar Impact Detected')}
                className="w-full bg-danger/10 hover:bg-danger/20 border border-danger/30 text-white p-3 rounded-xl flex items-center gap-3 transition-colors text-left"
              >
                <div className="bg-danger/20 p-2 rounded-lg text-danger"><Hammer size={16}/></div>
                <div>
                  <div className="text-sm font-bold">Simulate Crowbar Hit</div>
                  <div className="text-[10px] text-textMuted uppercase font-mono">Inject 8.5G Vibration</div>
                </div>
              </button>

              <button 
                onClick={() => triggerAnomaly('temperature', '32.4°C', 'Reefer Cooling Failure')}
                className="w-full bg-warning/10 hover:bg-warning/20 border border-warning/30 text-white p-3 rounded-xl flex items-center gap-3 transition-colors text-left"
              >
                <div className="bg-warning/20 p-2 rounded-lg text-warning"><ThermometerSun size={16}/></div>
                <div>
                  <div className="text-sm font-bold">Cut Power to Cooling</div>
                  <div className="text-[10px] text-textMuted uppercase font-mono">Spike Temp to 32.4°C</div>
                </div>
              </button>

              <button 
                onClick={() => triggerAnomaly('seal', 'BROKEN', 'Optical Seal Breach')}
                className="w-full bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-white p-3 rounded-xl flex items-center gap-3 transition-colors text-left"
              >
                <div className="bg-purple-500/20 p-2 rounded-lg text-purple-400"><ShieldOff size={16}/></div>
                <div>
                  <div className="text-sm font-bold">Pick Physical Lock</div>
                  <div className="text-[10px] text-textMuted uppercase font-mono">Trigger CV Tamper Match</div>
                </div>
              </button>

              <button 
                onClick={() => triggerAnomaly('drone', 'DISPATCHED', 'Deploying Autonomous Drone')}
                className="w-full bg-primary/10 hover:bg-primary/20 border border-primary/30 text-white p-3 rounded-xl flex items-center gap-3 transition-colors text-left mt-4"
              >
                <div className="bg-primary/20 p-2 rounded-lg text-primary"><Crosshair size={16}/></div>
                <div>
                  <div className="text-sm font-bold">Dispatch Drone Intercept</div>
                  <div className="text-[10px] text-textMuted uppercase font-mono">Trigger Autonomous Response</div>
                </div>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
