import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Box, ClipboardCheck, Package } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import AddShipment from './AddShipment';
import { aiService } from '../services/api';

const RISK_STYLES = {
  HIGH: 'bg-danger/20 text-danger',
  MEDIUM: 'bg-warning/20 text-warning',
  LOW: 'bg-success/20 text-success',
};

function ShipmentCard({ shipment, badge, badgeStyle = 'bg-white/10 text-textMuted', onSelect }) {
  return (
    <button
      onClick={() => onSelect(shipment)}
      className="w-full text-left glass-panel p-4 rounded-2xl border border-white/5 hover:border-primary/30 hover:bg-white/10 transition-all group"
    >
      <div className="flex justify-between items-start mb-2">
        <span className="text-[10px] font-bold text-primary tracking-widest">{shipment.id}</span>
        <span className={`text-[10px] px-2 py-0.5 rounded-full ${badgeStyle}`}>{badge}</span>
      </div>
      <h4 className="text-sm font-bold group-hover:text-primary transition-colors">{shipment.type}</h4>
      <p className="text-[10px] text-textMuted mt-1">{shipment.origin} → {shipment.destination}</p>
    </button>
  );
}

export default function Dashboard({ onSelectShipment, shipments, onAddShipment }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    aiService.getStats()
      .then(setStats)
      .catch(() => setError('Could not load dashboard figures. Check that the backend is running.'));
  }, []);

  const counts = stats?.latest_risk_counts;
  const cards = [
    { label: 'Shipments Registered', value: stats?.shipments_registered, icon: Package, color: 'text-primary' },
    {
      label: 'Shipments Inspected', value: stats?.shipments_inspected, icon: ClipboardCheck, color: 'text-success',
      note: stats && `${stats.inspections_run} inspections run`,
    },
    {
      label: 'Flagged For Checking', value: counts && counts.HIGH + counts.MEDIUM, icon: AlertTriangle, color: 'text-danger',
      note: counts && `${counts.HIGH} high, ${counts.MEDIUM} medium`,
    },
  ];
  const saved = shipments.filter((s) => s.isRecord);
  const samples = shipments.filter((s) => !s.isRecord);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-8 pb-12">
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 xl:gap-6">
        {cards.map((card) => (
          <div key={card.label} className="glass-panel p-4 xl:p-6 rounded-2xl">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-textMuted text-xs font-semibold uppercase tracking-wider mb-1">{card.label}</p>
                <h3 className="text-3xl font-bold">{card.value ?? '–'}</h3>
              </div>
              <div className={`p-3 rounded-xl bg-white/5 ${card.color}`}><card.icon size={20} /></div>
            </div>
            <p className="text-xs text-textMuted min-h-4">{card.note}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 xl:gap-8">
        <div className="xl:col-span-2 glass-panel p-4 sm:p-6 rounded-3xl h-[340px] sm:h-[450px] flex flex-col">
          <h3 className="text-lg font-bold mb-6">Inspections by result, last 14 days (UTC)</h3>
          {stats && stats.inspections_run === 0 ? (
            <p className="text-sm text-textMuted m-auto text-center">No inspections yet. Add a shipment, then compare two seal photos on the AI Investigation page.</p>
          ) : (
            <div className="flex-1 min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats?.daily ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: '#12151C', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="LOW" name="Low" stackId="risk" fill="#10B981" />
                  <Bar dataKey="MEDIUM" name="Medium" stackId="risk" fill="#F59E0B" />
                  <Bar dataKey="HIGH" name="High" stackId="risk" fill="#EF4444" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="glass-panel p-4 sm:p-6 rounded-3xl space-y-4">
          <h3 className="text-lg font-bold flex items-center gap-2"><Box size={20} className="text-primary" />Shipments</h3>
          {onAddShipment && <AddShipment onAdd={onAddShipment} />}
          {saved.map((s) => {
            const risk = stats?.latest_risk[s.id];
            return (
              <ShipmentCard
                key={s.id}
                shipment={s}
                onSelect={onSelectShipment}
                badge={risk ? `${risk} RISK` : stats ? 'Not inspected' : 'Saved'}
                badgeStyle={RISK_STYLES[risk]}
              />
            );
          })}
          <p className="text-[10px] text-textMuted uppercase font-bold tracking-widest pt-2">Samples (demo data, not counted as registered)</p>
          {samples.map((s) => <ShipmentCard key={s.id} shipment={s} onSelect={onSelectShipment} badge="Sample" />)}
        </div>
      </div>
    </motion.div>
  );
}
