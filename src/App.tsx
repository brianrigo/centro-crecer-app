/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import { AppProvider, useApp } from './AppContext';
import { HeaderUserSwitcher } from './components/HeaderUserSwitcher';
import { Dashboard } from './components/Dashboard';
import { PatientsModule } from './components/PatientsModule';
import { ProfessionalsModule } from './components/ProfessionalsModule';
import { AgendaModule } from './components/AgendaModule';
import { ClinicalHistoryModule } from './components/ClinicalHistoryModule';
import { AuditAuditLogs } from './components/AuditAuditLogs';
import { LoginScreen } from './components/LoginScreen';
import { AttendanceReportModule } from './components/AttendanceReportModule';
import {
  Building2, LayoutDashboard, Users, Briefcase,
  CalendarClock, ClipboardPen, ShieldCheck,
  Menu, X, Sparkles, HelpCircle,
  HeartHandshake, UserCheck,
  UserCog
} from 'lucide-react';
import { CentroCrecerLogo } from './components/CentroCrecerLogo';
import { ForcePasswordChange } from './components/ForcePasswordChange';
import { UsersModule } from './components/UsersModule';

const SinergiaClinicShell: React.FC = () => {
  const { currentUser, isLoggedIn } = useApp();
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isMobileMenuOpen, setIsMobilleMenuOpen] = useState(false);

  useEffect(() => {
    const testConnection = async () => {

  const { data, error } = await supabase
    .from('centers')
    .select('*');

  console.log('SUPABASE DATA:', data);

  const { data: professionalsData, error: professionalsError } =
  await supabase
    .from('professionals')
    .select('*');

console.log('PROFESSIONALS DATA:', professionalsData);
console.log('PROFESSIONALS ERROR:', professionalsError);

};

    testConnection();
  }, []);
  // High-level navigation filter: Allows professionals to see specific agenda view
  const [forcedProfessionalFilterId, setForcedProfessionalFilterId] = useState<string | null>(null);

  // Trigger personal agenda view for a therapist
  const handleViewPersonalAgenda = (profId: string) => {
    setForcedProfessionalFilterId(profId);
    setActiveTab('agenda');
    setIsMobilleMenuOpen(false);
  };

  const handleClearForcedFilter = () => {
    setForcedProfessionalFilterId(null);
  };

const loggedUserProfile = localStorage.getItem('loggedUserProfile');

const profile = loggedUserProfile
  ? JSON.parse(loggedUserProfile)
  : null;

  if (!isLoggedIn) {
  return <LoginScreen />;
}

if (profile?.must_change_password) {
  return (
    <ForcePasswordChange
      user={profile}
      onCompleted={() => window.location.reload()}
    />
  );
}

const isAdmin = currentUser.role === 'Administrador';

  // Navigation Items
  const navItems = [
    { 
      id: 'dashboard', 
      label: 'Resumen', 
      icon: LayoutDashboard, 
      show: true 
    },
    { 
      id: 'patients', 
      label: 'Pacientes', 
      icon: Users, 
      show: true 
    },
    { 
      id: 'professionals', 
      label: 'Profesionales', 
      icon: Briefcase, 
      show: true // Visible for profile references
    },
    { 
      id: 'agenda', 
      label: 'Agenda', 
      icon: CalendarClock, 
      show: true 
    },
    { 
      id: 'attendance', 
      label: 'Asistencias', 
      icon: UserCheck, 
      show: true 
    },
    { 
      id: 'clinicals', 
      label: 'Sesiones', 
      icon: ClipboardPen, 
      show: currentUser.role !== 'Administrativo' // Confidencialidad: Ocultar para Administrativo
    },
    { 
      id: 'audit', 
      label: 'Auditoría', 
      icon: ShieldCheck, 
      show: isAdmin // Admin only as per security rules
    },
    {
      id: 'users',
      label: 'Usuarios',
      icon: UserCog,
      show: currentUser.role !== 'Profesional'
    },
  ];
  const canAccess = (tab: string) => {

  if (currentUser.role === 'Administrador') {
    return true;
  }

  if (currentUser.role === 'Administrativo') {
    return [
      'dashboard',
      'patients',
      'professionals',
      'agenda',
      'attendance',
      'users'
    ].includes(tab);
  }

  if (currentUser.role === 'Profesional') {
    return [
      'dashboard',
      'patients',
      'professionals',
      'agenda',
      'attendance',
      'clinicals'
    ].includes(tab);
  }

  return false;
};
 const renderActiveModule = () => {

  if (!canAccess(activeTab)) {
    return <Dashboard />;
  }
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'patients':
        return <PatientsModule />;
      case 'professionals':
        return <ProfessionalsModule onViewPersonalAgenda={handleViewPersonalAgenda} />;
      case 'agenda':
        return (
          <AgendaModule 
            forcedProfessionalFilterId={forcedProfessionalFilterId} 
            clearForcedFilter={handleClearForcedFilter} 
          />
        );
      case 'attendance':
  return <AttendanceReportModule />;

case 'clinicals':
  return <ClinicalHistoryModule />;

case 'audit':
  return <AuditAuditLogs />;

case 'users':
  return <UsersModule />;

default:
  return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden font-sans" id="clinic-shell-wrapper">
      
      {/* 1. LEFT SIDEBAR (Sleek Interface style) - Desktop */}
      <aside className="w-64 bg-white text-slate-600 border-r border-slate-200 flex flex-col justify-between hidden md:flex shrink-0 z-30 shadow-2xs" id="desktop-sidebar">
        
        {/* Upper Brand / Profile Row */}
        <div className="space-y-6">
          <div className="h-20 px-4 border-b border-slate-200 flex items-center space-x-2.5">
            <div className="bg-slate-50 p-1 rounded-xl border border-slate-105 shrink-0 shadow-xs">
              <CentroCrecerLogo size="sm" variant="icon" />
            </div>
            <div className="text-left font-display">
              <h1 className="text-sm font-black text-slate-850 tracking-tight leading-none">CENTRO CRECER</h1>
              <span className="text-[8.5px] text-blue-600 font-bold uppercase tracking-wide block mt-0.5 whitespace-nowrap">Interdisciplinario Integral</span>
            </div>
          </div>
          
          {/* Navigation Links */}
          <nav className="px-3 space-y-1 block" id="desktop-nav-items">
            {navItems.filter(item => item.show).map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    if (item.id !== 'agenda') handleClearForcedFilter();
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium select-none cursor-pointer group transition-colors ${
                    isActive 
                      ? 'sidebar-active' 
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className={`w-5 h-5 shrink-0 transition-colors ${
                    isActive ? 'text-blue-700' : 'text-slate-400 group-hover:text-blue-650'
                  }`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Brand credit / Support Footer */}
        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center space-x-3 bg-slate-50 p-3 rounded-xl border border-slate-100 mb-3">
            <HelpCircle className="w-4 h-4 text-blue-650 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-slate-700 leading-none mb-0.5">Soporte Técnico</div>
              <div className="text-[9.5px] text-slate-500 uppercase leading-none">Canal de Coordinación</div>
            </div>
          </div>
          
          <div className="flex items-center justify-between text-[9px] text-slate-400 uppercase font-mono tracking-widest px-1 pb-1">
            <span>Crecer Integral v2.5</span>
            <HeartHandshake className="w-3.5 h-3.5 text-blue-650 font-bold" />
          </div>
        </div>

      </aside>

      {/* 2. MOBILE MENU SLIDER DRAWER */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 md:hidden flex" id="mobile-sidebar-drawer">
          <div className="w-64 bg-white h-full p-5 flex flex-col justify-between text-slate-600 border-r border-slate-200">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <div className="flex items-center space-x-2">
                  <div className="p-0.5 bg-slate-50 border border-slate-200 rounded-lg shrink-0">
                    <CentroCrecerLogo size="sm" variant="icon" />
                  </div>
                  <span className="font-bold text-slate-805 text-sm tracking-wide">CENTRO CRECER</span>
                </div>
                <button onClick={() => setIsMobilleMenuOpen(false)} className="p-1 hover:bg-slate-50 rounded-lg">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              {/* Navigation for mobile */}
              <nav className="space-y-1 block">
                {navItems.filter(item => item.show).map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        if (item.id !== 'agenda') handleClearForcedFilter();
                        setIsMobilleMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium cursor-pointer group transition-colors ${
                        isActive 
                          ? 'sidebar-active' 
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="text-[10px] text-slate-400 font-mono text-center">
              CENTRO CRECER © 2026
            </div>
          </div>
          <div className="flex-1" onClick={() => setIsMobilleMenuOpen(false)}></div>
        </div>
      )}

      {/* 3. MAIN WORKSPACE */}
      <div className="flex-1 flex flex-col h-full overflow-hidden" id="workspace-layout">
        
        {/* Custom top bar for mobile trigger only */}
        <div className="bg-white border-b border-slate-200 h-14 px-4 flex items-center justify-between md:hidden shrink-0 z-45" id="mobile-top-trigger">
          <div className="flex items-center gap-2 text-slate-805">
            <div className="bg-slate-50 p-0.5 border border-slate-250 rounded-md shrink-0">
              <CentroCrecerLogo size="sm" variant="icon" />
            </div>
            <span className="font-display font-bold text-xs tracking-wide">Centro Crecer</span>
          </div>
          
          <button 
            onClick={() => setIsMobilleMenuOpen(true)}
            className="p-1.5 bg-slate-50 border border-slate-200 text-slate-500 rounded-lg hover:text-slate-800"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>


        {/* Global SaaS Header User Switcher */}
        <HeaderUserSwitcher activeTab={activeTab} />

        {/* Active view window */}
        <main className="flex-1 overflow-y-auto px-6 md:px-8 py-8" id="view-port">
          <div className="max-w-7xl mx-auto h-full">
            {renderActiveModule()}
          </div>
        </main>

      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <SinergiaClinicShell />
    </AppProvider>
  );
}
