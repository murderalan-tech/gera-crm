import React, { useState, useMemo, useEffect } from 'react';
import { Search, User, ArrowLeft, ChevronDown, Briefcase, Building2, Plus, Activity, MapPin, Phone } from 'lucide-react';
import { getCompany, getActivityIcon, EditableField, Modal } from './utils';
import { ProspectsList } from './ProspectViews';
import { OpportunitiesList } from './OpportunityViews';

// ─── CRM VIEW ───
export function CRMView({ companies, setCompanies, prospects, setProspects, opportunities, setOpportunities, selectedUserFilter, users, dashboardLink, setDashboardLink }) {
  const [activeTab, setActiveTab] = useState('cuentas');

  useEffect(() => {
    if (dashboardLink?.type === 'prospect')    setActiveTab('prospectos');
    if (dashboardLink?.type === 'opportunity') setActiveTab('oportunidades');
  }, [dashboardLink]);

  return (
    <div className="p-8 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Gestión CRM</h2>
          <p className="text-slate-500">Vista filtrada para: <span className="font-semibold text-blue-600">{selectedUserFilter}</span></p>
        </div>
        <div className="bg-slate-200 p-1 rounded-lg flex gap-1">
          {['prospectos', 'oportunidades', 'cuentas'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`px-6 py-2 rounded-md font-medium text-sm transition-colors ${activeTab === tab ? 'bg-white text-slate-800 shadow' : 'text-slate-600 hover:text-slate-800'}`}>
              {tab === 'prospectos' ? 'Prospectos' : tab === 'oportunidades' ? 'Oportunidades' : 'Cuentas'}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'prospectos' && (
          <ProspectsList prospects={prospects} setProspects={setProspects} companies={companies} setCompanies={setCompanies} opportunities={opportunities} setOpportunities={setOpportunities} selectedUserFilter={selectedUserFilter} dashboardLink={dashboardLink} setDashboardLink={setDashboardLink} />
        )}
        {activeTab === 'oportunidades' && (
          <OpportunitiesList opportunities={opportunities} setOpportunities={setOpportunities} companies={companies} selectedUserFilter={selectedUserFilter} dashboardLink={dashboardLink} setDashboardLink={setDashboardLink} />
        )}
        {activeTab === 'cuentas' && (
          <AccountsList companies={companies} setCompanies={setCompanies} opportunities={opportunities} setOpportunities={setOpportunities} selectedUserFilter={selectedUserFilter} users={users} prospects={prospects} setProspects={setProspects} />
        )}
      </div>
    </div>
  );
}

// ─── ACCOUNTS LIST ───
function AccountsList({ companies, setCompanies, opportunities, setOpportunities, selectedUserFilter, users, prospects, setProspects }) {
  const [activeCompanyId, setActiveCompanyId] = useState(null);
  const [showDetail,      setShowDetail]      = useState(false);
  const [modalType,       setModalType]       = useState(null);
  const [searchTerm,      setSearchTerm]      = useState('');
  // FIX 2: campo unificado como `description`
  const [newActivity, setNewActivity] = useState({ type: 'Visita', date: '', description: '' });

  // FIX 3: objeto derivado del array canónico
  const activeCompany = useMemo(
    () => activeCompanyId ? companies.find(c => c.id === activeCompanyId) ?? null : null,
    [companies, activeCompanyId]
  );

  const filteredCompanies = useMemo(() => {
    const ids = new Set(opportunities.map(o => o.companyId));
    return companies.filter(c =>
      ids.has(c.id) &&
      (selectedUserFilter === 'Todos' || c.assignedTo === selectedUserFilter) &&
      (!searchTerm || c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.contactName?.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [companies, opportunities, selectedUserFilter, searchTerm]);

  // FIX 3: simplificado — no hay doble copia de estado
  const updateCompanyData = (field, value) => {
    if (!activeCompanyId) return;
    setCompanies(prev => prev.map(c => c.id === activeCompanyId ? { ...c, [field]: value } : c));
  };

  const confirmActivity = () => {
    if (!activeCompanyId) return;
    setCompanies(prev => prev.map(c => c.id === activeCompanyId ? { ...c, activities: [...(c.activities || []), newActivity] } : c));
    setModalType(null);
  };

  if (showDetail && activeCompany) {
    return (
      <>
        <AccountDetailView
          company={activeCompany}
          onBack={() => { setShowDetail(false); setActiveCompanyId(null); }}
          onUpdateField={updateCompanyData}
          onAddActivity={() => { setNewActivity({ type: 'Visita', date: new Date().toISOString().split('T')[0], description: '' }); setModalType('visit'); }}
          opportunities={opportunities}
          setOpportunities={setOpportunities}
        />
        {/* FIX 2: usa `description` en lugar de `comments` */}
        {modalType === 'visit' && (
          <Modal title="Registrar Actividad" onClose={() => setModalType(null)}>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-500">Tipo de actividad</label>
                <select className="w-full border rounded p-2 mt-1 bg-white" value={newActivity.type} onChange={e => setNewActivity({ ...newActivity, type: e.target.value })}>
                  <option value="Visita">Visita</option><option value="Reunión">Reunión</option><option value="Email">Email</option><option value="Cotización">Cotización</option><option value="Otro">Otro</option>
                </select>
              </div>
              <div><label className="text-xs font-semibold text-slate-500">Fecha</label><input type="date" className="w-full border rounded p-2 mt-1" value={newActivity.date} onChange={e => setNewActivity({ ...newActivity, date: e.target.value })} /></div>
              <div><label className="text-xs font-semibold text-slate-500">Descripción</label><textarea className="w-full border rounded p-2 mt-1" rows="3" placeholder="Detalles..." value={newActivity.description} onChange={e => setNewActivity({ ...newActivity, description: e.target.value })}></textarea></div>
              <button onClick={confirmActivity} disabled={!newActivity.date || !newActivity.description} className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium disabled:opacity-50">Guardar Actividad</button>
            </div>
          </Modal>
        )}
      </>
    );
  }

  return (
    <div className="pb-10 h-full flex flex-col">
      <div className="mb-4 relative shrink-0">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
        <input type="text" placeholder="Buscar cuenta..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm w-full md:w-80 outline-none focus:border-blue-500" />
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex-1 flex flex-col">
        <div className="overflow-y-auto flex-1">
          <table className="w-full text-left border-collapse relative">
            <thead className="sticky top-0 bg-slate-50 z-10 shadow-sm">
              <tr className="border-b border-slate-200 text-sm text-slate-500">
                <th className="p-4 font-semibold">Empresa</th><th className="p-4 font-semibold">Dirección</th><th className="p-4 font-semibold">Contacto</th><th className="p-4 font-semibold">Asesor</th><th className="p-4 font-semibold">Teléfono</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filteredCompanies.map(c => (
                <tr key={c.id} className="border-b border-slate-100 hover:bg-blue-50 cursor-pointer group" onClick={() => { setActiveCompanyId(c.id); setShowDetail(true); }}>
                  <td className="p-4 font-medium text-blue-600 group-hover:underline">{c.name}</td>
                  <td className="p-4 text-slate-600">{c.address}</td>
                  <td className="p-4 text-slate-600">{c.contactName ? <div><p>{c.contactName}</p><p className="text-xs text-slate-400">{c.contactRole}</p></div> : '-'}</td>
                  <td className="p-4 text-slate-600 flex items-center gap-1"><User size={14} /> {c.assignedTo || '-'}</td>
                  <td className="p-4 text-slate-600">{c.contactPhone || '-'}</td>
                </tr>
              ))}
              {filteredCompanies.length === 0 && <tr><td colSpan="5" className="p-8 text-center text-slate-500">No hay cuentas con oportunidades activas.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── ACCOUNT DETAIL VIEW ─── FIX 5: Botón "Modificar" eliminado (campos ya son editables inline) ───
function AccountDetailView({ company, onBack, onUpdateField, onAddActivity, opportunities, setOpportunities }) {
  const [activeTab,   setActiveTab]   = useState('DETALLES');
  const [showOppModal, setShowOppModal] = useState(false);
  const [newOppData,  setNewOppData]  = useState({ name: '', value: '', closeDate: '', stage: 'Prospecto' });

  const relatedOpps = opportunities?.filter(o => o.companyId === company.id) ?? [];

  const handleSaveOpp = () => {
    setOpportunities(prev => [...prev, {
      id: Date.now(), companyId: company.id, name: newOppData.name, value: newOppData.value,
      margin: 0, annualConsumption: 0, competitor: '', stage: newOppData.stage,
      closeDate: newOppData.closeDate, reasonLost: '', visits: [],
    }]);
    setShowOppModal(false);
    setNewOppData({ name: '', value: '', closeDate: '', stage: 'Prospecto' });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[calc(100vh-140px)]">
      {/* Back button */}
      <button onClick={onBack} className="absolute z-10 top-24 left-8 bg-white border border-slate-200 shadow-sm px-3 py-1.5 rounded-full text-xs font-semibold text-slate-600 flex items-center gap-1 hover:bg-slate-50 transition-colors">
        <ArrowLeft size={14} /> Volver a la lista
      </button>

      {/* Header */}
      <div className="p-5 border-b border-slate-200 bg-white pt-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex gap-3 items-center">
            <div className="bg-indigo-600 p-2 rounded text-white shadow-sm"><Building2 size={24} /></div>
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">Cuenta</p>
              <h2 className="text-xl font-bold text-slate-800 leading-none">{company.name}</h2>
            </div>
          </div>
          {/* FIX 5: botón "Modificar" eliminado — los campos ya son editables inline */}
        </div>
        <div className="flex gap-12 mt-4">
          <div><p className="text-[11px] font-semibold text-slate-500 mb-0.5">Dueño de la cuenta</p><p className="text-sm font-medium text-blue-600 flex items-center gap-1"><User size={14} className="text-slate-400" /> {company.assignedTo || 'Sin Asignar'}</p></div>
          <div><p className="text-[11px] font-semibold text-slate-500 mb-0.5">Ciudad</p><p className="text-sm font-medium text-slate-800">{company.city || '--'}</p></div>
          <div><p className="text-[11px] font-semibold text-slate-500 mb-0.5">Clasificación</p><p className="text-sm font-medium text-slate-800">Cuenta del cliente final</p></div>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-6 border-b border-slate-200 bg-white flex gap-8">
        {['DETALLES', 'RELACIONADO'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`py-3 text-[13px] font-bold border-b-2 transition-colors ${activeTab === tab ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-600 hover:text-slate-800 hover:border-slate-300'}`}>{tab}</button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto flex bg-white">
        {activeTab === 'DETALLES' && (
          <>
            {/* Left column: fields */}
            <div className="w-[65%] p-6 border-r border-slate-200">
              <div className="space-y-6">
                <section>
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 text-sm border-b border-slate-100 pb-2"><ChevronDown size={16} className="text-slate-400" /> Datos de la cuenta</h3>
                  <div className="grid grid-cols-2 gap-x-12 gap-y-1 ml-6">
                    <EditableField label="Dueño de la cuenta" value={company.assignedTo} readOnly />
                    <EditableField label="Clasificación" value="Cuenta del cliente final" readOnly />
                    <EditableField label="Nombre de la cuenta" value={company.name} onChange={v => onUpdateField('name', v)} />
                    <EditableField label="Estatus" value={company.status} readOnly />
                    <EditableField label="Motivo del cambio de estado" value="" onChange={() => {}} />
                    <EditableField label="D - Margen Bruto" value="" onChange={() => {}} />
                  </div>
                </section>
                <section>
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 text-sm border-b border-slate-100 pb-2"><ChevronDown size={16} className="text-slate-400" /> Información general</h3>
                  <div className="grid grid-cols-2 gap-x-12 gap-y-1 ml-6">
                    <EditableField label="Teléfono" value={company.contactPhone} onChange={v => onUpdateField('contactPhone', v)} />
                    <EditableField label="Sitio Web" value={company.website || ''} onChange={v => onUpdateField('website', v)} />
                    <EditableField label="Correo electrónico" value={company.email || ''} onChange={v => onUpdateField('email', v)} />
                  </div>
                </section>
                <section>
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 text-sm border-b border-slate-100 pb-2"><ChevronDown size={16} className="text-slate-400" /> Dirección</h3>
                  <div className="grid grid-cols-2 gap-x-12 gap-y-1 ml-6">
                    <div className="col-span-2"><EditableField label="Dirección" value={company.address} onChange={v => onUpdateField('address', v)} /></div>
                    <EditableField label="Ciudad" value={company.city} onChange={v => onUpdateField('city', v)} />
                    <EditableField label="Estado" value={company.state} onChange={v => onUpdateField('state', v)} />
                  </div>
                </section>
              </div>
            </div>

            {/* Right column: activities */}
            <div className="w-[35%] bg-white p-4">
              <button onClick={onAddActivity} className="w-full bg-white border border-slate-300 text-slate-700 rounded py-2 text-sm font-bold hover:bg-slate-50 flex items-center justify-center gap-2 shadow-sm mb-6"><Plus size={16} /> Nueva Actividad</button>
              <h4 className="font-bold text-sm text-slate-800 flex items-center gap-1 mb-4"><ChevronDown size={16} className="text-slate-400" /> Próximas y Vencidas</h4>
              {company.activities?.length > 0 ? (
                <div className="space-y-4 px-2 mt-4 border-t border-slate-100 pt-6">
                  {company.activities.slice().reverse().map((act, i) => (
                    <div key={i} className="relative pl-6 border-l-2 border-blue-200">
                      <div className="absolute w-3 h-3 bg-blue-500 rounded-full -left-[7px] top-1 border-2 border-white"></div>
                      <div className="flex justify-between items-baseline mb-0.5">
                        <p className="text-xs font-bold text-blue-600">{act.date}</p>
                        <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100 flex items-center gap-1">{getActivityIcon(act.type)} {act.type}</span>
                      </div>
                      {/* FIX 2: renderiza `description` */}
                      <p className="text-sm text-slate-700 bg-slate-50 p-2 rounded border border-slate-100">{act.description}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center border-t border-slate-100">
                  <p className="text-sm font-bold text-slate-700 mb-2">No hay actividades.</p>
                  <p className="text-xs text-slate-500">Empieza registrando una actividad con el botón de arriba.</p>
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'RELACIONADO' && (
          <div className="flex-1 bg-slate-50 p-6">
            <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
              <div className="px-4 py-3 border-b border-slate-200 flex justify-between items-center bg-slate-50 rounded-t-lg">
                <div className="flex items-center gap-2"><div className="bg-orange-500 p-1.5 rounded text-white"><Briefcase size={16} /></div><h3 className="font-bold text-slate-800">Oportunidades ({relatedOpps.length})</h3></div>
                <button onClick={() => setShowOppModal(true)} className="px-3 py-1.5 bg-white border border-slate-300 rounded text-sm font-semibold text-slate-700 hover:bg-slate-50">Nueva</button>
              </div>
              {relatedOpps.length > 0 ? (
                <table className="w-full text-left border-collapse text-sm">
                  <thead><tr className="border-b border-slate-200 text-slate-500"><th className="p-3 font-semibold pl-6">Nombre</th><th className="p-3 font-semibold">Etapa</th><th className="p-3 font-semibold">Importe</th><th className="p-3 font-semibold pr-6">Fecha de cierre</th></tr></thead>
                  <tbody>
                    {relatedOpps.map(opp => (
                      <tr key={opp.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="p-3 font-medium text-blue-600 cursor-pointer hover:underline pl-6">{opp.name}</td>
                        <td className="p-3 text-slate-700">{opp.stage}</td>
                        <td className="p-3 text-slate-700">${Number(opp.value || 0).toLocaleString()}</td>
                        <td className="p-3 text-slate-700 pr-6">{opp.closeDate || '--'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : <div className="p-8 text-center text-slate-500">No hay oportunidades relacionadas.</div>}
            </div>
          </div>
        )}
      </div>

      {showOppModal && (
        <Modal title="Nueva Oportunidad" onClose={() => setShowOppModal(false)}>
          <div className="space-y-4">
            <div><label className="text-xs font-semibold text-slate-500">Nombre *</label><input type="text" className="w-full border rounded p-2 mt-1" value={newOppData.name} onChange={e => setNewOppData({ ...newOppData, name: e.target.value })} placeholder="Ej. Venta de servicios..." /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="text-xs font-semibold text-slate-500">Importe ($)</label><input type="number" className="w-full border rounded p-2 mt-1" value={newOppData.value} onChange={e => setNewOppData({ ...newOppData, value: e.target.value })} placeholder="0" /></div>
              <div><label className="text-xs font-semibold text-slate-500">Fecha de Cierre</label><input type="date" className="w-full border rounded p-2 mt-1" value={newOppData.closeDate} onChange={e => setNewOppData({ ...newOppData, closeDate: e.target.value })} /></div>
            </div>
            <div><label className="text-xs font-semibold text-slate-500">Etapa</label>
              <select className="w-full border rounded p-2 mt-1 bg-white" value={newOppData.stage} onChange={e => setNewOppData({ ...newOppData, stage: e.target.value })}>
                <option value="Prospecto">Prospecto</option><option value="Identificar necesidades">Identificar necesidades</option><option value="Formular oferta">Formular oferta</option><option value="Negociar el cierre">Negociar el cierre</option><option value="Cerrada perdida">Cerrada perdida</option><option value="Cerrada ganada">Cerrada ganada</option>
              </select>
            </div>
            <button onClick={handleSaveOpp} disabled={!newOppData.name} className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium disabled:opacity-50">Guardar Oportunidad</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
