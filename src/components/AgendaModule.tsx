/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { Specialty, Appointment, AppointmentStatus, Patient } from '../types';
import { 
  Calendar, ChevronLeft, ChevronRight, Filter, Users, User, Plus, Clock, Info, Check, Trash2
} from 'lucide-react';

interface AgendaModuleProps {
  forcedProfessionalFilterId: string | null;
  clearForcedFilter: () => void;
}

export const AgendaModule: React.FC<AgendaModuleProps> = ({ forcedProfessionalFilterId, clearForcedFilter }) => {
  const { 
    currentUser, patients, professionals, appointments, saveAppointment, deleteAppointment, updateAppointmentStatus
  } = useApp();

  // Weekly Navigation Offset state (-1 = last week, 0 = current week, 1 = next week, etc)
  const [weekOffset, setWeekOffset] = useState(0);

  // Filter state
  const [activeProfessionalId, setActiveProfessionalId] = useState<string>(() => {
    if (forcedProfessionalFilterId) return forcedProfessionalFilterId;
    return currentUser.role === 'Profesional' && currentUser.professionalId ? currentUser.professionalId : 'all';
  });

  // Sync forced filter if it comes from the professionals roster
  React.useEffect(() => {
    if (forcedProfessionalFilterId) {
      setActiveProfessionalId(forcedProfessionalFilterId);
    }
  }, [forcedProfessionalFilterId]);

  // Appointment scheduling popup state
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [scheduleTargetDate, setScheduleTargetDate] = useState('');
  const [scheduleTargetTime, setScheduleTargetTime] = useState('');
  
  // New appointment form state
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [selectedProfessionalId, setSelectedProfessionalId] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<Specialty>('Psicología');
  const [appointmentStatus, setAppointmentStatus] = useState<AppointmentStatus>('Programado');

  // Currently inspected appointment detail overlay modal
  const [inspectedApp, setInspectedApp] = useState<Appointment | null>(null);

  // Time slots of the clinic
  const TIME_SLOTS = [
    '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', 
    '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'
  ];

  // Derive Monday to Friday of the selected weekOffset week
  const getWeekDays = () => {
    const days = [];
    const today = new Date();
    const currentDay = today.getDay(); // 0 Sun, 1 Mon...
    
    // Difference to get to active Monday
    const distanceToMonday = 1 - currentDay;
    
    for (let i = 0; i < 5; i++) { // Monday (0) to Friday (4)
      const dayDate = new Date();
      dayDate.setDate(today.getDate() + distanceToMonday + i + (weekOffset * 7));
      days.push({
        name: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'][i],
        dateString: dayDate.toISOString().split('T')[0],
        formatted: `${dayDate.getDate()}/${dayDate.getMonth() + 1}`,
        rawDate: dayDate
      });
    }
    return days;
  };

  const weekDays = getWeekDays();
  const startOfWeekStr = weekDays[0].formatted;
  const endOfWeekStr = weekDays[4].formatted;

  // Filter appointments for the visible week and matching activeProfessionalId filter
  const activeAppointments = appointments.filter(app => {
    const matchesWeek = weekDays.some(day => day.dateString === app.date);
    if (!matchesWeek) return false;
    
    if (activeProfessionalId === 'all') return true;
    return app.professionalId === activeProfessionalId;
  });

  // Color mapper by specialty
  const getSpecColors = (spec: Specialty) => {
    switch (spec) {
      case 'Psicología': 
        return { bg: 'bg-purple-150', text: 'text-purple-800', border: 'border-purple-300', dot: '#a855f7' };
      case 'Psicopedagogía': 
        return { bg: 'bg-blue-150', text: 'text-blue-800', border: 'border-blue-300', dot: '#3b82f6' };
      case 'Fonoaudiología': 
        return { bg: 'bg-green-150', text: 'text-green-800', border: 'border-green-300', dot: '#22c55e' };
      case 'Terapia Ocupacional': 
        return { bg: 'bg-orange-150', text: 'text-orange-850', border: 'border-orange-300', dot: '#f97316' };
    }
  };

  // Open scheduling form when clicking empty hour-cell
  const handleCellClick = (dateString: string, hourString: string) => {
    setScheduleTargetDate(dateString);
    setScheduleTargetTime(hourString);
    
    // Auto-fill active filters if available
    if (activeProfessionalId !== 'all') {
      const selectedPro = professionals.find(p => p.id === activeProfessionalId);
      if (selectedPro) {
        setSelectedProfessionalId(selectedPro.id);
        setSelectedSpecialty(selectedPro.specialty);
      }
    } else if (professionals.length > 0) {
      setSelectedProfessionalId(professionals[0].id);
      setSelectedSpecialty(professionals[0].specialty);
    }
    
    setSelectedPatientId('');
    setAppointmentStatus('Programado');
    setIsScheduleModalOpen(true);
  };

  // Change therapy type selection
  const handleProfessionalChange = (id: string) => {
    setSelectedProfessionalId(id);
    const chosenPro = professionals.find(p => p.id === id);
    if (chosenPro) {
      setSelectedSpecialty(chosenPro.specialty);
    }
  };

  // Form submit handler
  const handleSaveAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId || !selectedProfessionalId) return;

    const exists = appointments.find(a => a.date === scheduleTargetDate && a.time === scheduleTargetTime && a.professionalId === selectedProfessionalId);
    if (exists) {
      alert(`El profesional elegido ya cuenta con un turno registrado para ese horario.`);
      return;
    }

    const newApp: Appointment = {
      id: `app-${Date.now()}`,
      patientId: selectedPatientId,
      professionalId: selectedProfessionalId,
      specialty: selectedSpecialty,
      date: scheduleTargetDate,
      time: scheduleTargetTime,
      durationMinutes: 45,
      status: appointmentStatus
    };

    saveAppointment(newApp);
    setIsScheduleModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('¿Desea cancelar y eliminar permanentemente este turno de la agenda terapéutica?')) {
      deleteAppointment(id);
      setInspectedApp(null);
    }
  };

  return (
    <div className="space-y-6" id="agenda-module-root">
      
      {/* Calendar Filters & Week Navigation row */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center" id="agenda-controls">
        
        {/* Navigation arrow buttons */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setWeekOffset(prev => prev - 1)}
            className="p-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl cursor-pointer"
            title="Semana anterior"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <button
            onClick={() => setWeekOffset(0)}
            className="px-4.5 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
          >
            Esta Semana
          </button>

          <button
            onClick={() => setWeekOffset(prev => prev + 1)}
            className="p-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl cursor-pointer"
            title="Semana subsiguiente"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <span className="text-sm font-semibold text-slate-800 font-display ml-2">
            Semana: {startOfWeekStr} al {endOfWeekStr}
          </span>
        </div>

        {/* Filters Select */}
        <div className="flex items-center gap-2">
          {forcedProfessionalFilterId && (
            <button
              onClick={() => {
                clearForcedFilter();
                setActiveProfessionalId('all');
              }}
              className="text-xs font-semibold bg-rose-50 border border-rose-100 text-rose-700 hover:bg-rose-150 py-2 px-3 rounded-xl cursor-pointer transition"
            >
              Borrar pre-filtro de {professionals.find(p => p.id === forcedProfessionalFilterId)?.name}
            </button>
          )}

          <div className="flex items-center gap-1.5 bg-white border border-slate-205 px-3 py-2 rounded-xl text-xs text-slate-600">
            <Users className="w-3.5 h-3.5 text-slate-400" />
            <span>Filtro de Agenda:</span>
            <select
              value={activeProfessionalId}
              onChange={(e) => setActiveProfessionalId(e.target.value)}
              className="font-semibold text-slate-800 bg-transparent py-0.5 pr-4 pl-0.5 focus:outline-none"
            >
              <option value="all">Vista General (Todos)</option>
              {professionals.map(pro => (
                <option key={pro.id} value={pro.id}>{pro.name} ({pro.specialty})</option>
              ))}
            </select>
          </div>
        </div>

      </div>

      {/* Main Weekly layout block */}
      <div className="bg-white rounded-3xl border border-slate-150 shadow-sm overflow-hidden" id="agenda-calendar-container">
        
        {/* Desk view Header containing Days column headers */}
        <div className="grid grid-cols-6 border-b border-sidebar border-slate-100 text-center bg-slate-50 text-xs font-semibold" id="agenda-desk-header">
          {/* Hour col header */}
          <div className="py-4 border-r border-slate-100 font-mono text-slate-400 flex items-center justify-center text-[10px] uppercase">
            <Clock className="w-3.5 h-3.5 mr-1" /> Horario
          </div>
          
          {/* Lunes to Viernes headers */}
          {weekDays.map((day) => {
            const isToday = new Date().toISOString().split('T')[0] === day.dateString;
            return (
              <div 
                key={day.dateString} 
                className={`py-3.5 border-r last:border-r-0 border-slate-100 flex flex-col justify-center leading-none ${
                  isToday ? 'bg-indigo-50/50 text-indigo-700' : 'text-slate-700'
                }`}
              >
                <div className="text-xs font-display font-bold mb-0.5">{day.name}</div>
                <div className="text-[10px] font-mono text-slate-400 font-semibold">{day.formatted}</div>
              </div>
            );
          })}
        </div>

        {/* Time slots row mapping */}
        <div className="divide-y divide-slate-100" id="agenda-slot-grid">
          {TIME_SLOTS.map((hourString) => (
            <div key={hourString} className="grid grid-cols-6 min-h-[58px]" id={`row-${hourString}`}>
              
              {/* Hour identifier label */}
              <div className="border-r border-slate-100 flex items-center justify-center font-mono text-xs text-slate-400 bg-slate-50 select-none">
                {hourString} Hs
              </div>

              {/* Mon to Fri cells for active row */}
              {weekDays.map((day) => {
                // Find visible appointment matching date & hour
                const app = activeAppointments.find(a => a.date === day.dateString && a.time === hourString);
                const patObj = app ? patients.find(p => p.id === app.patientId) : null;
                const proObj = app ? professionals.find(p => p.id === app.professionalId) : null;

                return (
                  <div 
                    key={day.dateString}
                    onClick={() => app ? setInspectedApp(app) : handleCellClick(day.dateString, hourString)}
                    className="p-1 border-r border-slate-100 last:border-r-0 transition-colors hover:bg-slate-50/55 cursor-pointer flex flex-col relative"
                  >
                    {app ? (() => {
                      const colMap = getSpecColors(app.specialty);
                      return (
                        <div 
                          className={`p-1.5 rounded-lg border text-left flex-1 flex flex-col justify-between transition-transform cursor-pointer ${colMap?.bg} ${colMap?.border} shadow-2xs hover:scale-[1.015]`}
                        >
                          <div className="min-w-0">
                            <span className="text-[10px] font-bold text-slate-850 truncate block leading-tight">
                              {patObj?.name || 'Paciente'}
                            </span>
                          </div>
                          
                          {/* Footer details */}
                          <div className="flex items-center justify-between text-[8px] font-mono leading-none mt-1">
                            <span className="text-slate-500 font-medium truncate shrink">
                              {activeProfessionalId === 'all' ? proObj?.name.split(' ')[1] : app.specialty}
                            </span>
                            
                            {/* status visual bullet indicator */}
                            <span 
                              className="w-1.5 h-1.5 rounded-full shrink-0" 
                              style={{ 
                                backgroundColor: app.status === 'Confirmado' ? '#3b82f6' : 
                                                 app.status === 'En curso' ? '#f59e0b' : 
                                                 app.status === 'Finalizado' ? '#10b981' : 
                                                 app.status === 'Ausente' ? '#ef4444' : '#64748b' 
                              }}
                              title={app.status}
                            ></span>
                          </div>
                        </div>
                      );
                    })() : (
                      /* Empty cell indicator displayed on Hover */
                      <div className="opacity-0 hover:opacity-100 flex-1 flex items-center justify-center text-slate-300 transition-opacity">
                        <Plus className="w-4 h-4 text-slate-400 font-bold" />
                      </div>
                    )}
                  </div>
                );
              })}

            </div>
          ))}
        </div>

      </div>

      {/* MODAL 1: SCHEDULE A NEW SESSION (CLICKED EMPTY CELL) */}
      {isScheduleModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="agenda-booking-modal">
          <div className="bg-white rounded-2xl w-full max-w-md border border-slate-100 shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-100 bg-slate-50/90 flex justify-between items-center text-slate-905">
              <h3 className="font-display font-semibold flex items-center gap-1.5 text-slate-900">
                <Calendar className="w-4 h-4 text-indigo-500" /> Agendar Turno Clínico
              </h3>
              <button onClick={() => setIsScheduleModalOpen(false)} className="text-slate-400">✕</button>
            </div>

            <form onSubmit={handleSaveAppointment} className="p-5 space-y-4 text-xs">
              
              {/* Target Datetime display read-only */}
              <div className="grid grid-cols-2 gap-3.5 font-mono text-[11px] p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-900">
                <div>Día: <strong className="font-semibold">{scheduleTargetDate}</strong></div>
                <div>Hora: <strong className="font-semibold">{scheduleTargetTime} Hs</strong></div>
              </div>

              {/* Patient Selector */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 block">Paciente</label>
                <select
                  required
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-250 rounded-xl focus:ring-1 focus:outline-none"
                >
                  <option value="">Seleccione al paciente...</option>
                  {patients.filter(p => p.status === 'Activo' || p.status === 'Pendiente').map((p) => (
                    <option key={p.id} value={p.id}>{p.name} (CI {p.documentId})</option>
                  ))}
                </select>
                <span className="text-[10px] text-slate-400 font-sans">Solo figuran pacientes con estados Activo o Pendiente en el centro.</span>
              </div>

              {/* Professional Select */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 block">Profesional a cargo</label>
                <select
                  required
                  value={selectedProfessionalId}
                  onChange={(e) => handleProfessionalChange(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-250 rounded-xl"
                >
                  <option value="">Seleccione terapeuta...</option>
                  {professionals.map((pr) => (
                    <option key={pr.id} value={pr.id}>{pr.name} ({pr.specialty})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                {/* Auto specialty representing therapists */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-400 block">Especialidad (Auto-bloqueado)</label>
                  <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl font-semibold text-slate-700 font-mono">
                    {selectedSpecialty || 'Ninguna'}
                  </div>
                </div>

                {/* status of turn */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">Estado del Turno</label>
                  <select
                    value={appointmentStatus}
                    onChange={(e) => setAppointmentStatus(e.target.value as AppointmentStatus)}
                    className="w-full p-2.5 bg-white border border-slate-250 rounded-xl font-medium"
                  >
                    <option value="Programado">📅 Programado</option>
                    <option value="Confirmado">👍 Confirmado</option>
                    <option value="En curso">🔄 En curso</option>
                    <option value="Finalizado">✔️ Asiste (Finalizado)</option>
                    <option value="Ausente">❌ Inasistencia (Ausente)</option>
                    <option value="Cancelado">🔄 Reprogramado (Cancelado)</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-105 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsScheduleModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-slate-655 font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold shadow-xs"
                >
                  Crear Turno
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: INSPECT APPOINTMENT DETAIL AND CHANGE STATES */}
      {inspectedApp && (() => {
        const pat = patients.find(p => p.id === inspectedApp.patientId);
        const pro = professionals.find(p => p.id === inspectedApp.professionalId);
        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="agenda-inspector-modal">
            <div className="bg-white rounded-2xl w-full max-w-sm border border-slate-100 shadow-2xl overflow-hidden">
              <div className="p-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center text-slate-900">
                <h3 className="font-display font-semibold">Inspeccionar Turno Terapéutico</h3>
                <button onClick={() => setInspectedApp(null)} className="text-slate-405 hover:text-slate-800">✕</button>
              </div>

              <div className="p-5 space-y-4 text-xs">
                {/* Details layout */}
                <div className="space-y-3.5">
                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Paciente</span>
                    <strong className="text-base text-slate-900 block font-sans">{pat?.name || 'Paciente'}</strong>
                    <span className="text-[10px] text-slate-450 font-mono">CI {pat?.documentId} · Tel {pat?.phone}</span>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Terapeuta asignado</span>
                    <strong className="text-sm text-slate-855 block">{pro?.name}</strong>
                    <span className="text-[10px] text-slate-400 font-mono">{inspectedApp.specialty} · {pro?.license}</span>
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl grid grid-cols-2 gap-4 font-mono">
                    <div>FECHA: <strong>{inspectedApp.date}</strong></div>
                    <div>HORARIO: <strong>{inspectedApp.time} Hs</strong></div>
                  </div>

                  {/* Change status combo */}
                  <div className="space-y-1 pt-2 border-t border-slate-100">
                    <label className="font-semibold text-slate-700">Actualizar Estado del Turno</label>
                    <select
                      value={inspectedApp.status}
                      onChange={(e) => {
                        const newStatus = e.target.value as AppointmentStatus;
                        updateAppointmentStatus(inspectedApp.id, newStatus);
                        setInspectedApp(prev => prev ? { ...prev, status: newStatus } : null);
                      }}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-medium text-slate-800"
                    >
                      <option value="Programado">📅 Programado</option>
                      <option value="Confirmado">👍 Confirmado</option>
                      <option value="En curso">🔄 En curso</option>
                      <option value="Finalizado">✔️ Asiste (Finalizado)</option>
                      <option value="Ausente">❌ Inasistencia (Ausente)</option>
                      <option value="Cancelado">🔄 Reprogramado (Cancelado)</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-105 flex gap-2 justify-between">
                  <button
                    onClick={() => handleDelete(inspectedApp.id)}
                    className="flex items-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-105 rounded-lg font-semibold"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Cancelar Cita
                  </button>
                  <button
                    onClick={() => setInspectedApp(null)}
                    className="px-4.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-semibold"
                  >
                    Salir
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
};
