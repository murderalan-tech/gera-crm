import React from 'react';
import { Edit2, X, MapPin, Check, Navigation, Plus, Mail, FileText, Users, MessageSquare, User } from 'lucide-react';

// ─── FIX 1a: getStatusColor como constante de módulo (no dentro de componente) ───
const STATUS_COLORS = {
  'No identificada': 'bg-gray-400',
  'Cliente':         'bg-green-500',
  'Prospecto':       'bg-blue-500',
  'No aplica':       'bg-orange-500',
  'No existe':       'bg-black',
};
export const getStatusColor = (status) => STATUS_COLORS[status] ?? 'bg-gray-200';

// ─── FIX 1b: getCompany como función pura de módulo ───
export const getCompany = (companies, id) => companies.find(c => c.id === id);

// ─── ACTIVITY ICON ───
export const getActivityIcon = (type) => {
  switch (type) {
    case 'Email': case 'Correo':        return <Mail size={14} />;
    case 'Cotizacion': case 'Cotización': return <FileText size={14} />;
    case 'Reunion': case 'Reunión':     return <Users size={14} />;
    case 'Visita':                      return <MapPin size={14} />;
    default:                            return <MessageSquare size={14} />;
  }
};

// ─── INITIAL DATA ───
export const INITIAL_USERS = ['Juan Pérez', 'Ana Gómez', 'Carlos Ruiz'];

export const INITIAL_COMPANIES = [
  { id: 1, name: 'Transportes del Norte',  address: 'Av. Tecnológico 123, Chihuahua',   city: 'Chihuahua', state: 'Chihuahua', lat: 28.6450, lng: -106.0850, status: 'Prospecto',      assignedTo: 'Juan Pérez',  contactName: 'Roberto Soto',  contactPhone: '6141234567', contactRole: 'Gerente Logística' },
  { id: 2, name: 'Logística Exprés',       address: 'Periférico de la Juventud 45',     city: 'Chihuahua', state: 'Chihuahua', lat: 28.6300, lng: -106.1000, status: 'Cliente',         assignedTo: 'Ana Gómez',   contactName: 'María Félix',   contactPhone: '6149876543', contactRole: 'Dueña' },
  { id: 3, name: 'Fletes Nacionales',      address: 'Calle 11, Zona Centro',            city: 'Chihuahua', state: 'Chihuahua', lat: 28.6350, lng: -106.0750, status: 'No identificada', assignedTo: null,          contactName: '',              contactPhone: '',           contactRole: '' },
  { id: 4, name: 'Transportes Chihuahua', address: 'Complejo Industrial Américas',     city: 'Chihuahua', state: 'Chihuahua', lat: 28.6600, lng: -106.1100, status: 'Prospecto',      assignedTo: 'Carlos Ruiz', contactName: 'Luis Mendoza', contactPhone: '6145558888', contactRole: 'Director' },
  { id: 5, name: 'Envíos Rápidos',         address: 'Av. Universidad 90',              city: 'Chihuahua', state: 'Chihuahua', lat: 28.6400, lng: -106.0800, status: 'No aplica',      assignedTo: null,          contactName: '',              contactPhone: '',           contactRole: '' },
];

export const INITIAL_PROSPECTS = [
  { id: 101, companyId: 1, stage: 'En tramite', reasonAbandoned: '', lastStageChangeDate: new Date(Date.now() - 5 * 86400000).toISOString(),  activities: [] },
  { id: 102, companyId: 4, stage: 'En Espera',  reasonAbandoned: '', lastStageChangeDate: new Date(Date.now() - 12 * 86400000).toISOString(), activities: [{ type: 'Correo', date: '2026-04-10', description: 'Se envió correo de presentación inicial con brochure adjunto.' }] },
];

// FIX 2: visits usa `description` en lugar de `comments`
export const INITIAL_OPPORTUNITIES = [
  { id: 201, companyId: 2, name: 'Renovación Flotilla 2026', value: 500000, margin: 15, annualConsumption: 12000, competitor: 'Kenworth', stage: 'Negociar el cierre', closeDate: '2026-12-31', reasonLost: '', visits: [{ type: 'Reunion', date: '2026-04-01', description: 'Reunión inicial de presentación.' }] },
];

// ─── SHARED UI COMPONENTS ───

export const EditableField = ({ label, value, onChange, type = 'text', isCurrency = false, placeholder = ' ', readOnly = false, icon = null }) => (
  <div className="border-b border-slate-200 py-1.5 group relative hover:bg-slate-50 transition-colors px-1 -mx-1 rounded">
    <label className="block text-[11px] font-semibold text-slate-500 mb-0.5">{label} {icon && <span className="inline-block ml-1">{icon}</span>}</label>
    <div className="flex items-center gap-2">
      {isCurrency && <span className="text-slate-500 text-sm">$</span>}
      <input
        type={type} readOnly={readOnly}
        className={`w-full text-sm text-slate-800 bg-transparent border-b border-transparent focus:border-blue-500 focus:outline-none transition-colors py-0.5 ${readOnly ? 'cursor-default' : ''}`}
        value={value || ''} placeholder={placeholder}
        onChange={(e) => onChange && onChange(e.target.value)}
      />
      {!readOnly && <Edit2 size={12} className="text-slate-300 opacity-0 group-hover:opacity-100 hover:text-blue-500 cursor-pointer shrink-0 transition-opacity" />}
    </div>
  </div>
);

export const EditableSelect = ({ label, value, onChange, options, placeholder = 'Seleccione...' }) => (
  <div className="border-b border-slate-100 py-2 group relative">
    <label className="block text-xs font-semibold text-slate-500 mb-1">{label}</label>
    <div className="flex items-center gap-2">
      <select className="w-full text-sm text-slate-800 bg-transparent border-b-2 border-transparent focus:border-blue-500 focus:outline-none transition-colors py-1 appearance-none cursor-pointer" value={value || ''} onChange={(e) => onChange(e.target.value)}>
        <option value="" disabled>{placeholder}</option>
        {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
      </select>
      <Edit2 size={12} className="text-slate-300 group-hover:text-blue-500 shrink-0 pointer-events-none" />
    </div>
  </div>
);

export const StatCard = ({ title, value, subtitle, icon }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
    <div>
      <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
      <p className="text-3xl font-bold text-slate-800">{value}</p>
      {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
    </div>
    <div className="p-4 bg-slate-50 rounded-full">{icon}</div>
  </div>
);

export const NavItem = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${active ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}>
    {icon}<span className="font-medium">{label}</span>
  </button>
);

export function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b flex justify-between items-center bg-slate-50">
          <h3 className="font-bold text-lg text-slate-800">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function CompanyModal({ company, onClose, onUpdateField, onAddProspect, users, prospects }) {
  if (!company) return null;
  return (
    <>
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-[9998]" onClick={onClose} />
      <div className="fixed z-[9999] bg-white rounded-xl shadow-2xl w-[450px] max-w-[95vw] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden flex flex-col max-h-[90vh]">
        <div className="bg-[#1e293b] p-6 relative flex-shrink-0">
          <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white bg-[#334155] rounded-full p-1.5"><X size={16} /></button>
          <h3 className="text-white font-bold text-xl uppercase pr-8 tracking-wide">{company.name}</h3>
          <p className="text-[#94a3b8] text-xs mt-2 flex items-start gap-1.5 italic uppercase"><MapPin size={14} className="shrink-0 mt-0.5 text-[#64748b]" /> {company.address}</p>
        </div>
        <div className="p-6 space-y-5 overflow-y-auto flex-1 bg-white">
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Ciudad</label>
              <input type="text" readOnly value={company.city || 'CHIHUAHUA'} className="w-full p-2.5 border border-slate-200 rounded-lg text-sm text-slate-700 bg-slate-50 outline-none" />
            </div>
            {/* FIX 6: DENUE usa campo real si existe, si no un placeholder claro */}
            <div className="flex-1">
              <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">ID DENUE</label>
              <input type="text" readOnly value={company.denue || `DENUE-${company.id}`} className="w-full p-2.5 border border-slate-200 rounded-lg text-sm text-slate-700 bg-slate-50 outline-none" />
            </div>
          </div>
          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase mb-2 block">Contacto</label>
            <div className="space-y-3">
              <input type="text"  placeholder="Nombre contacto"   value={company.contactName  || ''} onChange={(e) => onUpdateField('contactName', e.target.value)}  className="w-full p-2.5 border border-slate-200 rounded-lg text-sm" />
              <input type="email" placeholder="mail@ejemplo.com"  value={company.email        || ''} onChange={(e) => onUpdateField('email', e.target.value)}         className="w-full p-2.5 border border-slate-200 rounded-lg text-sm" />
              <input type="text"  placeholder="Teléfono"          value={company.contactPhone || ''} onChange={(e) => onUpdateField('contactPhone', e.target.value)}  className="w-full p-2.5 border border-slate-200 rounded-lg text-sm" />
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Asesor</label>
              <select value={company.assignedTo || ''} onChange={(e) => onUpdateField('assignedTo', e.target.value)} className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-white uppercase">
                <option value="">Sin Asignar</option>
                {users.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <div className="flex-1">
              <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Estatus</label>
              <select value={company.status} onChange={(e) => onUpdateField('status', e.target.value)} className="w-full p-2.5 border border-slate-200 rounded-lg text-sm font-bold text-blue-600 bg-white uppercase">
                <option value="No identificada">NO IDENTIFICADA</option>
                <option value="Cliente">CLIENTE</option>
                <option value="Prospecto">PROSPECTO VALIDADO</option>
                <option value="No aplica">NO APLICA</option>
                <option value="No existe">NO EXISTE</option>
              </select>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-100 p-5 bg-white flex justify-between items-center gap-3">
          <div className="flex gap-3">
            <button
              onClick={() => { if (company.lat && company.lng) window.open(`https://www.google.com/maps/search/?api=1&query=${company.lat},${company.lng}`, '_blank'); }}
              disabled={!company.lat}
              className={`flex items-center gap-2 font-bold border px-4 py-2.5 rounded-lg text-sm transition-colors ${!company.lat ? 'bg-slate-100 text-slate-400' : 'text-blue-600 border-blue-200 hover:bg-blue-50'}`}
            >
              <Navigation size={16} /> Maps
            </button>
            {company.status === 'Prospecto' && (() => {
              const isAdded = prospects.some(p => p.companyId === company.id);
              const hasNoAdv = !company.assignedTo;
              const dis = isAdded || hasNoAdv;
              return (
                <button onClick={onAddProspect} disabled={dis} className={`flex items-center gap-2 font-bold border px-4 py-2.5 rounded-lg text-sm transition-colors ${dis ? 'bg-slate-100 text-slate-400' : 'text-blue-600 border-blue-200 hover:bg-blue-50'}`}>
                  {isAdded ? <><Check size={16} /> Agregado</> : hasNoAdv ? <><User size={16} /> Falta Asesor</> : <><Plus size={16} /> Agregar al Plan</>}
                </button>
              );
            })()}
          </div>
          <button onClick={onClose} className="bg-[#1e293b] text-white font-bold px-8 py-2.5 rounded-lg text-sm hover:bg-slate-800 transition-colors">Cerrar</button>
        </div>
      </div>
    </>
  );
}
