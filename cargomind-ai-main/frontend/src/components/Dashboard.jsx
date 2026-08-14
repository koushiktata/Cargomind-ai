import React from 'react';
import { motion } from 'framer-motion';
import { Activity, AlertTriangle, GitCommit, Search, CheckCircle2, Box, TrendingUp } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import PredictiveRouting from './PredictiveRouting';
import { MOCK_SHIPMENTS } from '../shipmentData';

export default function Dashboard({ onSelectShipment }) {
  const stats = [
    { label: 'Fleet Trust Score', value: '96.4%', icon: Activity, trend: '+0.2%', color: 'text-success' },
    { label: 'Active Tampering Alerts', value: '2', icon: AlertTriangle, trend: 'Critical', color: 'text-danger' },
    { label: 'Behavioral Anomalies', value: '14', icon: GitCommit, trend: 'Detected', color: 'text-warning' },
  ];

  const data = [
    { time: '00:00', score: 96 },
    { time: '04:00', score: 95 },
    { time: '08:00', score: 96 },
    { time: '12:00', score: 84 },
    { time: '16:00', score: 82 },
    { time: '20:00', score: 86 },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8 pb-12"
    >
      {/* Top Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-textMuted text-xs font-semibold uppercase tracking-wider mb-1">{stat.label}</p>
                <h3 className="text-3xl font-bold">{stat.value}</h3>
              </div>
              <div className={`p-3 rounded-xl bg-white/5 ${stat.color}`}>
                <stat.icon size={20} />
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className={stat.color}>{stat.trend}</span>
              <span className="text-textMuted text-[10px]">from yesterday</span>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/5 to-transparent -mr-16 -mt-16 rounded-full group-hover:scale-110 transition-transform duration-500"></div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart Area */}
        <div className="lg:col-span-2 space-y-8">
          <div className="glass-panel p-6 rounded-3xl h-[450px]">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-bold">Global Fleet Trust Index</h3>
              <div className="flex gap-2">
                {['1H', '4H', '1D', '1W'].map(t => (
                  <button key={t} className="px-3 py-1 rounded-lg text-[10px] font-bold border border-white/5 hover:bg-white/5 transition-colors">{t}</button>
                ))}
              </div>
            </div>
            <div className="h-full pb-12">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="time" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                  <YAxis domain={[80, 100]} stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#12151C', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff', fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="score" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <PredictiveRouting />
        </div>

        {/* Live Shipment Feed */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-3xl h-full">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <Box size={20} className="text-primary" />
              Test Bench: Product Showcase
            </h3>
            <p className="text-xs text-textMuted mb-6 italic">Click any shipment below to test the Universal Behavioral Intelligence engine on different product categories.</p>
            <div className="space-y-4">
              {MOCK_SHIPMENTS.map((shp) => (
                <button 
                  key={shp.id}
                  onClick={() => onSelectShipment(shp)}
                  className="w-full text-left glass-panel p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-primary/30 hover:bg-white/10 transition-all group"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-bold text-primary tracking-widest">{shp.id}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${shp.status === 'Critical' ? 'bg-danger/20 text-danger' : 'bg-warning/20 text-warning'}`}>
                      {shp.status}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold group-hover:text-primary transition-colors">{shp.type}</h4>
                  <p className="text-[10px] text-textMuted mt-1 mb-3">{shp.category} • {shp.origin} → {shp.destination}</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${shp.trustScore > 90 ? 'bg-success' : 'bg-warning'}`} 
                        style={{ width: `${shp.trustScore}%` }}
                      ></div>
                    </div>
                    <span className="text-[10px] font-bold">{shp.trustScore}%</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
