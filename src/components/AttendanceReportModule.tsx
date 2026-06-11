/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../AppContext';
import { Patient, Appointment, Specialty, ReferralSource, AppointmentStatus } from '../types';
import { 
  Users, Search, Calendar, Filter, Download, CheckCircle2, XCircle, 
  AlertCircle, Printer, TrendingUp, RefreshCw, BarChart3, ChevronRight, CheckSquare, FileText
} from 'lucide-react';

export const AttendanceReportModule: React.FC = () => {
  const { patients, appointments, professionals } = useApp();

  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [referralFilter, setReferralFilter] = useState<string>('all');
  const [specialtyFilter, setSpecialtyFilter] = useState<string>('all');
  
  // Date Range (defaulting to the current month: June 2026)
  const [startDate, setStartDate] = useState('2026-06-01');
  const [endDate, setEndDate] = useState('2026-06-30');

  // Selected Patient for detailed sessions breakdown drill-down
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  // Quick Preset Handlers
  const handleSetPreset = (preset: 'all' | 'thisMonth' | 'lastMonth') => {
    const today = new Date('2026-06-06'); // Stabilized date reference as per constraints
    if (preset === 'all') {
      setStartDate('2026-01-01');
      setEndDate('2026-12-31');
    } else if (preset === 'thisMonth') {
      setStartDate('2026-06-01');
      setEndDate('2026-06-30');
    } else if (preset === 'lastMonth') {
      setStartDate('2026-05-01');
      setEndDate('2026-05-31');
    }
  };

  // 1. Filter appointments within selected date range (+ optional specialty)
  const filteredAppointments = useMemo(() => {
    return appointments.filter(app => {
      // Date boundary check
      if (startDate && app.date < startDate) return false;
      if (endDate && app.date > endDate) return false;
      
      // Specialty check
      if (specialtyFilter !== 'all' && app.specialty !== specialtyFilter) return false;
      
      return true;
    });
  }, [appointments, startDate, endDate, specialtyFilter]);

  // 2. Generate metrics per patient
  const patientMetrics = useMemo(() => {
    // Return an array of metrics for each patient including BPS/Camec/Evangélico/Particular details
    return patients.map(pat => {
      // Find appointments specifically for this patient
      const patApps = filteredAppointments.filter(app => app.patientId === pat.id);

      // Group counts
      let presentCount = 0;   // Status: 'Finalizado'
      let absentCount = 0;    // Status: 'Ausente'
      let cancelledCount = 0; // Status: 'Cancelado'
      let scheduledCount = 0; // Status: 'Programado', 'Confirmado', 'En curso'

      patApps.forEach(app => {
        if (app.status === 'Finalizado') {
          presentCount++;
        } else if (app.status === 'Ausente') {
          absentCount++;
        } else if (app.status === 'Cancelado') {
          cancelledCount++;
        } else {
          scheduledCount++;
        }
      });

      const totalAccounted = presentCount + absentCount;
      const attendanceRate = totalAccounted > 0 ? Math.round((presentCount / totalAccounted) * 100) : 100;
      const totalSessions = patApps.length;

      return {
        patient: pat,
        totalSessions,
        presentCount,
        absentCount,
        cancelledCount,
        scheduledCount,
        attendanceRate,
        appointmentsList: patApps
      };
    });
  }, [patients, filteredAppointments]);

  // 3. Filter metrics by search name/CI and ReferralSource
  const filteredMetrics = useMemo(() => {
    return patientMetrics.filter(m => {
      const matchesSearch = m.patient.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            m.patient.documentId.includes(searchTerm);
      const matchesReferral = referralFilter === 'all' || m.patient.referralSource === referralFilter;
      return matchesSearch && matchesReferral;
    });
  }, [patientMetrics, searchTerm, referralFilter]);

  // 4. General summaries for the head banner
  const globalSummaries = useMemo(() => {
    let totalSessions = 0;
    let totalPresent = 0;
    let totalAbsent = 0;
    let totalCancelled = 0;

    filteredMetrics.forEach(m => {
      totalPresent += m.presentCount;
      totalAbsent += m.absentCount;
      totalCancelled += m.cancelledCount;
      totalSessions += m.totalSessions;
    });

    const totalAccounted = totalPresent + totalAbsent;
    const averageRate = totalAccounted > 0 ? Math.round((totalPresent / totalAccounted) * 100) : 100;

    return {
      totalSessions,
      totalPresent,
      totalAbsent,
      totalCancelled,
      averageRate
    };
  }, [filteredMetrics]);

  // CSV Export Utility
  const handleExportCSV = () => {
    const headers = [
      'Nombre Paciente', 
      'Documento CI', 
      'Procedencia/Convenio', 
      'Estado Cliente', 
      'Sesiones Totales', 
      'Asistencias (Finalizado)', 
      'Inasistencias (Ausente)', 
      'Canceladas', 
      'Tasa de Asistencia (%)'
    ];

    const rows = filteredMetrics.map(m => [
      `"${m.patient.name}"`,
      `"${m.patient.documentId}"`,
      `"${m.patient.referralSource || 'Particular'}"`,
      `"${m.patient.status}"`,
      m.totalSessions,
      m.presentCount,
      m.absentCount,
      m.cancelledCount,
      `"${m.attendanceRate}%"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Reporte_Asistencias_${startDate}_a_${endDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Print Report Utility
  const handlePrint = () => {
    window.print();
  };

  // Highlight rows based on warning thresholds (e.g. low attendance under 75%)
  const getAttendanceRateColor = (rate: number, hasSessions: boolean) => {
    if (!hasSessions) return 'text-slate-400 font-medium';
    if (rate >= 90) return 'text-emerald-700 bg-emerald-50 border-emerald-100 font-bold';
    if (rate >= 75) return 'text-blue-700 bg-blue-50 border-blue-105 font-medium';
    return 'text-rose-700 bg-rose-50 border-rose-100 font-bold';
  };

  const selectedPatientData = useMemo(() => {
    if (!selectedPatientId) return null;
    return filteredMetrics.find(m => m.patient.id === selectedPatientId);
  }, [selectedPatientId, filteredMetrics]);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" id="attendance-report-module">
      
      {/* Upper Title Block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-sky-50 text-sky-700 text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full mb-2">
            <BarChart3 className="w-3.5 h-3.5" />
            Centro de Costos · Reportes
          </div>
          <h2 className="text-2xl md:text-3xl font-display font-medium text-slate-800 tracking-tight">
            Reporte de Asistencia y Ausentismo
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Métricas de asistencia consolidada para informes financieros, liquidaciones de convenios (BPS, Camec, Evangélico) y auditorías.
          </p>
        </div>

        {/* Action Button Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-250 py-2.5 px-4 rounded-xl text-sm font-semibold select-none cursor-pointer transition-colors"
            title="Exportar a Excel / CSV"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Exportar CSV</span>
          </button>
          
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 px-4 rounded-xl text-sm font-semibold select-none cursor-pointer transition-colors shadow-xs"
            title="Imprimir copia de reporte"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir</span>
          </button>
        </div>
      </div>

      {/* Preset & Custom Filters Board */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-3xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">Periodo rápido:</span>
            <button 
              onClick={() => handleSetPreset('thisMonth')} 
              className={`text-xs px-3 py-1.5 rounded-lg border font-semibold transition ${
                startDate === '2026-06-01' && endDate === '2026-06-30'
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                  : 'bg-slate-50 border-slate-200 text-slate-650 hover:bg-slate-100'
              }`}
            >
              Mes Actual (Junio)
            </button>
            <button 
              onClick={() => handleSetPreset('lastMonth')} 
              className={`text-xs px-3 py-1.5 rounded-lg border font-semibold transition ${
                startDate === '2026-05-01' && endDate === '2026-05-31'
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                  : 'bg-slate-50 border-slate-200 text-slate-650 hover:bg-slate-100'
              }`}
            >
              Mes Anterior (Mayo)
            </button>
            <button 
              onClick={() => handleSetPreset('all')} 
              className={`text-xs px-3 py-1.5 rounded-lg border font-semibold transition ${
                startDate === '2026-01-01' && endDate === '2026-12-31'
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                  : 'bg-slate-50 border-slate-200 text-slate-650 hover:bg-slate-100'
              }`}
            >
              Año Completo 2026
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 tracking-wider">
            <span>RANGO ACTUAL:</span>
            <span className="bg-slate-100 text-slate-700 font-mono py-1 px-2.5 rounded-md border border-slate-150">
              {startDate} al {endDate}
            </span>
          </div>
        </div>

        {/* Filters Matrix */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 pt-2 border-t border-slate-100">
          
          {/* Custom Date From */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block">Desde fecha</label>
            <div className="relative">
              <Calendar className="absolute left-2.5 top-3 w-3.5 h-3.5 text-slate-400" />
              <input 
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full text-xs pl-8 pr-2 py-2 bg-slate-50 border border-slate-205 rounded-lg focus:outline-none"
              />
            </div>
          </div>

          {/* Custom Date To */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block">Hasta fecha</label>
            <div className="relative">
              <Calendar className="absolute left-2.5 top-3 w-3.5 h-3.5 text-slate-400" />
              <input 
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full text-xs pl-8 pr-2 py-2 bg-slate-50 border border-slate-205 rounded-lg focus:outline-none"
              />
            </div>
          </div>

          {/* Search Term Input */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block">Paciente / Documento CI</label>
            <div className="relative">
              <Search className="absolute left-2.5 top-3 w-3.5 h-3.5 text-slate-400" />
              <input 
                type="text"
                placeholder="Nombre o CI..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-xs pl-8 pr-2.5 py-2 bg-slate-50 border border-slate-205 rounded-lg focus:outline-none"
              />
            </div>
          </div>

          {/* Referral Entity Selector */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block">Procedencia / Convenio</label>
            <select
              value={referralFilter}
              onChange={(e) => setReferralFilter(e.target.value)}
              className="w-full text-xs p-2 bg-slate-50 border border-slate-205 rounded-lg focus:outline-none font-medium"
            >
              <option value="all">Socio / Todos</option>
              <option value="BPS">BPS</option>
              <option value="Camec">Camec (Mutualista)</option>
              <option value="Evangélico">Evangélico (Mutualista)</option>
              <option value="Particular">Particular (Privado)</option>
            </select>
          </div>

          {/* Specialities Filter */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block">Rama Especialidad</label>
            <select
              value={specialtyFilter}
              onChange={(e) => setSpecialtyFilter(e.target.value)}
              className="w-full text-xs p-2 bg-slate-50 border border-slate-205 rounded-lg focus:outline-none font-medium"
            >
              <option value="all">Especialidad / Todas</option>
              <option value="Psicología">Psicología</option>
              <option value="Psicopedagogía">Psicopedagogía</option>
              <option value="Fonoaudiología">Fonoaudiología</option>
              <option value="Terapia Ocupacional">Terapia Ocupacional</option>
            </select>
          </div>

        </div>
      </div>

      {/* Quick Summary Cards (Bento metrics row for Cost Center) */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        
        <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-3">
          <div className="p-2.5 bg-slate-50 border border-slate-100 text-slate-600 rounded-lg shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] block font-bold text-slate-450 uppercase tracking-wider font-mono">Turnos Totales</span>
            <span className="text-xl font-bold text-slate-800 leading-none">{globalSummaries.totalSessions}</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-3">
          <div className="p-2.5 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-lg shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] block font-bold text-slate-450 uppercase tracking-wider font-mono">Presentes (Asistió)</span>
            <span className="text-xl font-bold text-emerald-700 leading-none">{globalSummaries.totalPresent}</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-3">
          <div className="p-2.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-lg shrink-0">
            <XCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] block font-bold text-slate-450 uppercase tracking-wider font-mono">Ausentes (Faltas)</span>
            <span className="text-xl font-bold text-rose-700 leading-none">{globalSummaries.totalAbsent}</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-3">
          <div className="p-2.5 bg-slate-50 border border-slate-100 text-slate-500 rounded-lg shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] block font-bold text-slate-450 uppercase tracking-wider font-mono">Canceladas</span>
            <span className="text-xl font-bold text-slate-600 leading-none">{globalSummaries.totalCancelled}</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-3 col-span-2 md:col-span-1">
          <div className="p-2.5 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-lg shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] block font-bold text-slate-450 uppercase tracking-wider font-mono">Tasa Asist. Promedio</span>
            <span className="text-xl font-bold text-indigo-750 leading-none">{globalSummaries.averageRate}%</span>
          </div>
        </div>

      </div>

      {/* Main Consolidated Table Block */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 bg-slate-50 border-b border-slate-150 flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-500" />
            Consolidado por Paciente ({filteredMetrics.length} registrados)
          </h3>
          <span className="text-xs font-mono text-slate-400">Filtrado por Convenio: <strong className="text-slate-600 uppercase">{referralFilter}</strong></span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-150 text-[10px] uppercase font-mono tracking-wider font-semibold text-slate-450">
                <th className="py-3 px-4">Paciente</th>
                <th className="py-3 px-4">Documento / CI</th>
                <th className="py-3 px-4">Procedencia / Convenio</th>
                <th className="py-3 px-4 text-center">Sesiones Programadas</th>
                <th className="py-3 px-4 text-center text-emerald-700">Asistió (Confirmadas)</th>
                <th className="py-3 px-4 text-center text-rose-700">Falta (Inasistencias)</th>
                <th className="py-3 px-4 text-center text-slate-500">Cancelados</th>
                <th className="py-3 px-4 text-center">Tasa Asistencia</th>
                <th className="py-3 px-4 text-center">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredMetrics.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400 font-medium">
                    <CheckSquare className="w-8 h-8 mx-auto text-slate-250 mb-2 stroke-1" />
                    No se registraron turnos en este periodo rápido o con los filtros activos.
                  </td>
                </tr>
              ) : (
                filteredMetrics.map(({ patient, totalSessions, presentCount, absentCount, cancelledCount, attendanceRate }) => {
                  const isSelected = selectedPatientId === patient.id;
                  return (
                    <tr 
                      key={patient.id}
                      className={`hover:bg-slate-50/50 transition-colors ${isSelected ? 'bg-indigo-50/20' : ''}`}
                    >
                      {/* Name / Initials */}
                      <td className="py-3.5 px-4 font-bold text-slate-800">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center font-display font-semibold text-slate-700 uppercase p-0.5 text-[10px]">
                            {patient.name.split(' ').map(n=>n[0]).join('').substring(0,2)}
                          </div>
                          <span className="truncate max-w-[180px] block" title={patient.name}>{patient.name}</span>
                        </div>
                      </td>

                      {/* Document CI */}
                      <td className="py-3.5 px-4 font-mono text-slate-500">{patient.documentId}</td>

                      {/* Referral source */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-block text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded border ${
                          patient.referralSource === 'BPS' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                          patient.referralSource === 'Camec' ? 'bg-sky-50 text-sky-700 border-sky-200' :
                          patient.referralSource === 'Evangélico' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                          'bg-slate-50 text-slate-700 border-slate-200'
                        }`}>
                          {patient.referralSource || 'Particular'}
                        </span>
                      </td>

                      {/* Total sessions */}
                      <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-800 bg-slate-50/40">{totalSessions}</td>

                      {/* Present sessions count */}
                      <td className="py-3.5 px-4 text-center font-mono font-bold text-emerald-700 bg-emerald-50/10">{presentCount}</td>

                      {/* Absent sessions count */}
                      <td className="py-3.5 px-4 text-center font-mono font-bold text-rose-700 bg-rose-50/10">{absentCount}</td>

                      {/* Cancelled sessions count */}
                      <td className="py-3.5 px-4 text-center font-mono text-slate-500">{cancelledCount}</td>

                      {/* Attendance rate with styled label warnings */}
                      <td className="py-3.5 px-4 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wide border ${getAttendanceRateColor(attendanceRate, totalSessions > 0)}`}>
                          {totalSessions > 0 ? `${attendanceRate}%` : 'N/A'}
                        </span>
                      </td>

                      {/* Drills down detail toggle button */}
                      <td className="py-3.5 px-4 text-center">
                        <button 
                          onClick={() => setSelectedPatientId(isSelected ? null : patient.id)}
                          className={`p-1.5 rounded-lg border text-xs cursor-pointer select-none transition ${
                            isSelected 
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs' 
                              : 'bg-white hover:bg-slate-50 text-indigo-650 border-slate-250'
                          }`}
                          title="Ver desglose de turnos individuales"
                        >
                          {isSelected ? 'Ocultar' : 'Ver Turnos'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* drill down detail panel for selected patient */}
      {selectedPatientId && selectedPatientData && (
        <div className="bg-slate-800 text-slate-200 p-6 rounded-2xl border border-slate-700 shadow-xl space-y-4" id="drill-down-sessions-panel">
          <div className="flex items-center justify-between pb-3 border-b border-slate-700">
            <div>
              <h4 className="text-md font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-400" />
                Desglose de Sesiones Planificadas: <span className="text-indigo-300">{selectedPatientData.patient.name}</span>
              </h4>
              <p className="text-xs text-slate-400 mt-1">
                Mostrando turnos individuales agendados dentro del periodo filtrado ({startDate} al {endDate})
              </p>
            </div>
            
            <button 
              onClick={() => setSelectedPatientId(null)}
              className="text-xs font-semibold px-2.5 py-1 bg-slate-700 hover:bg-slate-650 text-slate-200 rounded-lg select-none cursor-pointer"
            >
              Cerrar Desglose
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 bg-slate-750 p-4 rounded-xl border border-slate-700/50 text-center">
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-mono mb-1">Procedencia</span>
              <strong className="text-sm font-bold block text-white">{selectedPatientData.patient.referralSource || 'Particular'}</strong>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-mono mb-1">Total Turnos</span>
              <strong className="text-sm font-bold block text-indigo-300">{selectedPatientData.totalSessions}</strong>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-mono mb-1">Asistió</span>
              <strong className="text-sm font-bold block text-emerald-400">{selectedPatientData.presentCount}</strong>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-mono mb-1">Inasistencias</span>
              <strong className="text-sm font-bold block text-rose-400">{selectedPatientData.absentCount}</strong>
            </div>
          </div>

          {/* Sessions List */}
          <div className="overflow-x-auto rounded-xl border border-slate-700/50 bg-slate-900">
            <table className="w-full text-left text-xs text-slate-300">
              <thead>
                <tr className="bg-slate-950 text-[9px] uppercase font-mono text-slate-400 border-b border-slate-700">
                  <th className="py-2.5 px-3">Fecha</th>
                  <th className="py-2.5 px-3">Hora</th>
                  <th className="py-2.5 px-3">Especialidad</th>
                  <th className="py-2.5 px-3">Terapeuta asignado</th>
                  <th className="py-2.5 px-3 text-right">Duración</th>
                  <th className="py-2.5 px-3 text-center">Estado del Turno</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {selectedPatientData.appointmentsList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-slate-500">
                      No hay citas registradas en el periodo seleccionado para este paciente.
                    </td>
                  </tr>
                ) : (
                  selectedPatientData.appointmentsList.map((app) => {
                    const therapist = professionals.find(p => p.id === app.professionalId);
                    return (
                      <tr key={app.id} className="hover:bg-slate-800/50">
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-200">{app.date}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-400">{app.time} hs</td>
                        <td className="py-2.5 px-3">
                          <span className="font-semibold block">{app.specialty}</span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-200">{therapist ? therapist.name : 'No asignado'}</td>
                        <td className="py-2.5 px-3 text-right font-mono text-slate-400">{app.durationMinutes} min</td>
                        <td className="py-2.5 px-3 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                            app.status === 'Finalizado' ? 'bg-emerald-500/20 text-emerald-300' :
                            app.status === 'Ausente' ? 'bg-rose-500/20 text-rose-300' :
                            app.status === 'Cancelado' ? 'bg-slate-700 text-slate-400' :
                            'bg-blue-500/20 text-blue-300'
                          }`}>
                            {app.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Printing guidelines block - only visible on web print */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #attendance-report-module, #attendance-report-module * {
            visibility: visible;
          }
          #attendance-report-module {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          input, select {
            border: none !important;
            background: transparent !important;
            padding: 0 !important;
          }
          aside, nav, header, button {
            display: none !important;
          }
          #drill-down-sessions-panel {
            background: white !important;
            color: black !important;
            border: 1px solid #ddd !important;
            box-shadow: none !important;
          }
          #drill-down-sessions-panel * {
            color: black !important;
          }
        }
      `}</style>

    </div>
  );
};
