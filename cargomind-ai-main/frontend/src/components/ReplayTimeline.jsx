import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Map, CheckCircle2, AlertTriangle, FastForward, Play, Pause, ShieldAlert, Activity } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceDot, CartesianGrid } from 'recharts';

const journeyData = [
  { step: 0, time: '08:00', score: 100, event: 'Origin Departure', desc: 'Shenzhen Port • Authentic seal verified.', type: 'success', icon: CheckCircle2 },
  { step: 1, time: '12:00', score: 98, event: 'Transit Checkpoint Alpha', desc: 'Behavioral Signature Stable.', type: 'success', icon: Activity },
  { step: 2, time: '16:00', score: 95, event: 'Ocean Transit', desc: 'Standard environmental telemetry.', type: 'neutral', icon: Map },
  { step: 3, time: '20:00', score: 42, event: 'Anomaly Detected', desc: 'Vibration spike & route delay at Checkpoint Delta.', type: 'danger', icon: AlertTriangle, isAnomaly: true },
  { step: 4, time: '00:00', score: 38, event: 'AI Investigation Open', desc: 'SSIM Seal mismatch. NLP quantity discrepancy.', type: 'warning', icon: ShieldAlert },
];

export default function ReplayTimeline() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    let interval;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev >= journeyData.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 2000); // 2 seconds per step for cinematic feel
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const handlePlay = () => {
    if (currentStep >= journeyData.length - 1) setCurrentStep(0);
    setIsPlaying(!isPlaying);
  };

  // Filter data up to current step for the chart animation
  const chartData = journeyData.slice(0, currentStep + 1);
  const currentEvent = journeyData[currentStep];

  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }} className="space-y-6">
      
      {/* Header & Controls */}
      <div className="glass-panel p-4 sm:p-6 rounded-2xl flex flex-wrap gap-4 justify-between items-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-3">
            <Map className="text-primary"/> Cargo Replay: SHP-8924
          </h2>
          <p className="text-textMuted mt-1">Live Forensics Playback</p>
        </div>
        
        <div className="flex items-center gap-4 bg-black/40 p-2 rounded-xl border border-white/10 z-10 shadow-xl">
          <button onClick={handlePlay} className="p-3 bg-primary/20 hover:bg-primary/40 text-primary rounded-lg transition-all flex items-center gap-2 font-bold shadow-[0_0_15px_rgba(59,130,246,0.3)]">
            {isPlaying ? <Pause size={18} fill="currentColor"/> : <Play size={18} fill="currentColor"/>}
            {isPlaying ? 'PAUSE' : 'REPLAY'}
          </button>
          <div className="w-px h-8 bg-white/10"></div>
          <button className="p-2 hover:bg-white/10 rounded-lg transition-colors text-textMuted hover:text-white" title="Speed up"><FastForward size={18} fill="currentColor" /></button>
          <span className="px-3 text-xs text-primary font-mono bg-primary/10 py-1 rounded">1.0x</span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 xl:gap-6">
        
        {/* Cinematic Trust Score Chart */}
        <div className="xl:col-span-2 glass-panel p-4 sm:p-6 rounded-2xl relative overflow-hidden border border-white/5">
          {currentEvent?.isAnomaly && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.15 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-danger pointer-events-none pulse-border"></motion.div>
          )}
          <h3 className="text-lg font-semibold text-white mb-6">Trust Score Evolution</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={currentEvent?.isAnomaly ? "#EF4444" : "#3B82F6"} stopOpacity={0.4}/>
                    <stop offset="95%" stopColor={currentEvent?.isAnomaly ? "#EF4444" : "#3B82F6"} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" vertical={false} />
                <XAxis dataKey="time" stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 100]} stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#12151C', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                <Area 
                  type="monotone" 
                  dataKey="score" 
                  stroke={currentEvent?.isAnomaly ? "#EF4444" : "#3B82F6"} 
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#colorScore)" 
                  animationDuration={1500}
                />
                {chartData.length > 0 && (
                  <ReferenceDot x={currentEvent.time} y={currentEvent.score} r={6} fill={currentEvent?.isAnomaly ? "#EF4444" : "#3B82F6"} stroke="#fff" strokeWidth={2} />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
          
          {/* AI Alert Overlay */}
          <AnimatePresence>
            {currentEvent?.isAnomaly && (
              <motion.div 
                initial={{ y: 20, opacity: 0 }} 
                animate={{ y: 0, opacity: 1 }} 
                exit={{ y: 20, opacity: 0 }}
                className="absolute bottom-6 left-1/2 -translate-x-1/2 w-max max-w-[90%] bg-danger/20 backdrop-blur-xl border border-danger/50 p-4 rounded-xl flex items-center gap-4 shadow-[0_0_30px_rgba(239,68,68,0.3)]"
              >
                <AlertTriangle className="text-danger" size={24} />
                <div>
                  <h4 className="text-danger font-bold text-sm uppercase tracking-wider">Critical AI Alert</h4>
                  <p className="text-white text-xs">Behavioral DNA mismatch at Lat 34.05, Lon -118.24</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Vertical Journey Timeline */}
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden">
          <h3 className="text-lg font-semibold text-white mb-6">Forensic Journey</h3>
          
          <div className="relative pl-6 space-y-8">
            <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-white/5"></div>
            
            {journeyData.map((evt, i) => {
              const isPast = i < currentStep;
              const isCurrent = i === currentStep;
              const isFuture = i > currentStep;
              
              let statusColor = "text-textMuted border-white/10 bg-panelHighlight";
              if (isPast || isCurrent) {
                 if (evt.type === 'success') statusColor = "text-success border-success/30 bg-success/10 shadow-[0_0_10px_rgba(16,185,129,0.2)]";
                 if (evt.type === 'danger') statusColor = "text-danger border-danger/50 bg-danger/20 pulse-border shadow-[0_0_15px_rgba(239,68,68,0.4)]";
                 if (evt.type === 'warning') statusColor = "text-warning border-warning/30 bg-warning/10";
              }

              return (
                <motion.div 
                  key={evt.step} 
                  initial={{ opacity: 0, x: 20 }} 
                  animate={{ opacity: isFuture ? 0.3 : 1, x: 0 }} 
                  className="relative flex gap-4"
                >
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 z-10 border-2 transition-all duration-500 ${statusColor} ${isCurrent ? 'scale-125' : ''}`}>
                    <evt.icon size={12} />
                  </div>
                  
                  <div className="flex-1 -mt-1">
                    <div className="flex justify-between items-center mb-1">
                      <h4 className={`text-sm font-bold transition-colors duration-500 ${isCurrent ? 'text-white' : 'text-textMuted'}`}>{evt.event}</h4>
                      <span className="text-xs text-textMuted font-mono">{evt.time}</span>
                    </div>
                    {(isPast || isCurrent) && (
                      <motion.p initial={{ opacity: 0, h: 0 }} animate={{ opacity: 1, h: 'auto' }} className="text-xs text-textMuted leading-relaxed">
                        {evt.desc}
                      </motion.p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

      </div>
    </motion.div>
  );
}
