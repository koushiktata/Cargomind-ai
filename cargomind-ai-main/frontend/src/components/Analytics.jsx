import React from 'react';
import { motion } from 'framer-motion';
import { FlaskConical, Fingerprint, Network, ShieldCheck, Atom } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const isotopeData = [
  { subject: 'Ethylene (Bananas)', A: 120, B: 110, fullMark: 150 },
  { subject: 'Cocaine HCl', A: 98, B: 0, fullMark: 150 },
  { subject: 'CO2', A: 86, B: 80, fullMark: 150 },
  { subject: 'Moisture', A: 99, B: 100, fullMark: 150 },
  { subject: 'Ammonia', A: 20, B: 15, fullMark: 150 },
  { subject: 'Methane', A: 15, B: 12, fullMark: 150 },
];

export default function Analytics() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">Deep Tech Diagnostics</h2>
        <p className="text-textMuted mt-1">Experimental features not found in any existing global TMS</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* 1. Atmospheric Isotope Sniffing (Electronic Nose) */}
        <div className="glass-panel p-6 rounded-2xl border border-purple-500/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none"><FlaskConical size={100} /></div>
          
          <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-2">
            <FlaskConical className="text-purple-400" size={18} />
            Atmospheric Isotope Spectrometer
          </h3>
          <p className="text-xs text-textMuted mb-6 max-w-sm">
            AI "Electronic Nose" sniffing container off-gassing. Detects narcotics masked by organic agricultural goods.
          </p>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius={80} data={isotopeData}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94A3B8', fontSize: 10 }} />
                <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
                <Radar name="Detected Baseline" dataKey="B" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.2} />
                <Radar name="Current Scan (SHP-8924)" dataKey="A" stroke="#EF4444" fill="#EF4444" fillOpacity={0.5} />
                <Tooltip contentStyle={{ backgroundColor: '#12151C', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="mt-4 bg-danger/10 border border-danger/30 p-3 rounded-lg flex items-start gap-3">
            <Fingerprint className="text-danger mt-1 shrink-0" size={16} />
            <div>
              <h4 className="text-xs font-bold text-danger uppercase tracking-wider">Contraband Detected</h4>
              <p className="text-[10px] text-white/80 mt-1">Chemical signature matches Cocaine Hydrochloride (98 PPM) hidden within Ethylene-emitting cargo (Bananas).</p>
            </div>
          </div>
        </div>

        {/* 2. Quantum Key Distribution (QKD) Manifests */}
        <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none"><Atom size={100} /></div>
          
          <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-2">
            <Atom className="text-cyan-400" size={18} />
            Quantum Manifest Entanglement
          </h3>
          <p className="text-xs text-textMuted mb-6 max-w-sm">
            Shipping manifests encrypted via Quantum Key Distribution. Any cartel attempt to intercept the data collapses the quantum state.
          </p>

          <div className="space-y-4">
            <div className="bg-black/50 border border-white/5 p-4 rounded-xl flex items-center justify-between">
              <div>
                <div className="text-xs text-textMuted uppercase mb-1">Entanglement Status</div>
                <div className="text-sm font-bold text-success flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-success animate-pulse"></span>
                  Qubit Pairs Stable
                </div>
              </div>
              <Network className="text-success/50" size={24} />
            </div>

            <div className="bg-black/50 border border-white/5 p-4 rounded-xl">
               <div className="text-xs text-textMuted uppercase mb-2">Photon Polarization Stream</div>
               <div className="font-mono text-[10px] text-cyan-400 break-all leading-relaxed bg-cyan-400/5 p-2 rounded border border-cyan-400/10">
                 |Ψ⟩ = 1/√2 (|01⟩ - |10⟩) ⊗ |↑↓⟩ ⊕ 0x7F... <br/>
                 [SECURE] Alice → Bob transmission verified. No observer interference detected.
               </div>
            </div>

            <div className="bg-cyan-500/10 border border-cyan-500/30 p-3 rounded-lg flex items-start gap-3 mt-4">
              <ShieldCheck className="text-cyan-400 mt-1 shrink-0" size={16} />
              <div>
                <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Zero-Trust Intercept Proof</h4>
                <p className="text-[10px] text-white/80 mt-1">Manifest data is mathematically guaranteed unhackable by conventional supercomputers. Observer effect guarantees tampering awareness.</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
}
