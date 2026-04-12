import React, { useState } from 'react';
import { LayoutDashboard, Map as MapIcon, Database, Users, Building2 } from 'lucide-react';
import { INITIAL_USERS, INITIAL_COMPANIES, INITIAL_PROSPECTS, INITIAL_OPPORTUNITIES, NavItem } from './utils';
import { DashboardView, MapView, DatabaseView } from './MainViews';
import { CRMView } from './AccountViews';

// FIX 1: getStatusColor y getCompany ya NO están aquí — viven en utils.jsx como funciones de módulo

export default function App() {
  const [currentView,         setCurrentView]         = useState('dashboard');
  const [dashboardLink,       setDashboardLink]       = useState(null);
  const [users]                                       = useState(INITIAL_USERS);
  const [companies,           setCompanies]           = useState(INITIAL_COMPANIES);
  const [prospects,           setProspects]           = useState(INITIAL_PROSPECTS);
  const [opportunities,       setOpportunities]       = useState(INITIAL_OPPORTUNITIES);
  const [selectedUserFilter,  setSelectedUserFilter]  = useState('Todos');

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800 font-sans">
      {/* Sidebar */}
      <nav className="w-64 bg-slate-900 text-white flex flex-col shadow-xl z-20 shrink-0">
        <div className="p-6">
          <h1 className="text-2xl font-bold tracking-tight text-blue-400 flex items-center gap-2">
            <Building2 size={28} /> Gera CRM
          </h1>
          <p className="text-slate-400 text-xs mt-1">Gestión de Ventas</p>
        </div>
        <div className="flex-1 px-4 space-y-2">
          <NavItem active={currentView === 'dashboard'} onClick={() => setCurrentView('dashboard')} icon={<LayoutDashboard size={20} />} label="Dashboard" />
          <NavItem active={currentView === 'map'}       onClick={() => setCurrentView('map')}       icon={<MapIcon         size={20} />} label="Mapa" />
          <NavItem active={currentView === 'database'}  onClick={() => setCurrentView('database')}  icon={<Database        size={20} />} label="Base de Datos" />
          <NavItem active={currentView === 'crm'}       onClick={() => setCurrentView('crm')}       icon={<Users           size={20} />} label="CRM" />
        </div>
        <div className="p-4 bg-slate-800 m-4 rounded-lg">
          <label className="text-xs text-slate-400 uppercase font-bold mb-2 block">Asesor Activo (Simulación)</label>
          <select
            className="w-full bg-slate-700 border-none rounded p-2 text-sm text-white focus:ring-2 focus:ring-blue-500"
            value={selectedUserFilter}
            onChange={e => setSelectedUserFilter(e.target.value)}
          >
            <option value="Todos">Todos (Admin)</option>
            {users.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
      </nav>

      <main className="flex-1 overflow-y-auto">
        {currentView === 'dashboard' && (
          <DashboardView
            companies={companies} opportunities={opportunities} users={users} prospects={prospects}
            onNavigateToCRM={(type, id) => { setSelectedUserFilter('Todos'); setDashboardLink({ type, id }); setCurrentView('crm'); }}
          />
        )}
        {currentView === 'map' && (
          <MapView companies={companies} setCompanies={setCompanies} prospects={prospects} setProspects={setProspects} users={users} />
        )}
        {currentView === 'database' && (
          <DatabaseView companies={companies} setCompanies={setCompanies} prospects={prospects} setProspects={setProspects} users={users} />
        )}
        {currentView === 'crm' && (
          <CRMView
            companies={companies} setCompanies={setCompanies}
            prospects={prospects} setProspects={setProspects}
            opportunities={opportunities} setOpportunities={setOpportunities}
            selectedUserFilter={selectedUserFilter} users={users}
            dashboardLink={dashboardLink} setDashboardLink={setDashboardLink}
          />
        )}
      </main>
    </div>
  );
}
