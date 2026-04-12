import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Filter, User, Building2, CheckCircle2, XCircle, Briefcase, DollarSign, Users } from 'lucide-react';
import { getStatusColor, getCompany, StatCard, CompanyModal } from './utils';

// ─── DASHBOARD VIEW ───
export function DashboardView({ companies, opportunities, users, prospects, onNavigateToCRM }) {
  const wonOpps  = opportunities.filter(o => o.stage === 'Cerrada ganada');
  const lostOpps = opportunities.filter(o => o.stage === 'Cerrada perdida');
  const wonAmount  = wonOpps.reduce((s, o)  => s + Number(o.value || 0), 0);
  const lostAmount = lostOpps.reduce((s, o) => s + Number(o.value || 0), 0);
  const companiesInProspecting = companies.filter(c => c.status === 'Prospecto').length;

  const userBreakdown = users.map(user => {
    const userWon = wonOpps.filter(o => { const c = companies.find(x => x.id === o.companyId); return c && c.assignedTo === user; });
    return { user, count: userWon.length, amount: userWon.reduce((s, o) => s + Number(o.value || 0), 0) };
  });

  const openProspects = prospects.filter(p => p.stage !== 'Cerrado Abandonado' && p.stage !== 'Convertido');
  const prospectsByAdvisor = users.map(user => ({
    user,
    count: openProspects.filter(p => { const c = companies.find(x => x.id === p.companyId); return c && c.assignedTo === user; }).length,
  })).sort((a, b) => b.count - a.count);

  const oldestProspects = [...openProspects]
    .map(p => {
      const comp = companies.find(c => c.id === p.companyId);
      const days = p.lastStageChangeDate ? Math.floor(Math.abs(Date.now() - new Date(p.lastStageChangeDate)) / 86400000) : 0;
      return { ...p, companyName: comp?.name, assignedTo: comp?.assignedTo, days };
    })
    .sort((a, b) => b.days - a.days).slice(0, 5);

  const openOpps = opportunities.filter(o => o.stage !== 'Cerrada ganada' && o.stage !== 'Cerrada perdida');
  const pipelineVolume = openOpps.reduce((s, o) => s + Number(o.value || 0), 0);
  const daysToClose = openOpps.map(o => o.closeDate ? Math.floor((new Date(o.closeDate) - Date.now()) / 86400000) : 0).filter(d => d >= 0);
  const avgDaysToClose = daysToClose.length ? Math.floor(daysToClose.reduce((a, b) => a + b, 0) / daysToClose.length) : 0;
  const top10Opps = [...openOpps].sort((a, b) => Number(b.value || 0) - Number(a.value || 0)).slice(0, 10)
    .map(o => { const comp = companies.find(c => c.id === o.companyId); return { ...o, companyName: comp?.name }; });

  return (
    <div className="p-8">
      <h2 className="text-3xl font-bold text-slate-800 mb-8">Dashboard de Rendimiento</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Empresas en Prospección"  value={companiesInProspecting}           icon={<Building2    className="text-blue-500" />} />
        <StatCard title="Oportunidades Totales"     value={opportunities.length}             icon={<Briefcase    className="text-purple-500" />} />
        <StatCard title="Oportunidades Ganadas"     value={wonOpps.length} subtitle={`${lostOpps.length} perdidas`} icon={<CheckCircle2 className="text-green-500" />} />
        <StatCard title="Importe Ganado"            value={`$${wonAmount.toLocaleString()}`}  icon={<DollarSign   className="text-green-600" />} />
        <StatCard title="Importe Perdido"           value={`$${lostAmount.toLocaleString()}`} icon={<XCircle      className="text-red-500" />} />
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8">
        <h3 className="text-xl font-semibold mb-6 border-b pb-2">Desglose de Cuentas Ganadas por Asesor</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead><tr className="bg-slate-50 text-slate-500 text-sm"><th className="p-4 font-semibold">Asesor</th><th className="p-4 font-semibold">Cuentas Ganadas</th><th className="p-4 font-semibold">Importe Total</th></tr></thead>
            <tbody>{userBreakdown.map((row, i) => (
              <tr key={i} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="p-4 font-medium">{row.user}</td><td className="p-4">{row.count}</td><td className="p-4 font-bold text-green-600">${row.amount.toLocaleString()}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-xl font-semibold mb-6 border-b pb-2 flex items-center gap-2"><Users className="text-blue-500" size={20} /> Análisis de Prospectos</h3>
          <h4 className="font-semibold text-sm text-slate-700 mb-3">Prospectos Abiertos por Asesor</h4>
          <div className="overflow-x-auto mb-8 border border-slate-100 rounded-lg">
            <table className="w-full text-left border-collapse">
              <thead><tr className="bg-slate-50 text-slate-500 text-xs"><th className="p-3 font-semibold">Asesor</th><th className="p-3 font-semibold">Abiertos</th></tr></thead>
              <tbody>
                {prospectsByAdvisor.map((row, i) => <tr key={i} className="border-b border-slate-100 hover:bg-slate-50"><td className="p-3 font-medium text-sm">{row.user}</td><td className="p-3 text-sm">{row.count}</td></tr>)}
                {prospectsByAdvisor.length === 0 && <tr><td colSpan="2" className="p-3 text-center text-sm text-slate-500">Sin prospectos.</td></tr>}
              </tbody>
            </table>
          </div>
          <h4 className="font-semibold text-sm text-slate-700 mb-3">Prospectos más antiguos (Estancados)</h4>
          <div className="overflow-x-auto border border-slate-100 rounded-lg">
            <table className="w-full text-left border-collapse">
              <thead><tr className="bg-slate-50 text-slate-500 text-xs"><th className="p-3 font-semibold">Empresa</th><th className="p-3 font-semibold">Asesor</th><th className="p-3 font-semibold text-right">Días en etapa</th></tr></thead>
              <tbody>
                {oldestProspects.map((p, i) => (
                  <tr key={i} onClick={() => onNavigateToCRM('prospect', p.id)} className="border-b border-slate-100 hover:bg-blue-50 cursor-pointer group">
                    <td className="p-3 font-medium text-sm text-blue-600 group-hover:underline">{p.companyName}</td>
                    <td className="p-3 text-sm">{p.assignedTo || '-'}</td>
                    <td className="p-3 text-sm font-bold text-orange-500 text-right">{p.days} días</td>
                  </tr>
                ))}
                {oldestProspects.length === 0 && <tr><td colSpan="3" className="p-3 text-center text-sm text-slate-500">Sin prospectos.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-xl font-semibold mb-6 border-b pb-2 flex items-center gap-2"><Briefcase className="text-purple-500" size={20} /> Análisis de Pipeline</h3>
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 text-center"><p className="text-[11px] uppercase text-slate-500 font-semibold mb-1">Oport. Abiertas</p><p className="text-2xl font-bold text-slate-800">{openOpps.length}</p></div>
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 text-center"><p className="text-[11px] uppercase text-slate-500 font-semibold mb-1">Volumen Total</p><p className="text-lg font-bold text-green-600">${pipelineVolume.toLocaleString()}</p></div>
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 text-center"><p className="text-[11px] uppercase text-slate-500 font-semibold mb-1">Días Prom. Cierre</p><p className="text-2xl font-bold text-blue-600">{avgDaysToClose}</p></div>
          </div>
          <h4 className="font-semibold text-sm text-slate-700 mb-3">Top 10 Oportunidades (Por Volumen)</h4>
          <div className="overflow-x-auto border border-slate-100 rounded-lg">
            <table className="w-full text-left border-collapse">
              <thead><tr className="bg-slate-50 text-slate-500 text-xs"><th className="p-3 font-semibold">Oportunidad</th><th className="p-3 font-semibold">Empresa</th><th className="p-3 font-semibold text-right">Valor</th></tr></thead>
              <tbody>
                {top10Opps.map((o, i) => (
                  <tr key={i} onClick={() => onNavigateToCRM('opportunity', o.id)} className="border-b border-slate-100 hover:bg-blue-50 cursor-pointer group">
                    <td className="p-3 font-medium text-sm text-blue-600 group-hover:underline">{o.name}</td>
                    <td className="p-3 text-sm">{o.companyName}</td>
                    <td className="p-3 font-bold text-sm text-green-600 text-right">${Number(o.value || 0).toLocaleString()}</td>
                  </tr>
                ))}
                {top10Opps.length === 0 && <tr><td colSpan="3" className="p-3 text-center text-sm text-slate-500">Sin oportunidades.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── MAP VIEW ─── Fix 3: selectedCompanyId · Fix 4: cleanup + sin dep en getStatusColor ───
export function MapView({ companies, setCompanies, prospects, setProspects, users }) {
  const [selectedCompanyId, setSelectedCompanyId] = useState(null);
  const [filterStatus,  setFilterStatus]  = useState('Todos');
  const [filterAdvisor, setFilterAdvisor] = useState('Todos');
  const mapRef      = useRef(null);
  const mapInstance = useRef(null);
  const markersRef  = useRef([]);

  // FIX 3: deriva el objeto siempre desde companies (nunca desincronizado)
  const selectedPin = useMemo(
    () => selectedCompanyId ? companies.find(c => c.id === selectedCompanyId) ?? null : null,
    [companies, selectedCompanyId]
  );

  const filteredCompanies = useMemo(() => companies.filter(c => {
    const matchStatus  = filterStatus  === 'Todos' || c.status === filterStatus;
    const matchAdvisor = filterAdvisor === 'Todos' || (filterAdvisor === 'Sin asignar' ? !c.assignedTo : c.assignedTo === filterAdvisor);
    return matchStatus && matchAdvisor;
  }), [companies, filterStatus, filterAdvisor]);

  // FIX 3: simplificado — no hay doble copia de estado
  const updateCompanyData = (field, value) => {
    if (!selectedCompanyId) return;
    setCompanies(prev => prev.map(c => c.id === selectedCompanyId ? { ...c, [field]: value } : c));
  };

  const handleAddProspect = () => {
    if (!selectedPin?.assignedTo) return;
    setProspects(prev => prev.find(p => p.companyId === selectedPin.id)
      ? prev
      : [...prev, { id: Date.now(), companyId: selectedPin.id, stage: 'En tramite', reasonAbandoned: '', lastStageChangeDate: new Date().toISOString(), activities: [] }]
    );
  };

  // FIX 4a: cleanup del mapa solo al desmontar el componente
  useEffect(() => {
    return () => {
      if (mapInstance.current) { mapInstance.current.remove(); mapInstance.current = null; }
    };
  }, []);

  // FIX 4b: actualiza marcadores cuando cambia filteredCompanies
  // getStatusColor ya NO es necesaria como dependencia (es función de módulo)
  useEffect(() => {
    let isMounted = true;

    const renderMarkers = () => {
      if (!isMounted || !mapInstance.current || !window.L) return;
      markersRef.current.forEach(m => m.remove());
      markersRef.current = [];
      filteredCompanies.forEach(company => {
        if (!company.lat || !company.lng) return;
        const iconHtml = `<div class="w-6 h-6 rounded-full border-2 border-white shadow-lg flex items-center justify-center transform transition-transform hover:scale-110 ${getStatusColor(company.status)}">${company.status === 'Cliente' ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>' : ''}</div>`;
        const icon   = window.L.divIcon({ className: 'bg-transparent', html: iconHtml, iconSize: [24, 24], iconAnchor: [12, 12] });
        const marker = window.L.marker([company.lat, company.lng], { icon }).addTo(mapInstance.current);
        marker.on('click', () => { setSelectedCompanyId(company.id); mapInstance.current.setView([company.lat, company.lng], 14, { animate: true }); });
        markersRef.current.push(marker);
      });
    };

    const initMap = () => {
      if (!isMounted || !mapRef.current || !window.L) return;
      if (!mapInstance.current) {
        mapInstance.current = window.L.map(mapRef.current, { zoomControl: false }).setView([28.6400, -106.0850], 13);
        window.L.control.zoom({ position: 'bottomright' }).addTo(mapInstance.current);
        window.L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { attribution: '&copy; OpenStreetMap contributors' }).addTo(mapInstance.current);
      }
      renderMarkers();
    };

    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link'); link.id = 'leaflet-css'; link.rel = 'stylesheet'; link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(link);
    }
    if (!document.getElementById('leaflet-js')) {
      const script = document.createElement('script'); script.id = 'leaflet-js'; script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; script.onload = initMap; document.head.appendChild(script);
    } else if (window.L) { initMap(); }

    return () => {
      isMounted = false;
      markersRef.current.forEach(m => m.remove());
      markersRef.current = [];
    };
  }, [filteredCompanies]); // ← getStatusColor eliminado de las deps

  return (
    <div className="h-full flex flex-col p-8 relative">
      <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-6 gap-4">
        <div><h2 className="text-3xl font-bold text-slate-800">Mapa Geográfico</h2><p className="text-slate-500">Visualización de cobertura y estatus.</p></div>
        <div className="flex flex-col items-end gap-3">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-sm font-semibold text-slate-600 flex items-center gap-1"><User size={16} /> Asesor:</label>
              <select className="p-1.5 border border-slate-300 rounded-lg text-sm bg-white" value={filterAdvisor} onChange={e => { setFilterAdvisor(e.target.value); setSelectedCompanyId(null); }}>
                <option value="Todos">Todos los asesores</option>
                {users.map(u => <option key={u} value={u}>{u}</option>)}
                <option value="Sin asignar">Sin asignar</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-semibold text-slate-600 flex items-center gap-1"><Filter size={16} /> Estatus:</label>
              <select className="p-1.5 border border-slate-300 rounded-lg text-sm bg-white" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setSelectedCompanyId(null); }}>
                <option value="Todos">Todos los estatus</option>
                <option value="No identificada">No identificada</option>
                <option value="Cliente">Cliente</option>
                <option value="Prospecto">Prospecto</option>
                <option value="No aplica">No aplica</option>
                <option value="No existe">No existe</option>
              </select>
            </div>
          </div>
          <div className="flex flex-wrap gap-4 text-xs font-medium bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-sm">
            <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-gray-400"></span> No Identificada</div>
            <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-green-500"></span> Cliente</div>
            <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-blue-500"></span> Prospecto</div>
            <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-orange-500"></span> No Aplica</div>
          </div>
        </div>
      </div>
      <div className="flex-1 bg-slate-200 rounded-xl border-2 border-slate-200 relative overflow-hidden shadow-inner">
        <div ref={mapRef} className="absolute inset-0 z-0"></div>
      </div>
      {selectedPin && (
        <CompanyModal company={selectedPin} onClose={() => setSelectedCompanyId(null)} onUpdateField={updateCompanyData} onAddProspect={handleAddProspect} users={users} prospects={prospects} />
      )}
    </div>
  );
}

// ─── DATABASE VIEW ─── Fix 3: selectedCompanyId ───
export function DatabaseView({ companies, setCompanies, prospects, setProspects, users }) {
  const [filterUser,   setFilterUser]   = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedCompanyId, setSelectedCompanyId] = useState(null);

  // FIX 3: objeto derivado del array canónico
  const selectedCompany = useMemo(
    () => selectedCompanyId ? companies.find(c => c.id === selectedCompanyId) ?? null : null,
    [companies, selectedCompanyId]
  );

  const filteredCompanies = companies.filter(c =>
    (!filterUser   || c.assignedTo === filterUser) &&
    (!filterStatus || c.status     === filterStatus)
  );

  const updateCompanyData = (field, value) => {
    if (!selectedCompanyId) return;
    setCompanies(prev => prev.map(c => c.id === selectedCompanyId ? { ...c, [field]: value } : c));
  };

  const handleAddProspect = () => {
    if (!selectedCompany?.assignedTo) return;
    setProspects(prev => prev.find(p => p.companyId === selectedCompany.id)
      ? prev
      : [...prev, { id: Date.now(), companyId: selectedCompany.id, stage: 'En tramite', reasonAbandoned: '', lastStageChangeDate: new Date().toISOString(), activities: [] }]
    );
  };

  return (
    <div className="p-8 h-full flex flex-col">
      <h2 className="text-3xl font-bold text-slate-800 mb-6 flex-shrink-0">Base de Datos de Empresas</h2>
      <div className="flex gap-4 mb-6 bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex-shrink-0">
        <div className="flex-1">
          <label className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1 mb-1"><Filter size={14} /> Asesor</label>
          <select className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" value={filterUser} onChange={e => setFilterUser(e.target.value)}>
            <option value="">Todos los asesores</option>
            {users.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
        <div className="flex-1">
          <label className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1 mb-1"><Filter size={14} /> Estatus</label>
          <select className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">Todos los estatus</option>
            <option value="No identificada">No identificada</option>
            <option value="Cliente">Cliente</option>
            <option value="Prospecto">Prospecto</option>
            <option value="No aplica">No aplica</option>
            <option value="No existe">No existe</option>
          </select>
        </div>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex-1 flex flex-col">
        <div className="overflow-y-auto flex-1">
          <table className="w-full text-left border-collapse relative">
            <thead className="sticky top-0 bg-slate-50 z-10 shadow-sm">
              <tr className="border-b border-slate-200 text-sm text-slate-500">
                <th className="p-4 font-semibold">Empresa</th><th className="p-4 font-semibold">Dirección</th><th className="p-4 font-semibold">Contacto</th><th className="p-4 font-semibold">Asesor</th><th className="p-4 font-semibold">Estatus</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filteredCompanies.map(c => (
                <tr key={c.id} className="border-b border-slate-100 hover:bg-blue-50 cursor-pointer transition-colors group" onClick={() => setSelectedCompanyId(c.id)}>
                  <td className="p-4 font-medium text-blue-600 group-hover:underline">{c.name}</td>
                  <td className="p-4 text-slate-600">{c.address}</td>
                  <td className="p-4 text-slate-600">{c.contactName ? <div><p>{c.contactName}</p><p className="text-xs text-slate-400">{c.contactPhone}</p></div> : '-'}</td>
                  <td className="p-4 text-slate-600">{c.assignedTo || '-'}</td>
                  <td className="p-4"><span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium text-white shadow-sm ${getStatusColor(c.status)}`}>{c.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {selectedCompany && (
        <CompanyModal company={selectedCompany} onClose={() => setSelectedCompanyId(null)} onUpdateField={updateCompanyData} onAddProspect={handleAddProspect} users={users} prospects={prospects} />
      )}
    </div>
  );
}
