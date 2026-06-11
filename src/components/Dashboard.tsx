/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useApp } from '../AppContext';
import { 
  Users, Calendar, CheckCircle2, Clock, AlertCircle, TrendingUp, Sparkles, LogIn,
  Briefcase, Activity, ChevronRight, UserCheck, CalendarCheck2, MapPin
} from 'lucide-react';
import { getRelativeDateString } from '../initialData';
import { CentroCrecerLogo } from './CentroCrecerLogo';

export const Dashboard: React.FC = () => {
  const { patients, professionals, appointments, updateAppointmentStatus } = useApp();

  // Basic Stats
  const activePatients = patients.filter(p => p.status === 'Activo').length;
  const pendingPatients = patients.filter(p => p.status === 'Pendiente').length;
  const waitingPatients = patients.filter(p => p.status === 'Lista de espera').length;
  
  // Today's date YYYY-MM-DD
  const todayStr = new Date().toISOString().split('T')[0];
  
  const todayAppointments = appointments.filter(a => a.date === todayStr);
  const totalToday = todayAppointments.length;
  const confirmedToday = todayAppointments.filter(a => a.status === 'Confirmado').length;
  const inProgressToday = todayAppointments.filter(a => a.status === 'En curso').length;
  const completedToday = todayAppointments.filter(a => a.status === 'Finalizado').length;
  const pendingToday = todayAppointments.filter(a => a.status === 'Programado').length;

  // Specialties breakdown
  const specialtyCounts = professionals.reduce((acc, current) => {
    acc[current.specialty] = (acc[current.specialty] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Determine professional load
  const loadData = professionals.map(prof => {
    const count = appointments.filter(a => a.professionalId === prof.id).length;
    const capacity = prof.weeklyHoursLimit;
    const percentage = Math.min(100, Math.round((count / capacity) * 100));
    return {
      name: prof.name,
      specialty: prof.specialty,
      color: prof.color,
      count,
      capacity,
      percentage
    };
  });

  return (
    <div className="space-y-8 animate-fade-in" id="dashboard-container">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-700 via-[#1E40AF] to-indigo-900 rounded-2xl p-6 md:p-8 text-white card-shadow relative overflow-hidden" id="dashboard-welcome">
        <div className="absolute right-0 top-0 -mt-12 -mr-12 w-96 h-96 bg-blue-500 rounded-full opacity-10 blur-3xl"></div>
        <div className="absolute left-1/3 bottom-0 -mb-16 w-80 h-80 bg-purple-500 rounded-full opacity-15 blur-3xl"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-3 py-1 rounded-full text-blue-100 text-xs font-medium mb-1 select-none">
              <Sparkles className="w-3.5 h-3.5 text-blue-200" />
              Panel de Gestión Unificada · Centro Crecer v2.4
            </div>
            
            <div className="space-y-1">
              <h1 className="text-3xl md:text-4xl font-display font-semibold tracking-tight text-white leading-none">
                Centro Crecer
              </h1>
              <p className="text-blue-150 font-mono text-xs font-bold uppercase tracking-wider">Centro Interdisciplinario Integral</p>
            </div>
            
            <p className="text-blue-100 text-sm leading-relaxed max-w-xl">
              Consulte métricas clave de asistencia, estados de pacientes activos en psicología, psicopedagogía, fonoaudiología y terapia ocupacional. Edite agendas y registre sesiones clínicas en tiempo real.
            </p>
            
            <div className="flex flex-wrap gap-4 items-center pt-2">
              <div className="flex items-center gap-1 text-xs text-blue-150 font-medium">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>18 de Julio 292, Colonia del Sacramento, Uruguay</span>
              </div>
            </div>
          </div>

          {/* Logo overlay block inside welcome */}
          <div className="bg-white/10 p-3.5 rounded-3xl border border-white/15 shadow-xl shrink-0 self-center md:self-auto flex items-center justify-center">
            <CentroCrecerLogo size="lg" variant="white-icon" />
          </div>
        </div>
      </div>

      {/* Numerical Indicators Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" id="dashboard-metrics-grid">
        {/* Metric 1 */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 card-shadow transition hover:shadow-md" id="metric-patients">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-slate-500 text-xs font-medium uppercase tracking-wider">Pacientes Activos</span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-display font-semibold text-slate-900">{activePatients}</span>
                <span className="text-emerald-600 text-xs font-semibold flex items-center gap-0.5">
                  <TrendingUp className="w-3 h-3" /> +12%
                </span>
              </div>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between text-xs text-slate-400">
            <span>En espera: <strong className="text-slate-750">{waitingPatients}</strong></span>
            <span>Pendientes: <strong className="text-slate-750">{pendingPatients}</strong></span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 card-shadow transition hover:shadow-md" id="metric-appointments">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-slate-500 text-xs font-medium uppercase tracking-wider">Citas de Hoy</span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-display font-semibold text-slate-900">{totalToday}</span>
                <span className="text-slate-400 text-xs">turnos asignados</span>
              </div>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex gap-4 text-xs">
            <span className="flex items-center gap-1 text-slate-500">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span> Conf: {confirmedToday}
            </span>
            <span className="flex items-center gap-1 text-slate-500">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span> Curso: {inProgressToday}
            </span>
            <span className="flex items-center gap-1 text-slate-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Fin: {completedToday}
            </span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 card-shadow transition hover:shadow-md" id="metric-therapists">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-slate-500 text-xs font-medium uppercase tracking-wider">Profesionales Activos</span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-display font-semibold text-slate-900">{professionals.length}</span>
                <span className="text-slate-400 text-xs">disponibles</span>
              </div>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <Briefcase className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-1 text-[11px] text-slate-500 font-mono">
            <div>PSI: <strong className="text-slate-700">{specialtyCounts['Psicología'] || 0}</strong></div>
            <div>PSP: <strong className="text-slate-700">{specialtyCounts['Psicopedagogía'] || 0}</strong></div>
            <div>FON: <strong className="text-slate-705">{specialtyCounts['Fonoaudiología'] || 0}</strong></div>
            <div>TO: <strong className="text-slate-705">{specialtyCounts['Terapia Ocupacional'] || 0}</strong></div>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 card-shadow transition hover:shadow-md" id="metric-efficiency">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-slate-500 text-xs font-medium uppercase tracking-wider">Efectividad de Asistencia</span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-display font-semibold text-slate-900">92%</span>
                <span className="text-emerald-600 text-xs font-semibold">+4.5%</span>
              </div>
            </div>
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-slate-400">
            <span className="inline-block w-2.5 h-2.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold text-center leading-tight">✔</span>
            <span>Excelente índice de puntualidad este mes.</span>
          </div>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="dashboard-split-layout">
        
        {/* Left 2 Columns: Schedule and load metrics */}
        <div className="lg:col-span-2 space-y-8" id="dashboard-left-panel">
          
          {/* Upcoming Shifts Section */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 card-shadow" id="dashboard-upcoming-appointments">
            <div className="flex justify-between items-center mb-6">
              <div className="space-y-1">
                <h3 className="text-lg font-display font-semibold text-slate-900 flex items-center gap-2">
                  <CalendarCheck2 className="w-5 h-5 text-blue-600" />
                  Próximos Turnos de la Jornada
                </h3>
                <p className="text-slate-500 text-xs">Historial consolidado de citas para hoy en el centro.</p>
              </div>
              <span className="bg-blue-50 text-blue-700 text-xs font-mono font-medium px-2.5 py-1 rounded-full border border-blue-100">
                {todayAppointments.length} Turnos hoy
              </span>
            </div>

            {todayAppointments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center" id="dashboard-empty-schedule">
                <div className="p-4 bg-slate-50 rounded-full mb-3 text-slate-400">
                  <Calendar className="w-8 h-8" />
                </div>
                <h4 className="text-slate-700 text-sm font-medium">Sin turnos registrados para hoy</h4>
                <p className="text-slate-400 text-xs max-w-sm mt-1">Todas las citas se han distribuido en días hábiles de lunes a viernes.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100" id="dashboard-shifts-list">
                {todayAppointments.map((app) => {
                  const patient = patients.find(p => p.id === app.patientId);
                  const professional = professionals.find(p => p.id === app.professionalId);
                  
                  return (
                    <div key={app.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 flex flex-col items-center justify-center rounded-xl bg-slate-50 border border-slate-100 shrink-0 font-mono">
                          <span className="text-slate-900 font-semibold text-sm leading-tight">{app.time}</span>
                          <span className="text-slate-400 text-[10px] uppercase">Hora</span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-slate-900 font-semibold text-sm">{patient?.name || 'Paciente'}</span>
                            <span className="text-xs bg-slate-150 px-2 py-0.5 rounded-full text-slate-600 border border-slate-200">CI {patient?.documentId}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                            <span 
                              className="text-[10px] font-bold uppercase py-0.5 px-2 rounded" 
                              style={{ 
                                backgroundColor: `${app.specialty === 'Psicología' ? '#fae8ff' : app.specialty === 'Psicopedagogía' ? '#dbeafe' : app.specialty === 'Fonoaudiología' ? '#dcfce7' : '#ffedd5'}`, 
                                color: `${app.specialty === 'Psicología' ? '#86198f' : app.specialty === 'Psicopedagogía' ? '#1e40af' : app.specialty === 'Fonoaudiología' ? '#166534' : '#9a3412'}` 
                              }}
                            >
                              {app.specialty}
                            </span>
                            <span className="text-xs text-slate-400 flex items-center gap-1">
                              Con <strong className="text-slate-600 font-medium">{professional?.name || 'Terapeuta'}</strong>
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Appointment State Actions */}
                      <div className="flex items-center gap-2 justify-end self-end sm:self-auto">
                        <div className="relative group">
                          <select
                            value={app.status}
                            onChange={(e) => updateAppointmentStatus(app.id, e.target.value as any)}
                            className={`text-xs px-2.5 py-1.5 rounded-lg border font-medium focus:ring-1 focus:outline-none transition-colors ${
                              app.status === 'Confirmado' ? 'bg-blue-50 text-blue-700 border-blue-200 focus:ring-blue-500' :
                              app.status === 'En curso' ? 'bg-amber-50 text-amber-700 border-amber-200 focus:ring-amber-500' :
                              app.status === 'Finalizado' ? 'bg-emerald-50 text-emerald-700 border-emerald-200 focus:ring-emerald-500' :
                              app.status === 'Ausente' ? 'bg-rose-50 text-rose-700 border-rose-200 focus:ring-rose-500' :
                              app.status === 'Cancelado' ? 'bg-slate-50 text-slate-700 border-slate-200 focus:ring-slate-500' :
                              'bg-slate-50 text-slate-600 border-slate-200 focus:ring-slate-500'
                            }`}
                          >
                            <option value="Programado">Programado</option>
                            <option value="Confirmado">Confirmado</option>
                            <option value="En curso">En curso</option>
                            <option value="Finalizado">Finalizado</option>
                            <option value="Ausente">Ausente</option>
                            <option value="Cancelado">Cancelado</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Load and Limit chart of professionals */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 card-shadow" id="dashboard-therapist-workloads">
            <div className="space-y-1 mb-6">
              <h3 className="text-lg font-display font-semibold text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                Carga Semanal de Turnos por Profesional
              </h3>
              <p className="text-slate-500 text-xs">Gráfico interactivo de turnos agendados respecto al límite del profesional (Matrícula activa).</p>
            </div>

            <div className="space-y-6" id="workload-chart-wrapper">
              {loadData.map((data, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <div>
                      <span className="font-semibold text-slate-900">{data.name}</span>
                      <span className="text-slate-400 text-[10px] ml-2 uppercase font-mono">({data.specialty})</span>
                    </div>
                    <div className="text-slate-500">
                      <strong className="text-slate-800">{data.count}</strong> / {data.capacity} turnos semanales
                    </div>
                  </div>

                  {/* Pure HTML/CSS styled progress bar */}
                  <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden flex">
                    <div 
                      className="h-full rounded-full transition-all duration-500 ease-out"
                      style={{ 
                        width: `${data.percentage}%`,
                        backgroundColor: data.color
                      }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-400">Porcentaje de ocupación:</span>
                    <span className="font-semibold text-slate-700">{data.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right 1 Column: Mini summary items and Available therapists */}
        <div className="space-y-8" id="dashboard-right-panel">
          
          {/* Disponibilidad Terapeutas */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 card-shadow" id="dashboard-available-therapists">
            <h3 className="text-base font-display font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-blue-600" />
              Estado de Profesionales
            </h3>
            
            <div className="space-y-4" id="professionals-availability-list">
              {professionals.map((prof) => (
                <div key={prof.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: prof.color }}></span>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900">{prof.name}</h4>
                      <p className="text-slate-400 text-xs font-mono">{prof.specialty} · {prof.license}</p>
                    </div>
                  </div>
                  
                  <span className={`text-[10px] font-medium px-2.5 py-1 rounded-full border ${
                    prof.status === 'Disponible' 
                      ? 'bg-emerald-50 text-emerald-705 border-emerald-100' 
                      : prof.status === 'Parcialmente disponible'
                      ? 'bg-amber-50 text-amber-705 border-amber-100'
                      : 'bg-rose-50 text-rose-705 border-rose-100'
                  }`}>
                    {prof.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick SaaS Tip Info card */}
          <div className="bg-blue-50/70 p-6 rounded-2xl border border-blue-100 relative overflow-hidden" id="dashboard-info-card">
            <div className="absolute right-0 top-0 -mt-6 -mr-6 w-24 h-24 bg-blue-500/10 rounded-full"></div>
            <div className="flex gap-3">
              <div className="bg-blue-600 text-white p-2 rounded-lg h-9 w-9 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-blue-900 font-semibold text-sm">Registro Multifirma</h4>
                <p className="text-blue-950 text-xs leading-relaxed">
                  Las <strong>sesiones clínicas</strong> se guardan automáticamente por especialidad. Si un paciente tiene activas dos o más especialidades, las fichas se segregan automáticamente por terapeuta para garantizar la confidencialidad técnica.
                </p>
                <div className="pt-2 text-[10px] font-semibold text-blue-700 uppercase flex items-center gap-1">
                  <span>Revisar Historial</span>
                  <ChevronRight className="w-3 h-3" />
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
