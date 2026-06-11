/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { Specialty, ClinicalRecordType, ClinicalRecord } from '../types';
import { 
  Users, Search, Layers, ClipboardList, Plus, Clock, FileText, Send, Sparkles, MessageSquareShare, MessageSquare, AlertCircle, Pencil, Trash2
} from 'lucide-react';

export const ClinicalHistoryModule: React.FC = () => {
  const { 
    currentUser, patients, professionals, patientProfessionals, records, saveClinicalRecord, addInterdisciplinaryComment,
    updateClinicalRecord, deleteClinicalRecord
  } = useApp();

  // Search and filter of patients (Left column)
  const [leftSearch, setLeftSearch] = useState('');
  const [leftSpecialty, setLeftSpecialty] = useState<string>('all');

  // Selected patient for dossier view (defaults to first accessible patient)
  const accessiblePatients = patients.filter(pat => {
    if (currentUser.role === 'Administrador') return true;
    if (currentUser.role === 'Administrativo') return false; // Administrative staff has no access to clinical records
    return patientProfessionals.some(pp => pp.patientId === pat.id && pp.professionalId === (currentUser.professionalId || '') && pp.active);
  });

  const filteredLeftPatients = accessiblePatients.filter(pat => {
    const matchesSearch = pat.name.toLowerCase().includes(leftSearch.toLowerCase()) || 
                          pat.documentId.includes(leftSearch);
    const matchesSpecialty = leftSpecialty === 'all' || pat.activeSpecialties.includes(leftSpecialty as Specialty);
    return matchesSearch && matchesSpecialty;
  });

  const [selectedPatientId, setSelectedPatientId] = useState<string>(() => {
    if (filteredLeftPatients.length > 0) return filteredLeftPatients[0].id;
    return '';
  });

  // Active filter for right column clinical timeline (allows filtering Juan Pérez's Psicología vs Psicopedagogía, or "Todas")
  const [timelineSpecialtyFilter, setTimelineSpecialtyFilter] = useState<string>('all');

  // Input states for writing a new session evolution
  const [isNewRecordFormOpen, setIsNewRecordFormOpen] = useState(false);
  const [newRecText, setNewRecText] = useState('');
  const [newRecType, setNewRecType] = useState<ClinicalRecordType>('Sesión individual');
  const [newRecSpecialty, setNewRecSpecialty] = useState<Specialty>('Psicología');
  const [newRecProfessionalId, setNewRecProfessionalId] = useState('');
  const [newRecAttendance, setNewRecAttendance] = useState<'Asiste' | 'Reprogramado' | 'Inasistencia'>('Asiste');

  // Comment input state (Indexed by recordId)
  const [activeCommentRecordId, setActiveCommentRecordId] = useState<string | null>(null);
  const [commentInputText, setCommentInputText] = useState('');

  // Edit record state
  const [editingRecord, setEditingRecord] = useState<ClinicalRecord | null>(null);
  const [editRecText, setEditRecText] = useState('');
  const [editRecType, setEditRecType] = useState<ClinicalRecordType>('Sesión individual');

  // Selected patient entity
  const targetPatient = patients.find(p => p.id === selectedPatientId);

  // Sync specialty inputs when changing active patien or open form
  React.useEffect(() => {
    if (targetPatient && targetPatient.activeSpecialties.length > 0) {
      setNewRecSpecialty(targetPatient.activeSpecialties[0]);
    }
  }, [selectedPatientId]);

  // Determine records for the active timeline
  const activeTimelineRecords = records.filter(rec => {
    if (rec.patientId !== selectedPatientId) return false;
    if (timelineSpecialtyFilter === 'all') return true;
    return rec.specialty === timelineSpecialtyFilter;
  });

  const handleOpenNewRecordForm = () => {
    if (!targetPatient) return;
    
    // Default the specialty to the patient's first active specialty
    const defSpec = targetPatient.activeSpecialties[0] || 'Psicología';
    setNewRecSpecialty(defSpec);

    // If professional user, lock their details
    if (currentUser.role === 'Profesional' && currentUser.professionalId) {
      const activePro = professionals.find(p => p.id === currentUser.professionalId);
      if (activePro) {
        setNewRecProfessionalId(activePro.id);
        setNewRecSpecialty(activePro.specialty);
      }
    } else if (professionals.length > 0) {
      // Find a professional matching the default specialty
      const matchedPro = professionals.find(p => p.specialty === defSpec);
      setNewRecProfessionalId(matchedPro ? matchedPro.id : professionals[0].id);
    }

    setNewRecText('');
    setNewRecType('Sesión individual');
    setNewRecAttendance('Asiste');
    setIsNewRecordFormOpen(true);
  };

  const handleSaveClinicalRecordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId || !newRecText.trim()) return;

    // Validate specialty is active on patient
    if (!targetPatient?.activeSpecialties.includes(newRecSpecialty)) {
      alert(`Error de validación: El paciente no cuenta con la especialidad activa [${newRecSpecialty}]. active en su módulo general.`);
      return;
    }

    // Determine professional ID
    let finalProId = newRecProfessionalId;
    if (currentUser.role === 'Profesional' && currentUser.professionalId) {
      finalProId = currentUser.professionalId;
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toTimeString().split(' ')[0].substring(0, 5);

    saveClinicalRecord({
      patientId: selectedPatientId,
      date: todayStr,
      time: timeStr,
      professionalId: finalProId,
      specialty: newRecSpecialty,
      recordType: newRecType,
      text: newRecText,
      attendanceStatus: newRecAttendance
    });

    setIsNewRecordFormOpen(false);
  };

  const handleUpdateClinicalRecordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecord || !editRecText.trim()) return;
    updateClinicalRecord(editingRecord.id, editRecText, editRecType);
    setEditingRecord(null);
  };

  const handleAddCommentSubmit = (recordId: string) => {
    if (!commentInputText.trim()) return;
    addInterdisciplinaryComment(recordId, commentInputText);
    setCommentInputText('');
    setActiveCommentRecordId(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch" id="clinical-dual-columns">
      
      {/* COLUMN 1: LEFT SIDEBAR - Patient indexing (spans 1 of 3 columns in desktop) */}
      <div className="lg:col-span-1 bg-white border border-slate-150 rounded-2xl p-5 shadow-xs flex flex-col justify-between" id="clinical-left-sidebar">
        <div className="space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-mono tracking-wider font-semibold text-slate-400">Selección de Expediente</span>
            <h3 className="text-sm font-display font-bold text-slate-900">Pacientes</h3>
          </div>

          {/* Quick Find */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={leftSearch}
              onChange={(e) => setLeftSearch(e.target.value)}
              placeholder="Buscar por CI o nombre..."
              className="w-full text-xs pl-9 pr-3 py-2 bg-slate-50 border border-slate-205 rounded-xl placeholder-slate-400 font-sans focus:outline-none"
            />
          </div>

          {/* Specialty filtering for left sidebar */}
          <div className="flex items-center gap-1.5 text-xs bg-slate-50 border border-slate-100 p-2 rounded-xl">
            <Layers className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="text-slate-500 text-[10.5px]">Filtrar área:</span>
            <select
              value={leftSpecialty}
              onChange={(e) => setLeftSpecialty(e.target.value)}
              className="font-semibold text-slate-800 bg-transparent text-[11px] py-0.2 pr-4 focus:outline-none focus:ring-0"
            >
              <option value="all">Todas</option>
              <option value="Psicología">Psicología</option>
              <option value="Psicopedagogía">Psicopedagogía</option>
              <option value="Fonoaudiología">Fonoaudiología</option>
              <option value="Terapia Ocupacional">Terapia Ocupacional</option>
            </select>
          </div>

          {/* List layout */}
          <div className="space-y-1.5 max-h-[460px] overflow-y-auto" id="clinical-patients-list">
            {filteredLeftPatients.map((pat) => {
              const isSelected = pat.id === selectedPatientId;
              return (
                <button
                  key={pat.id}
                  onClick={() => {
                    setSelectedPatientId(pat.id);
                    setTimelineSpecialtyFilter('all');
                    setIsNewRecordFormOpen(false);
                  }}
                  className={`w-full text-left p-3 rounded-xl border transition flex flex-col gap-1 cursor-pointer ${
                    isSelected 
                      ? 'bg-indigo-50/75 border-indigo-300 text-slate-900 shadow-2xs' 
                      : 'bg-white border-slate-100 text-slate-700 hover:bg-slate-50/60'
                  }`}
                >
                  <div className="flex justify-between items-center w-full min-w-0">
                    <span className="font-semibold text-xs truncate max-w-[150px]">{pat.name}</span>
                    <span className="text-[10px] text-slate-450 font-mono">CI {pat.documentId}</span>
                  </div>

                  <div className="flex flex-wrap gap-1 mt-1 leading-none">
                    {pat.activeSpecialties.map((s, idx) => (
                      <span 
                        key={idx} 
                        className="text-[8px] font-bold uppercase rounded py-0.5 px-1"
                        style={{ 
                          backgroundColor: `${s === 'Psicología' ? '#fae8ff' : s === 'Psicopedagogía' ? '#dbeafe' : s === 'Fonoaudiología' ? '#dcfce7' : '#ffedd5'}`, 
                          color: `${s === 'Psicología' ? '#86198f' : s === 'Psicopedagogía' ? '#1e40af' : s === 'Fonoaudiología' ? '#166534' : '#9a3412'}` 
                        }}
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}

            {filteredLeftPatients.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-6 font-medium">Búsqueda sin coincidencias.</p>
            )}
          </div>
        </div>

        {/* Footer tip information */}
        <div className="bg-slate-50 p-3.5 rounded-xl border border-dashed border-slate-200 text-[10.5px] leading-normal text-slate-500 flex gap-2 items-start mt-4">
          <AlertCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
          <span>Cumpliendo normativas, las notas de sesión están estrictamente protegidas bajo claves clínicas de confidencialidad por especialidad.</span>
        </div>
      </div>

      {/* COLUMN 2 & 3: RIGHT PANEL - Timeline clinical dossier (spans remaining space) */}
      <div className="lg:col-span-2 space-y-6" id="clinical-dossier-timeline">
        
        {targetPatient ? (
          <>
            {/* Folder Header Metadata */}
            <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-xs flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-lg font-display font-bold text-slate-900 leading-none">{targetPatient.name}</h3>
                  <span className="text-xs font-mono font-bold bg-slate-100 text-slate-500 py-0.5 px-2 rounded-md">CI {targetPatient.documentId}</span>
                </div>
                
                {/* Active areas list filters */}
                <div className="flex gap-1.5 flex-wrap pt-2.5">
                  <button
                    onClick={() => setTimelineSpecialtyFilter('all')}
                    className={`text-[10px] font-semibold px-2 py-1 rounded-lg border ${
                      timelineSpecialtyFilter === 'all' 
                        ? 'bg-slate-900 text-white border-slate-900' 
                        : 'bg-slate-50 text-slate-650 hover:bg-slate-100 border-slate-200'
                    }`}
                  >
                    Resumen consolidado (Todas)
                  </button>

                  {targetPatient.activeSpecialties.map((spec) => (
                    <button
                      key={spec}
                      onClick={() => setTimelineSpecialtyFilter(spec)}
                      className={`text-[10px] font-semibold px-2 py-1 rounded-lg border ${
                        timelineSpecialtyFilter === spec 
                          ? 'bg-indigo-600 text-white border-indigo-650' 
                          : 'bg-slate-50 text-slate-650 hover:bg-slate-100 border-slate-205'
                      }`}
                    >
                      {spec}
                    </button>
                  ))}
                </div>
              </div>

              {/* Add evolve action */}
              {!isNewRecordFormOpen && (
                <button
                  onClick={handleOpenNewRecordForm}
                  className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl cursor-pointer shadow-xs whitespace-nowrap"
                  id="add-clinical-evt-btn"
                >
                  <Plus className="w-4 h-4 text-white font-bold" /> Registrar Sesión
                </button>
              )}
            </div>

            {/* EXPANSION FORM CARD: DOCK NEW Note Clinical */}
            {isNewRecordFormOpen && (
              <div className="bg-white p-5 border-2 border-indigo-400 rounded-2xl shadow-lg space-y-4 animate-fade-in" id="clinical-writing-section">
                <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-950 flex gap-2 items-start text-xs leading-normal">
                  <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <div>
                    <span><strong>Redactando notas de sesión:</strong> El sistema almacenará automáticamente su registro bajo la especialidad asignada en el expediente general de {targetPatient.name}.</span>
                  </div>
                </div>

                <form onSubmit={handleSaveClinicalRecordSubmit} className="space-y-4 text-xs font-sans">
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Clinical type */}
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Tipo de Registro Clínico</label>
                      <select
                        value={newRecType}
                        onChange={(e) => setNewRecType(e.target.value as ClinicalRecordType)}
                        className="w-full p-2.5 bg-white border border-slate-250 rounded-xl"
                      >
                        <option value="Sesión individual">Sesión individual</option>
                        <option value="Nota interdisciplinaria">Nota interdisciplinaria</option>
                        <option value="Evaluación">Evaluación</option>
                        <option value="Seguimiento">Seguimiento</option>
                      </select>
                    </div>

                    {/* Specialty selection (locked if current user is professional) */}
                    {currentUser.role === 'Profesional' ? (
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-400">Especialidad (Bloqueado por Perfil)</label>
                        <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl font-bold font-mono text-slate-700 leading-none">
                          {newRecSpecialty}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Especialidad para el Expediente</label>
                        <select
                          value={newRecSpecialty}
                          onChange={(e) => {
                            const spec = e.target.value as Specialty;
                            setNewRecSpecialty(spec);
                            // Set matching professional too
                            const matchingPro = professionals.find(p => p.specialty === spec);
                            if (matchingPro) setNewRecProfessionalId(matchingPro.id);
                          }}
                          className="w-full p-2.5 bg-white border border-slate-250 rounded-xl"
                        >
                          {targetPatient.activeSpecialties.map((spec) => (
                            <option key={spec} value={spec}>{spec}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Sincronización de Asistencia */}
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 block">Sincronizar Asistencia</label>
                      <select
                        value={newRecAttendance}
                        onChange={(e) => setNewRecAttendance(e.target.value as 'Asiste' | 'Reprogramado' | 'Inasistencia')}
                        className="w-full p-2.5 bg-indigo-50/50 border border-indigo-250 rounded-xl font-semibold text-indigo-950 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      >
                        <option value="Asiste">Asiste (Finalizado)</option>
                        <option value="Reprogramado">Reprogramado (Cancelado)</option>
                        <option value="Inasistencia">Inasistencia (Ausente)</option>
                      </select>
                    </div>
                  </div>

                  {/* Physician choose if admin */}
                  {currentUser.role === 'Administrador' && (
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Clínico firmante autónomo</label>
                      <select
                        value={newRecProfessionalId}
                        onChange={(e) => setNewRecProfessionalId(e.target.value)}
                        className="w-full p-2.5 bg-white border border-slate-250 rounded-xl"
                      >
                        {professionals.filter(p => p.specialty === newRecSpecialty).map((pro) => (
                          <option key={pro.id} value={pro.id}>{pro.name} ({pro.license})</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Text of notes */}
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700">Observaciones Técnicas y Notas de sesión</label>
                    <textarea
                      required
                      value={newRecText}
                      onChange={(e) => setNewRecText(e.target.value)}
                      placeholder="Redacte aquí detalladamente el análisis comportamental, miofuncional, atención o los hitos alcanzados en la cita para cumplir normativas de historia clínica..."
                      className="w-full h-36 p-3 bg-white border border-slate-250 rounded-2xl outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="flex gap-2.5 justify-end">
                    <button
                      type="button"
                      onClick={() => setIsNewRecordFormOpen(false)}
                      className="bg-slate-50 hover:bg-slate-100 border border-slate-205 px-4.5 py-2 rounded-xl font-semibold cursor-pointer"
                    >
                      Borrador / Cerrar
                    </button>
                    <button
                      type="submit"
                      className="bg-indigo-650 hover:bg-indigo-700 text-white font-semibold px-4.5 py-2 rounded-xl cursor-pointer shadow-sm"
                    >
                      Firmar y Registrar Sesión
                    </button>
                  </div>
                </form>
              </div>
            )}

             {/* TIMELINE FEED CARDS */}
             <div className="space-y-6" id="timeline-scroll-feed">
               {timelineSpecialtyFilter === 'all' && activeTimelineRecords.length > 0 && (
                 <div className="bg-slate-900 border border-slate-800 text-slate-100 p-4 rounded-xl flex items-start gap-3 shadow-xs animate-fade-in font-sans">
                   <div className="p-2 bg-slate-800 rounded-lg text-amber-400 shrink-0">
                     <Layers className="w-4 h-4" />
                   </div>
                   <div>
                     <h4 className="text-xs font-semibold text-white leading-tight">Vista Interdisciplinaria Consolidada Activa</h4>
                     <p className="text-[10px] text-slate-400 leading-normal mt-0.5">
                       Visualizando cronológicamente en orden descendente todas las intervenciones, evaluaciones y sesiones de las diferentes áreas asignadas (**Psicología**, **Psicopedagogía**, **Fonoaudiología** y **Terapia Ocupacional**) para el paciente {targetPatient.name}.
                     </p>
                   </div>
                 </div>
               )}
               {activeTimelineRecords.length === 0 ? (
                <div className="bg-white p-12 border border-slate-150 rounded-2xl text-center text-slate-400" id="empty-timeline-view">
                  <ClipboardList className="w-12 h-12 stroke-1 mx-auto text-slate-350 mb-2" />
                  <h4 className="text-slate-700 font-semibold text-sm">Sin sesiones correspondientes en esta categoría</h4>
                  <p className="text-xs text-slate-450 mt-1">Haga clic en "Registrar Sesión" para asentar pautas en el canal clínico del paciente.</p>
                </div>
              ) : (
                activeTimelineRecords.map((rec) => {
                  const doc = professionals.find(p => p.id === rec.professionalId);
                  const isCommentsOpen = activeCommentRecordId === rec.id;
                  const canEdit = currentUser.role === 'Administrador' || (currentUser.role === 'Profesional' && rec.professionalId === currentUser.professionalId);

                  return (
                    <div 
                      key={rec.id} 
                      className="bg-white rounded-2xl border border-slate-150 p-5 space-y-4 hover:border-slate-300 transition-colors shadow-2xs relative"
                      id={`rec-card-${rec.id}`}
                    >
                      {/* Card Row Header with specialty labels */}
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 pb-3.5 border-b border-slate-100 text-xs">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold font-mono tracking-wide bg-slate-900 text-white px-2.5 py-1 rounded text-[10px]">
                            SESIÓN #{rec.sessionNumber}
                          </span>
                          
                          <span 
                            className="text-[9px] font-bold uppercase rounded py-0.5 px-2"
                            style={{ 
                              backgroundColor: `${rec.specialty === 'Psicología' ? '#fae8ff' : rec.specialty === 'Psicopedagogía' ? '#dbeafe' : rec.specialty === 'Fonoaudiología' ? '#dcfce7' : '#ffedd5'}`, 
                              color: `${rec.specialty === 'Psicología' ? '#86198f' : rec.specialty === 'Psicopedagogía' ? '#1e40af' : rec.specialty === 'Fonoaudiología' ? '#166534' : '#9a3412'}` 
                            }}
                          >
                            {rec.specialty}
                          </span>

                          {rec.attendanceStatus && (
                            <span className={`text-[9px] font-bold uppercase rounded py-0.5 px-2 border ${
                              rec.attendanceStatus === 'Asiste' ? 'bg-emerald-50 text-emerald-800 border-emerald-250' :
                              rec.attendanceStatus === 'Inasistencia' ? 'bg-rose-50 text-rose-800 border-rose-250' :
                              'bg-amber-50 text-amber-800 border-amber-250'
                            }`}>
                              {rec.attendanceStatus === 'Asiste' ? '✔ Asistió' : rec.attendanceStatus === 'Inasistencia' ? '✖ Inasistencia' : '🔄 Reprogramado'}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10.5px]">
                          <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded text-[10px] uppercase font-bold">{rec.recordType}</span>
                          <span className="text-slate-400">·</span>
                          <span className="text-slate-900 font-semibold">{doc?.name || 'Clínico'}</span>
                          <span className="text-slate-400 font-medium">({rec.date}, {rec.time})</span>
                          {canEdit && (
                            <>
                              <span className="text-slate-300">|</span>
                              <button
                                onClick={() => {
                                  setEditingRecord(rec);
                                  setEditRecText(rec.text);
                                  setEditRecType(rec.recordType);
                                }}
                                className="text-blue-600 hover:text-blue-800 transition flex items-center gap-1 font-sans font-bold text-[11px] cursor-pointer focus:outline-none"
                                title="Editar datos de la sesión"
                              >
                                <Pencil className="w-3 h-3 text-blue-600" />
                                <span>Editar</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Clinical Text notes */}
                      <p className="text-xs text-slate-700 leading-relaxed font-sans whitespace-pre-wrap">
                        {rec.text}
                      </p>

                      {/* Display comments if present */}
                      {rec.interdisciplinaryComments.length > 0 && (
                        <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-xl space-y-3" id={`comments-timeline-${rec.id}`}>
                          <span className="text-[10px] font-mono font-bold tracking-wider text-slate-400 block uppercase">
                            Comentarios Interdisciplinares ({rec.interdisciplinaryComments.length}):
                          </span>
                          
                          <div className="space-y-2.5">
                            {rec.interdisciplinaryComments.map((comm) => (
                              <div key={comm.id} className="bg-white border border-slate-100 p-3 rounded-lg text-xs space-y-1 leading-normal">
                                <div className="flex gap-2 items-center justify-between text-[9px] text-slate-500 font-medium">
                                  <span>{comm.professionalName} <strong className="text-slate-400 font-normal">({comm.specialty})</strong></span>
                                  <span className="font-mono">{comm.date}</span>
                                </div>
                                <p className="text-slate-700 text-[11px] leading-relaxed font-sans">{comm.text}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Interactive Section for multi-user comments (Interdisciplinary Notes) */}
                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                        
                        {isCommentsOpen ? (
                          <div className="w-full space-y-2" id={`writing-comment-form-${rec.id}`}>
                            <div className="flex gap-2 mt-2">
                              <input
                                type="text"
                                value={commentInputText}
                                onChange={(e) => setCommentInputText(e.target.value)}
                                placeholder="Añade un comentario diagnóstico interdisciplinar..."
                                className="w-full text-xs p-2 bg-white border border-slate-205 rounded-lg text-slate-800 placeholder-slate-400"
                              />
                              <button
                                onClick={() => handleAddCommentSubmit(rec.id)}
                                className="p-2 py-1 bg-indigo-600 hover:bg-indigo-750 text-white rounded-lg cursor-pointer"
                                title="Enviar Comentario"
                              >
                                <Send className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => {
                                  setActiveCommentRecordId(null);
                                  setCommentInputText('');
                                }}
                                className="p-2 py-1 bg-slate-100 border border-slate-200 text-slate-450 hover:text-slate-700 rounded-lg cursor-pointer"
                              >
                                Cancelar
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <p className="text-[10px] text-slate-450 font-sans italic">
                              *Cualquier profesional participante puede aportar comentarios a esta sesión.
                            </p>
                            
                            <button
                              onClick={() => {
                                setActiveCommentRecordId(rec.id);
                                setCommentInputText('');
                              }}
                              className="flex items-center gap-1 bg-slate-50 text-slate-655 hover:bg-slate-105 border border-slate-150 py-1.5 px-3 rounded-xl font-semibold cursor-pointer select-none shrink-0"
                            >
                              <MessageSquareShare className="w-3.5 h-3.5 text-indigo-500" /> 
                              Aportar Comentario
                            </button>
                          </>
                        )}

                      </div>

                    </div>
                  );
                })
              )}
            </div>
          </>
        ) : (
          <div className="bg-white p-12 rounded-2xl border border-slate-150 text-center text-slate-400" id="target-patient-empty">
            <ClipboardList className="w-14 h-14 mx-auto stroke-1 text-slate-300 mb-2" />
            <h4 className="text-slate-700 font-bold">No has seleccionado ningún expediente</h4>
            <p className="text-xs text-slate-450 mt-1">Elige un paciente del listado izquierdo para auditar o asentar turnos evolutivos.</p>
          </div>
        )}

      </div>

      {/* MODAL PARA EDITAR REGISTROS CLÍNICOS DE SESIÓN */}
      {editingRecord && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in">
            <div className="p-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h3 className="font-display font-semibold text-slate-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                Editar Datos de Sesión #{editingRecord.sessionNumber}
              </h3>
              <button onClick={() => setEditingRecord(null)} className="text-slate-400 hover:text-slate-650 font-semibold focus:outline-none text-sm">✕</button>
            </div>
            
            <form onSubmit={handleUpdateClinicalRecordSubmit} className="p-5 space-y-4 text-xs font-sans">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Tipo de Registro Clínico</label>
                <select
                  value={editRecType}
                  onChange={(e) => setEditRecType(e.target.value as ClinicalRecordType)}
                  className="w-full p-2.5 bg-white border border-slate-250 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="Sesión individual">Sesión individual</option>
                  <option value="Nota interdisciplinaria">Nota interdisciplinaria</option>
                  <option value="Evaluación">Evaluación</option>
                  <option value="Seguimiento">Seguimiento</option>
                </select>
              </div>
              
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Observaciones Técnicas y Notas de sesión</label>
                <textarea
                  required
                  value={editRecText}
                  onChange={(e) => setEditRecText(e.target.value)}
                  placeholder="Redacte aquí detalladamente las notas..."
                  className="w-full h-36 p-3 bg-white border border-slate-250 rounded-2xl outline-none focus:ring-1 focus:ring-blue-500 font-sans text-xs"
                />
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('¿Está seguro de que desea eliminar permanentemente este registro clínico?')) {
                      deleteClinicalRecord(editingRecord.id);
                      setEditingRecord(null);
                    }
                  }}
                  className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-4 py-2 rounded-xl font-semibold cursor-pointer transition flex items-center gap-1.5 focus:outline-none"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                  Eliminar Sesión
                </button>
                
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => setEditingRecord(null)}
                    className="bg-slate-50 hover:bg-slate-100 border border-slate-205 px-4 py-2 rounded-xl font-semibold cursor-pointer transition focus:outline-none"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4.5 py-2 rounded-xl cursor-pointer shadow-sm transition focus:outline-none font-sans"
                  >
                    Guardar Cambios
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
