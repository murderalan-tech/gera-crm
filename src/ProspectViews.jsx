import React, { useState, useEffect } from 'react';
import { Search, User, ArrowLeft, ChevronRight, Check, XCircle, Activity, Plus } from 'lucide-react';
import { getCompany, getActivityIcon, EditableField, EditableSelect, Modal } from './utils';

const STAGES = ['En tramite', 'En Espera', 'Cerrado Abandonado', 'Convertido'];

// ─── PROSPECTS LIST ───
export function ProspectsList({ prospects, setProspects, companies, setCompanies, opportunities, setOpportunities, selectedUserFilter, dashboardLink, setDashboardLink }) {
  const [showDetail,      setShowDetail]      = useState(false);
  const [activeProspect,  setActiveProspect]  = useState(null);
  const [modalType,       setModalType]       = useState(null);
  const [abandonReason,   setAbandonReason]   = useState('');
  const [oppData,         setOppData]         = useState({ name: '' });
  const [searchTerm,      setSearchTerm]      = useState('');
  const [validationError, setValidationError] = useState('');
  // FIX 2: campo unificado como `description`
  const [newActivity, setNewActivity] = useState({ type: 'Reunión', date: '', description: '' });

  useEffect(() => {
    if (dashboardLink?.type === 'prospect') {
      const p = prospects.find(p => p.id === dashboardLink.id);
      if (p) { setActiveProspect(p); setShowDetail(true); }
      setDashboardLink(null);
    }
  }, [dashboardLink]);

  const filteredProspects = prospects.filter(p => {
    const comp = getCompany(companies, p.companyId);
    if (!comp) return false;
    return (selectedUserFilter === 'Todos' || comp.assignedTo === selectedUserFilter) &&
           p.stage !== 'Convertido' &&
           (!searchTerm || comp.name.toLowerCase().includes(searchTerm.toLowerCase()) || comp.contactName?.toLowerCase().includes(searchTerm.toLowerCase()));
  });

  const handleStageChange = (prospect, newStage) => {
    const comp = getCompany(companies, prospect.companyId);
    if (newStage === 'Cerrado Abandonado') { setActiveProspect(prospect); setModalType('abandon'); }
    else if (newStage === 'Convertido') {
      if (!comp?.name || !comp?.contactName || !comp?.contactPhone) {
        setValidationError('Para convertir, es obligatorio que el Nombre Completo, Compañía y Teléfono tengan información.');
        setModalType('error'); return;
      }
      setActiveProspect(prospect);
      setOppData({ name: `Venta - ${comp.name}` });
      setModalType('convert');
    } else {
      const ts = new Date().toISOString();
      setProspects(prev => prev.map(p => p.id === prospect.id ? { ...p, stage: newStage, lastStageChangeDate: ts } : p));
      setActiveProspect(prev => prev ? { ...prev, stage: newStage, lastStageChangeDate: ts } : prev);
    }
  };

  const confirmAbandon = () => {
    const ts = new Date().toISOString();
    setProspects(prev => prev.map(p => p.id === activeProspect.id ? { ...p, stage: 'Cerrado Abandonado', reasonAbandoned: abandonReason, lastStageChangeDate: ts } : p));
    setActiveProspect(prev => ({ ...prev, stage: 'Cerrado Abandonado', reasonAbandoned: abandonReason, lastStageChangeDate: ts }));
    setModalType(null); setAbandonReason('');
  };

  const confirmConvert = () => {
    const ts = new Date().toISOString();
    setProspects(prev => prev.map(p => p.id === activeProspect.id ? { ...p, stage: 'Convertido', lastStageChangeDate: ts } : p));
    setOpportunities(prev => [...prev, { id: Date.now(), companyId: activeProspect.companyId, name: oppData.name, value: '', competitor: '', stage: 'Prospecto', reasonLost: '', visits: [] }]);
    setModalType(null); setShowDetail(false);
  };

  const confirmActivity = () => {
    setProspects(prev => prev.map(p => p.id === activeProspect.id ? { ...p, activities: [...(p.activities || []), newActivity] } : p));
    setActiveProspect(prev => ({ ...prev, activities: [...(prev.activities || []), newActivity] }));
    setModalType(null);
  };

  const handleContactUpdate = (companyId, field, value) => setCompanies(prev => prev.map(c => c.id === companyId ? { ...c, [field]: value } : c));
  const handleProspectUpdate = (id, field, value) => {
    setProspects(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p));
    setActiveProspect(prev => prev ? { ...prev, [field]: value } : prev);
  };

  const activeCompany = activeProspect ? getCompany(companies, activeProspect.companyId) : null;

  return (
    <div className="pb-10 h-full flex flex-col">
      {!showDetail ? (
        <>
          <div className="mb-4 relative shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input type="text" placeholder="Buscar prospecto..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm w-full md:w-80 outline-none focus:border-blue-500" />
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead><tr className="bg-slate-50 border-b border-slate-200 text-sm text-slate-500">
                <th className="p-4 font-semibold">Compañía</th><th className="p-4 font-semibold">Nombre completo</th><th className="p-4 font-semibold">Asesor</th><th className="p-4 font-semibold">Teléfono</th><th className="p-4 font-semibold">Estado</th><th className="p-4 font-semibold">Días en etapa</th>
              </tr></thead>
              <tbody className="text-sm">
                {filteredProspects.map(prospect => {
                  const company = getCompany(companies, prospect.companyId);
                  const days = prospect.lastStageChangeDate ? Math.floor(Math.abs(Date.now() - new Date(prospect.lastStageChangeDate)) / 86400000) : 0;
                  return (
                    <tr key={prospect.id} onClick={() => { setActiveProspect(prospect); setShowDetail(true); }} className="border-b border-slate-100 hover:bg-blue-50 cursor-pointer group">
                      <td className="p-4 font-semibold text-blue-600 group-hover:underline">{company?.name}</td>
                      <td className="p-4 text-slate-700">{company?.contactName || <span className="text-slate-400 italic">Sin asignar</span>}</td>
                      <td className="p-4 text-slate-600 flex items-center gap-1"><User size={14} /> {company?.assignedTo || '-'}</td>
                      <td className="p-4 text-slate-600">{company?.contactPhone || '-'}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${prospect.stage === 'En tramite' ? 'bg-blue-100 text-blue-700' : prospect.stage === 'En Espera' ? 'bg-yellow-100 text-yellow-700' : prospect.stage === 'Cerrado Abandonado' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'}`}>{prospect.stage}</span>
                      </td>
                      <td className="p-4 text-slate-600 font-medium">{days} {days === 1 ? 'día' : 'días'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <ProspectDetailView
          prospect={activeProspect} company={activeCompany} stages={STAGES}
          onBack={() => setShowDetail(false)}
          onStageChange={s => handleStageChange(activeProspect, s)}
          onUpdateContact={(f, v) => handleContactUpdate(activeCompany.id, f, v)}
          onUpdateProspect={(f, v) => handleProspectUpdate(activeProspect.id, f, v)}
          onAddActivity={() => { setNewActivity({ type: 'Reunión', date: new Date().toISOString().split('T')[0], description: '' }); setModalType('activity'); }}
          onShowAllActivities={() => setModalType('all-activities')}
        />
      )}

      {modalType === 'abandon' && (
        <Modal title="Abandonar Prospecto" onClose={() => setModalType(null)}>
          <div className="space-y-4">
            <p className="text-sm text-slate-600">Por favor, indica el motivo del abandono.</p>
            <select className="w-full border rounded-lg p-3 text-sm bg-white" value={abandonReason} onChange={e => setAbandonReason(e.target.value)}>
              <option value="" disabled>Seleccione un motivo...</option>
              <option>No alineado con la estrategia</option><option>Cliente actual</option><option>El cliente / contacto no existe</option><option>No interesado</option>
            </select>
            <button onClick={confirmAbandon} disabled={!abandonReason} className="w-full bg-red-600 text-white py-2 rounded-lg font-medium disabled:opacity-50">Guardar y Abandonar</button>
          </div>
        </Modal>
      )}
      {modalType === 'convert' && (
        <Modal title="Convertir a Oportunidad" onClose={() => setModalType(null)}>
          <div className="space-y-4">
            <p className="text-sm text-slate-600">Ingresa el nombre de la nueva oportunidad.</p>
            <input type="text" className="w-full border rounded p-2 focus:ring-blue-500" value={oppData.name} onChange={e => setOppData({ name: e.target.value })} placeholder="Ej. Venta de servicios logísticos..." />
            <button onClick={confirmConvert} disabled={!oppData.name} className="w-full bg-green-600 text-white py-2 rounded-lg font-medium disabled:opacity-50">Convertir y Crear Oportunidad</button>
          </div>
        </Modal>
      )}
      {modalType === 'error' && (
        <Modal title="Información Incompleta" onClose={() => setModalType(null)}>
          <div className="space-y-4">
            <div className="bg-orange-50 text-orange-800 p-4 rounded-lg border border-orange-200 text-sm">{validationError}</div>
            <button onClick={() => setModalType(null)} className="w-full bg-slate-800 text-white py-2 rounded-lg font-medium">Entendido</button>
          </div>
        </Modal>
      )}
      {/* FIX 2: campo `description` en el modal de actividad */}
      {modalType === 'activity' && (
        <Modal title="Registrar Actividad" onClose={() => setModalType(null)}>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-500">Tipo de actividad</label>
              <select className="w-full border rounded p-2 mt-1 bg-white" value={newActivity.type} onChange={e => setNewActivity({ ...newActivity, type: e.target.value })}>
                <option value="Reunión">Reunión</option><option value="Visita">Visita</option><option value="Correo">Correo</option>
              </select>
            </div>
            <div><label className="text-xs font-semibold text-slate-500">Fecha</label><input type="date" className="w-full border rounded p-2 mt-1" value={newActivity.date} onChange={e => setNewActivity({ ...newActivity, date: e.target.value })} /></div>
            <div><label className="text-xs font-semibold text-slate-500">Descripción</label><textarea className="w-full border rounded p-2 mt-1" rows="3" placeholder="Detalles..." value={newActivity.description} onChange={e => setNewActivity({ ...newActivity, description: e.target.value })}></textarea></div>
            <button onClick={confirmActivity} disabled={!newActivity.date || !newActivity.description} className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium disabled:opacity-50">Guardar Actividad</button>
          </div>
        </Modal>
      )}
      {modalType === 'all-activities' && (
        <Modal title="Historial de Actividades" onClose={() => setModalType(null)}>
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
            {activeProspect?.activities?.slice().reverse().map((act, i) => (
              <div key={i} className="relative pl-6 border-l-2 border-blue-200">
                <div className="absolute w-3 h-3 bg-blue-500 rounded-full -left-[7px] top-1 border-2 border-white"></div>
                <div className="flex justify-between items-baseline mb-0.5">
                  <p className="text-xs font-bold text-blue-600">{act.date}</p>
                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100">{act.type}</span>
                </div>
                {/* FIX 2: renderiza `description` */}
                <p className="text-sm text-slate-700 bg-slate-50 p-2 rounded border border-slate-100 mt-1">{act.description}</p>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── PROSPECT DETAIL VIEW ───
function ProspectDetailView({ prospect, company, stages, onBack, onStageChange, onUpdateContact, onUpdateProspect, onAddActivity, onShowAllActivities }) {
  const [selectedStage, setSelectedStage] = useState(prospect.stage);
  useEffect(() => setSelectedStage(prospect.stage), [prospect.stage]);
  const currentStageIndex = stages.indexOf(prospect.stage);

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden flex flex-col h-[calc(100vh-140px)]">
      <div className="bg-slate-50 p-4 border-b border-slate-200">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 hover:bg-slate-200 rounded-full text-slate-500"><ArrowLeft size={20} /></button>
            <div className="bg-blue-600 p-2 rounded-lg text-white"><User size={24} /></div>
            <div><p className="text-xs font-bold uppercase text-slate-500">Cliente potencial</p><h2 className="text-2xl font-bold text-slate-800">{company.name}</h2></div>
          </div>
          <button onClick={() => onStageChange(selectedStage)} disabled={selectedStage === prospect.stage} className={`px-4 py-2 border rounded text-sm font-medium transition-colors ${selectedStage !== prospect.stage ? 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700' : 'border-slate-300 bg-slate-100 text-slate-400 cursor-not-allowed'}`}>Cambiar de etapa</button>
        </div>
        <div className="grid grid-cols-5 gap-4 px-12 text-sm mb-6">
          <div><p className="text-slate-500 text-xs font-semibold">Cargo</p><p className="font-medium">{company.contactRole || '--'}</p></div>
          <div><p className="text-slate-500 text-xs font-semibold">Compañía</p><p className="font-medium text-blue-600">{company.name}</p></div>
          <div><p className="text-slate-500 text-xs font-semibold">Teléfono</p><p className="font-medium">{company.contactPhone || '--'}</p></div>
          <div><p className="text-slate-500 text-xs font-semibold">Email</p><p className="font-medium">{company.email || '--'}</p></div>
          <div><p className="text-slate-500 text-xs font-semibold">Días en etapa</p><p className="font-medium">{prospect.lastStageChangeDate ? Math.floor(Math.abs(Date.now() - new Date(prospect.lastStageChangeDate)) / 86400000) : 0}</p></div>
        </div>
        <div className="px-4">
          <div className="flex border border-slate-200 rounded-full overflow-hidden bg-white shadow-sm h-10">
            {stages.map((stage, idx) => {
              const isSelected = stage === selectedStage;
              const isCurrent  = stage === prospect.stage;
              const isPast     = idx < currentStageIndex;
              let bg = 'bg-white text-slate-600';
              if (isSelected) bg = 'bg-blue-600 text-white font-bold';
              else if (isCurrent) bg = 'bg-blue-50 text-blue-700 font-bold border-b-2 border-b-blue-600';
              else if (isPast)   bg = 'bg-green-50 text-green-700';
              return (
                <button key={stage} onClick={() => setSelectedStage(stage)} className={`flex-1 flex items-center justify-center text-sm border-r border-slate-200 last:border-0 transition-all ${bg}`}>
                  {isPast && !isCurrent && !isSelected && <Check size={14} className="mr-1.5" />}{stage}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto flex">
        <div className="w-2/3 p-6 border-r border-slate-200">
          <div className="space-y-8">
            <section>
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 text-sm"><ChevronRight size={16} className="text-slate-400" /> Información sobre clientes potenciales</h3>
              <div className="grid grid-cols-2 gap-x-12 gap-y-2 ml-6">
                <div className="border-b border-slate-100 py-2"><label className="block text-xs font-semibold text-slate-500 mb-1">Propietario</label><p className="text-sm font-medium text-blue-600 py-1 flex items-center gap-1"><User size={14} /> {company.assignedTo || 'Sin asignar'}</p></div>
                <EditableField label="Estado de prospecto" value={prospect.stage} readOnly />
                <EditableField label="Nombre completo" value={company.contactName} onChange={v => onUpdateContact('contactName', v)} />
                <EditableField label="Teléfono" value={company.contactPhone} onChange={v => onUpdateContact('contactPhone', v)} />
                <EditableField label="Compañía" value={company.name} onChange={v => onUpdateContact('name', v)} />
                <EditableField label="Email" value={company.email} type="email" onChange={v => onUpdateContact('email', v)} />
                <EditableField label="Cargo" value={company.contactRole} onChange={v => onUpdateContact('contactRole', v)} />
                <EditableSelect label="Motivo del cierre" value={prospect.reasonAbandoned} options={['No alineado con la estrategia', 'Cliente actual', 'El cliente / contacto no existe', 'No interesado']} onChange={v => onUpdateProspect('reasonAbandoned', v)} />
              </div>
            </section>
            <section>
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 text-sm"><ChevronRight size={16} className="text-slate-400" /> Dirección</h3>
              <div className="grid grid-cols-2 gap-x-12 gap-y-2 ml-6">
                <div className="col-span-2"><EditableField label="Dirección" value={company.address} onChange={v => onUpdateContact('address', v)} /></div>
                <EditableField label="Ciudad" value={company.city} onChange={v => onUpdateContact('city', v)} />
                <EditableField label="Estado" value={company.state} onChange={v => onUpdateContact('state', v)} />
              </div>
            </section>
            {prospect.stage === 'Cerrado Abandonado' && (
              <section className="bg-red-50 p-4 rounded-lg border border-red-100">
                <h3 className="font-bold text-red-800 mb-4 flex items-center gap-2"><XCircle size={16} /> Motivo de abandono</h3>
                <EditableField label="Motivo detallado" value={prospect.reasonAbandoned} onChange={v => onUpdateProspect('reasonAbandoned', v)} />
              </section>
            )}
          </div>
        </div>

        <div className="w-1/3 bg-slate-50 p-4">
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 h-full flex flex-col">
            <button onClick={onAddActivity} className="w-full bg-white border border-slate-300 text-slate-700 rounded py-2 text-sm font-bold hover:bg-slate-50 flex items-center justify-center gap-2 shadow-sm mb-6"><Plus size={16} /> Agregar actividad</button>
            <div className="flex items-center gap-2 mb-4 px-2"><div className="bg-blue-100 p-1.5 rounded text-blue-700"><Activity size={16} /></div><span className="font-semibold text-sm">Actividades Recientes</span></div>
            <div className="flex-1 overflow-y-auto border-t border-slate-100 pt-4">
              {prospect.activities?.length > 0 ? (
                <div className="space-y-4 px-2">
                  {prospect.activities.slice().reverse().slice(0, 3).map((act, i) => (
                    <div key={i} className="relative pl-6 border-l-2 border-blue-200">
                      <div className="absolute w-3 h-3 bg-blue-500 rounded-full -left-[7px] top-1 border-2 border-white"></div>
                      <div className="flex justify-between items-baseline mb-0.5">
                        <p className="text-xs font-bold text-blue-600">{act.date}</p>
                        <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100 flex items-center gap-1">{getActivityIcon(act.type)} {act.type}</span>
                      </div>
                      {/* FIX 2: renderiza `description` */}
                      <p className="text-sm text-slate-700 bg-slate-50 p-2 rounded border border-slate-100 line-clamp-3 mt-1">{act.description}</p>
                    </div>
                  ))}
                </div>
              ) : <div className="text-center pt-6"><p className="text-sm font-bold text-slate-700">No hay actividades.</p></div>}
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100">
              <button onClick={onShowAllActivities} disabled={!prospect.activities?.length} className="bg-blue-600 text-white font-medium text-xs px-4 py-2 rounded w-full disabled:opacity-50">Mostrar todas las actividades</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
