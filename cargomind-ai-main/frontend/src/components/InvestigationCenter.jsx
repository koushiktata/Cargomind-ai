import { motion } from 'framer-motion';
import SealInspection from './SealInspection';
import { downloadDossier } from '../dossier';
import { aiService } from '../services/api';
import { ShieldAlert, Eye, FileText, Link, CheckCircle2 } from 'lucide-react';

export default function InvestigationCenter({ shipment, canEdit }) {
  const exportDossier = async () => {
    try {
      downloadDossier(shipment, await aiService.getSealInspection(shipment.id), false);
    } catch {
      downloadDossier(shipment, null, true);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      className="max-w-5xl mx-auto space-y-8 pb-12"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
        <div className="flex items-center gap-3 text-danger">
          <div className="w-10 h-10 shrink-0 rounded-xl bg-danger/10 flex items-center justify-center animate-pulse">
            <ShieldAlert size={24} />
          </div>
          <h2 className="text-xl sm:text-3xl font-bold italic tracking-tight">AI Investigation Report #{shipment.id.replace(/^SHP-/, '')}</h2>
        </div>
        {!shipment.isRecord && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-success/10 border border-success/20 text-success text-[10px] font-bold tracking-widest uppercase">
            <Link size={12} /> Blockchain Immutable
          </div>
        )}
      </div>

      <SealInspection key={shipment.id} trackingNumber={shipment.id} canEdit={canEdit} />

      {shipment.forensicFindings && (
        <>
          <p className="text-[10px] text-textMuted uppercase font-bold tracking-widest">Sample findings (demo data)</p>

          <div className="glass-panel p-4 sm:p-8 rounded-3xl border-danger/20 relative overflow-hidden">
            {/* Futuristic Terminal Scanlines */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]"></div>
        
            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-2 font-mono text-xs text-primary mb-4">
                <span className="opacity-50">[SYSTEM_PROMPT]</span>
                <span className="animate-pulse">Analyzing {shipment.type} Behavioral DNA for {shipment.id}...</span>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-danger flex items-center gap-2">
                  [CRITICAL INCIDENT] {shipment.anomalyType} detected.
                </h3>
                <p className="text-textMuted leading-relaxed font-medium">
                  {shipment.reasoning} The shipment's behavioral fingerprint deviated significantly from the learned baseline during transit from <span className="text-white">{shipment.origin}</span>.
                </p>
              </div>

              <div className="pt-6 border-t border-white/5 space-y-2">
                <p className="text-[10px] text-textMuted uppercase font-bold tracking-widest mb-1">Cryptographic Signature (SHA-256)</p>
                <div className="font-mono text-[11px] p-3 rounded-lg bg-black/40 border border-white/5 text-primary break-all">
                  {shipment.blockchainHash}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 xl:gap-8">
            {shipment.forensicFindings.map((finding, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.2 }}
                className="glass-panel p-6 rounded-2xl space-y-6 hover:border-white/10 transition-colors"
              >
                <div className="flex items-center gap-3 pb-4 border-b border-white/5">
                  <div className={`p-2.5 rounded-xl ${finding.status === 'critical' ? 'bg-danger/10 text-danger' : 'bg-warning/10 text-warning'}`}>
                    {finding.title.includes('Vision') ? <Eye size={20} /> : <FileText size={20} />}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-widest text-textMuted">{finding.title}</h4>
                    <p className="font-bold">{finding.result}</p>
                  </div>
                </div>
            
                <div className="space-y-4">
                  <p className="text-xs text-textMuted italic leading-relaxed">
                    "{finding.detail}"
                  </p>
                  <div className="flex items-center gap-2 text-xs font-bold text-success">
                    <CheckCircle2 size={14} /> AI Verification Confirmed
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}

      <div className="flex justify-center pt-8">
        <button onClick={exportDossier} className="px-8 py-3 rounded-full bg-primary hover:bg-primary/80 text-white font-bold text-sm transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)]">
          EXPORT FORENSIC DOSSIER
        </button>
      </div>
    </motion.div>
  );
}
