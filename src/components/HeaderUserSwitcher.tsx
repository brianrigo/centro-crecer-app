import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { 
  ShieldAlert, Sparkles, UserCheck2, ChevronDown, CheckCircle, LogOut, User, Users, ClipboardCheck
} from 'lucide-react';

interface HeaderUserSwitcherProps {
  activeTab: string;
}

export const HeaderUserSwitcher: React.FC<HeaderUserSwitcherProps> = ({ activeTab }) => {
  const { currentUser, logoutUser } = useApp();
  const [isOpen, setIsOpen] = useState(false);

  // Translate tab ID to user-friendly Spanish headers
  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Resumen Integral';
      case 'patients': return 'Directorio de Pacientes';
      case 'professionals': return 'Fichas de Profesionales';
      case 'agenda': return 'Agenda Semanal de Turnos';
      case 'clinicals': return 'Expedientes y Notas Clínicas';
      case 'audit': return 'Bitácora de Seguridad y Auditoría';
      default: return 'Panel De Control';
    }
  };

  // Human-friendly role descriptors
  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'Administrador': return { text: 'Admin Principal', style: 'bg-blue-50 text-blue-700 border-blue-200' };
      case 'Administrativo': return { text: 'Recepcionista', style: 'bg-amber-50 text-amber-700 border-amber-200' };
      default: return { text: 'Ficha Clínica', style: 'bg-purple-50 text-purple-700 border-purple-200' };
    }
  };

  const badge = getRoleBadge(currentUser.role);

  return (
    <header className="bg-white border-b border-slate-205 h-20 px-6 md:px-8 flex items-center justify-between sticky top-0 z-40 shadow-xs animate-fade-in" id="app-header">
      {/* Tab Context Text */}
      <div className="space-y-0.5" id="header-context">
        <h2 className="text-xl font-display font-semibold text-slate-900 tracking-tight">{getTabTitle()}</h2>
        <p className="text-xs text-slate-400 hidden sm:block font-sans">
          Módulo activo · {currentUser.role === 'Administrador' ? 'Control de Administrador Principal' : currentUser.role === 'Administrativo' ? 'Control de Admisión y Recepción' : `Espacio de ${currentUser.name}`}
        </p>
      </div>

      {/* Profile & Simulator Menu Button */}
      <div className="relative" id="user-switcher-container">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 px-3.5 py-2.5 rounded-xl text-slate-700 text-xs font-semibold font-sans transition-all cursor-pointer focus:outline-none"
        >
          <div className="w-6 h-6 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-600 shrink-0">
            {currentUser.role === 'Administrador' ? (
              <ShieldAlert className="w-3.5 h-3.5" />
            ) : currentUser.role === 'Administrativo' ? (
              <ClipboardCheck className="w-3.5 h-3.5 text-amber-600" />
            ) : (
              <UserCheck2 className="w-3.5 h-3.5 text-purple-600" />
            )}
          </div>
          <div className="text-left hidden md:block">
            <div className={`text-[9px] font-bold px-1 py-0.2 mx-2 rounded-full border inline-block leading-none uppercase ${badge.style}`}>{badge.text}</div>
            <div className="text-slate-800 text-xs font-semibold leading-none mt-0.5">{currentUser.name}</div>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-2.5 w-80 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden z-50 animate-fade-in" id="selector-dropdown">
            
            {/* Header: Logged Active Status */}
            <div className="bg-slate-50 px-4 py-3.5 border-b border-slate-100">
              <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase font-bold block">Sesión Activa</span>
              <div className="flex items-center gap-2.5 mt-2">
                <div className="w-8 h-8 rounded-full bg-blue-600/10 flex items-center justify-center font-bold text-blue-700 text-sm shrink-0">
                  {currentUser.name[0]}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-850 leading-tight">{currentUser.name}</div>
                  <div className="text-[10px] text-slate-400 font-mono">Usuario: {currentUser.username}</div>
                </div>
              </div>
            </div>

            {/* Red Logout Action Row */}
            <div className="bg-slate-50 p-2 border-t border-slate-100 flex gap-2">
              <button
                onClick={() => {
                  setIsOpen(false);
                  logoutUser();
                }}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-red-50 hover:bg-red-100 text-red-700 hover:text-red-800 rounded-xl text-xs font-bold font-sans transition cursor-pointer border border-red-200/50 focus:outline-none"
              >
                <LogOut className="w-4 h-4 text-red-650" />
                <span>Cerrar Sesión</span>
              </button>
            </div>

          </div>
        )}
      </div>
    </header>
  );
};
