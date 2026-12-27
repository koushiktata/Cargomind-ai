import { useState, useEffect, lazy, Suspense } from 'react';
import { Box, ShieldAlert, Activity, Search, LogOut, Fingerprint, Map, Users as UsersIcon } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';

import Dashboard from './components/Dashboard';
import InvestigationCenter from './components/InvestigationCenter';
import ReplayTimeline from './components/ReplayTimeline';
import CargoCopilot from './components/CargoCopilot';
import IoTSimulator from './components/IoTSimulator';
import Users from './components/Users';
import { MOCK_SHIPMENTS } from './shipmentData';
import { aiService, signOut } from './services/api';

// The 3D viewer is most of the app's size, so it loads only when this page opens
const ShipmentDetails = lazy(() => import('./components/ShipmentDetails'));

// A shipment saved in the backend has no sensor data or sample findings
const fromRecord = (record) => ({
  id: record.tracking_number,
  type: record.content_type,
  origin: record.origin,
  destination: record.destination,
  status: 'Registered',
  isRecord: true,
});

export default function App({ user }) {
  // Only hides controls; the backend refuses the request either way
  const canEdit = user.role !== 'viewer';
  const isAdmin = user.role === 'admin';
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedShipment, setSelectedShipment] = useState(MOCK_SHIPMENTS[0]);

  const [records, setRecords] = useState([]);
  const shipments = [...MOCK_SHIPMENTS, ...records];

  useEffect(() => {
    // Without a backend the demo shipments still work
    aiService.listShipments()
      .then((list) => setRecords(list.map(fromRecord)))
      .catch(() => {});
  }, []);

  const addShipment = async (values) => {
    if (MOCK_SHIPMENTS.some((s) => s.id === values.tracking_number)) {
      throw new Error('That tracking number belongs to a demo shipment.');
    }
    const shipment = fromRecord(await aiService.createShipment(values));
    setRecords((list) => [...list, shipment]);
    setSelectedShipment(shipment);
    setActiveTab('investigation');
  };

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      const query = searchQuery.toUpperCase();
      const found = shipments.find(s => s.id === query) || shipments.find(s => s.id.includes(query));
      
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
    // Saved shipments have nothing to show on the sensor page yet
    setActiveTab(shipment.isRecord ? 'investigation' : 'details');
  };

  const renderContent = () => {
    const props = { shipment: selectedShipment, onSelectShipment: selectShipment };
    switch (activeTab) {
      case 'dashboard': return <Dashboard key="dashboard" {...props} shipments={shipments} onAddShipment={canEdit ? addShipment : null} />;
      case 'details': return selectedShipment.isRecord
        ? <p key="details" className="text-textMuted">No sensor data for {selectedShipment.id} yet. Use AI Investigation to inspect its seal.</p>
        : (
          <Suspense key={selectedShipment.id} fallback={<p className="text-textMuted">Loading...</p>}>
            <ShipmentDetails {...props} />
          </Suspense>
        );
      case 'investigation': return <InvestigationCenter key="investigation" {...props} canEdit={canEdit} />;
      case 'users': return <Users key="users" currentUser={user.username} />;
      case 'timeline': return <ReplayTimeline key="timeline" {...props} />;
      default: return <Dashboard key="dashboard" {...props} shipments={shipments} onAddShipment={canEdit ? addShipment : null} />;
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Command Center', icon: Activity },
    { id: 'details', label: 'Shipment Details', icon: Box },
    { id: 'investigation', label: 'AI Investigation', icon: ShieldAlert },
    { id: 'timeline', label: 'Cargo Replay', icon: Map },
    ...(isAdmin ? [{ id: 'users', label: 'Users', icon: UsersIcon }] : []),
  ];

  return (
    <div className="flex h-dvh bg-background text-textMain font-sans overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="w-16 lg:w-64 shrink-0 border-r border-white/5 bg-panel/30 flex flex-col z-20">
        <div className="p-4 lg:p-6 flex items-center justify-center lg:justify-start gap-3">
          <div className="w-8 h-8 shrink-0 rounded-lg bg-gradient-to-br from-primary to-purple-600 shadow-[0_0_15px_rgba(59,130,246,0.5)] flex items-center justify-center">
            <Fingerprint size={20} className="text-white" />
          </div>
          <span className="hidden lg:inline font-bold text-xl tracking-wide">CargoMind AI</span>
        </div>

        <nav className="flex-1 px-2 lg:px-4 py-6 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              aria-label={item.label}
              title={item.label}
              className={`w-full flex items-center justify-center lg:justify-start gap-3 px-3 lg:px-4 py-3 rounded-xl transition-all ${
                activeTab === item.id
                  ? 'bg-primary/10 text-primary border-l-2 border-primary'
                  : 'text-textMuted hover:bg-white/5 hover:text-white'
              }`}
            >
              <item.icon size={18} className="shrink-0" />
              <span className="hidden lg:inline font-medium text-sm">{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 flex flex-col h-full overflow-hidden relative">
        {/* Background Gradients for Futuristic Look */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[100px] pointer-events-none"></div>

        {/* Top Header */}
        <header className="min-h-20 border-b border-white/5 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-8 py-3 bg-background/50 backdrop-blur-md sticky top-0 z-10">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gradient">
              {navItems.find(n => n.id === activeTab)?.label}
            </h1>
            <p className="hidden xl:block text-xs text-textMuted mt-1 tracking-wider uppercase">Global Trade Trust Monitor</p>
          </div>
          <div className="flex flex-1 min-w-52 items-center justify-end gap-3 sm:gap-4">
            {/* Search Bar */}
            <div className="relative flex-1 max-w-96">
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
            <span className="hidden md:inline text-xs text-textMuted whitespace-nowrap">{user.username} · {user.role}</span>
            <button onClick={signOut} aria-label="Sign out" title="Sign out" className="w-10 h-10 shrink-0 rounded-full border border-white/10 bg-panelHighlight flex items-center justify-center hover:bg-white/5 transition-colors">
              <LogOut size={18} className="text-textMuted" />
            </button>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <div className="p-4 pb-20 sm:p-8 sm:pb-24 overflow-y-auto flex-1 relative z-10">
          <AnimatePresence mode="wait">
            {renderContent()}
          </AnimatePresence>
        </div>
      </main>
      
      {/* Global AI Copilot */}
      {canEdit && <CargoCopilot />}
      
      {/* Hackathon Demo IoT Simulator */}
      <IoTSimulator />
    </div>
  );
}
