import React, { useState } from 'react';
import { Box, ShieldAlert, Activity, GitCommit, Search, Menu, Fingerprint, Map, BarChart2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import Dashboard from './components/Dashboard';
import ShipmentDetails from './components/ShipmentDetails';
import InvestigationCenter from './components/InvestigationCenter';
import ReplayTimeline from './components/ReplayTimeline';
import Analytics from './components/Analytics';
import CargoCopilot from './components/CargoCopilot';
import IoTSimulator from './components/IoTSimulator';
import { MOCK_SHIPMENTS } from './shipmentData';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedShipment, setSelectedShipment] = useState(MOCK_SHIPMENTS[0]);

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      const query = searchQuery.toUpperCase();
      const found = MOCK_SHIPMENTS.find(s => s.id.includes(query));
      
      if (found) {
        setSelectedShipment(found);
        setActiveTab('investigation');
        setSearchQuery('');
      } else {
        alert("Shipment not found in active global ledger.");
      }
    }
  };

  const selectShipment = (shipment) => {
    setSelectedShipment(shipment);
    setActiveTab('details');
  };

  const renderContent = () => {
    const props = { shipment: selectedShipment, onSelectShipment: selectShipment };
    switch (activeTab) {
      case 'dashboard': return <Dashboard key="dashboard" {...props} />;
      case 'details': return <ShipmentDetails key="details" {...props} />;
      case 'investigation': return <InvestigationCenter key="investigation" {...props} />;
      case 'timeline': return <ReplayTimeline key="timeline" {...props} />;
      case 'analytics': return <Analytics key="analytics" {...props} />;
      default: return <Dashboard key="dashboard" {...props} />;
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Command Center', icon: Activity },
    { id: 'details', label: 'Shipment Details', icon: Box },
    { id: 'investigation', label: 'AI Investigation', icon: ShieldAlert },
    { id: 'timeline', label: 'Cargo Replay', icon: Map },
    { id: 'analytics', label: 'Fleet Analytics', icon: BarChart2 },
  ];

  return (
    <div className="flex h-screen bg-background text-textMain font-sans overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-white/5 bg-panel/30 flex flex-col z-20">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-purple-600 shadow-[0_0_15px_rgba(59,130,246,0.5)] flex items-center justify-center">
            <Fingerprint size={20} className="text-white" />
          </div>
          <span className="font-bold text-xl tracking-wide">CargoMind AI</span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === item.id
                  ? 'bg-primary/10 text-primary border-l-2 border-primary'
                  : 'text-textMuted hover:bg-white/5 hover:text-white'
              }`}
            >
              <item.icon size={18} />
              <span className="font-medium text-sm">{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Background Gradients for Futuristic Look */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[100px] pointer-events-none"></div>

        {/* Top Header */}
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-background/50 backdrop-blur-md sticky top-0 z-10">
          <div>
            <h1 className="text-2xl font-bold text-gradient">
              {navItems.find(n => n.id === activeTab)?.label}
            </h1>
            <p className="text-xs text-textMuted mt-1 tracking-wider uppercase">Global Trade Trust Monitor</p>
          </div>
          <div className="flex items-center gap-4">
            {/* Search Bar */}
            <div className="relative w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted" size={18} />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearch}
                placeholder="Search shipment ID (e.g., SHP-8924)..." 
                className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-primary/50 transition-colors"
              />
              {searchQuery && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-textMuted border border-white/10 px-1.5 py-0.5 rounded bg-black/50">ENTER</div>
              )}
            </div>
            <div className="w-10 h-10 rounded-full border border-white/10 bg-panelHighlight flex items-center justify-center cursor-pointer hover:bg-white/5 transition-colors">
              <Menu size={18} className="text-textMuted hover:text-white transition-colors" />
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <div className="p-8 overflow-y-auto flex-1 relative z-10">
          <AnimatePresence mode="wait">
            {renderContent()}
          </AnimatePresence>
        </div>
      </main>
      
      {/* Global AI Copilot */}
      <CargoCopilot />
      
      {/* Hackathon Demo IoT Simulator */}
      <IoTSimulator />
    </div>
  );
}
