/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { Patient, Specialty, PatientStatus, DocumentType, PatientDocument, ReferralSource, AppointmentStatus } from '../types';
import { 
  Plus, Search, Filter, ShieldCheck, Mail, Phone, Calendar, User, Eye, Edit, Trash2, 
  ChevronRight, ClipboardList, Layers, FileCode, Check, X, FileText, Upload, Download, History
} from 'lucide-react';

export const PatientsModule: React.FC = () => {
  const { 
    currentUser, patients, professionals, patientProfessionals, savePatientAssignments, appointments, records, documents, 
    savePatient, deletePatient, saveDocument, uploadNewVersion, saveAppointment
  } = useApp();

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [specialtyFilter, setSpecialtyFilter] = useState<string>('all');

  // Modals state
  const [isPatientModalOpen, setIsPatientModalOpen] = useState(false);
  const [selectedPatientForEdit, setSelectedPatientForEdit] = useState<Patient | null>(null);
  const [isScheduleQuickModalOpen, setIsScheduleQuickModalOpen] = useState(false);
  const [selectedPatientForQuickSchedule, setSelectedPatientForQuickSchedule] = useState<Patient | null>(null);

  // Detail panel state
  const [viewingPatientId, setViewingPatientId] = useState<string | null>(null);
  const [activeClinicalTab, setActiveClinicalTab] = useState<string>('general');

  // Document states
  const [docTypeFilter, setDocTypeFilter] = useState<string>('all');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [newDocData, setNewDocData] = useState({
    title: '',
    type: 'Informes clínicos' as DocumentType,
    specialty: 'Psicología' as Specialty,
    fileType: 'pdf',
    notes: ''
  });
  const [documentVersionId, setDocumentVersionId] = useState<string | null>(null);
  const [newVersionNotes, setNewVersionNotes] = useState('');

  // Quick Schedule Form States
  const [quickSchTime, setQuickSchTime] = useState('10:00');
  const [quickSchDate, setQuickSchDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [quickSchProfessional, setQuickSchProfessional] = useState('');
  const [quickSchSpecialty, setQuickSchSpecialty] = useState<Specialty>('Psicología');
  const [quickSchStatus, setQuickSchStatus] = useState<AppointmentStatus>('Programado');

  // Previewer States
  const [previewingDoc, setPreviewingDoc] = useState<PatientDocument | null>(null);

  // New Patient Form state
  const [patientForm, setPatientForm] = useState({
    name: '',
    documentId: '',
    birthDate: '',
    status: 'Activo' as PatientStatus,
    referralSource: 'Particular' as ReferralSource,
    activeSpecialties: [] as Specialty[],
    assignedProfessionals: [] as string[],
    phone: '',
    email: '',
    guardianName: ''
  });

  // Role check: Admin and Administrative/Receptionist can manage patient admissions
  const isAdmin = currentUser.role === 'Administrador';
  const isAdministrative = currentUser.role === 'Administrativo';
  const canManagePatients = isAdmin || isAdministrative;
  const myProId = currentUser.professionalId;

  // Filter patients based on current user role (Professional sees only their assigned ones)
  const accessiblePatients = patients.filter(pat => {
    if (isAdmin || isAdministrative) return true;
    if (!myProId) return false;
    return patientProfessionals.some(pp => pp.patientId === pat.id && pp.professionalId === myProId && pp.active);
  });

  const filteredPatients = accessiblePatients.filter(pat => {
    const matchesSearch = pat.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          pat.documentId.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || pat.status === statusFilter;
    const matchesSpecialty = specialtyFilter === 'all' || pat.activeSpecialties.includes(specialtyFilter as Specialty);
    return matchesSearch && matchesStatus && matchesSpecialty;
  });

  // Calculate age helper
  const calculateAge = (dateStr: string): number => {
    const today = new Date();
    const birthDate = new Date(dateStr);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  // Get initials for avatar helper
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const handleOpenPatientModal = (patient: Patient | null = null) => {
    if (patient) {
      setSelectedPatientForEdit(patient);
      setPatientForm({
        name: patient.name,
        documentId: patient.documentId,
        birthDate: patient.birthDate,
        status: patient.status,
        referralSource: patient.referralSource || 'Particular',
        activeSpecialties: [...patient.activeSpecialties],
        assignedProfessionals: patientProfessionals
          .filter(pp => pp.patientId === patient.id && pp.active)
          .map(pp => pp.professionalId),
        phone: patient.phone,
        email: patient.email,
        guardianName: patient.guardianName || ''
      });
    } else {
      setSelectedPatientForEdit(null);
      setPatientForm({
        name: '',
        documentId: '',
        birthDate: '2018-01-01',
        status: 'Activo',
        referralSource: 'Particular',
        activeSpecialties: ['Psicología'],
        assignedProfessionals: [],
        phone: '',
        email: '',
        guardianName: ''
      });
    }
    setIsPatientModalOpen(true);
  };

  const handleSavePatient = (e: React.FormEvent) => {
    e.preventDefault();
    const finalId = selectedPatientForEdit ? selectedPatientForEdit.id : `pat-${Date.now()}`;
    const newOrUpdate: Patient = {
  id: finalId,
  centerId: '11111111-1111-1111-1111-111111111111',

  name: patientForm.name,
  documentId: patientForm.documentId,
  birthDate: patientForm.birthDate,
  status: patientForm.status,
  referralSource: patientForm.referralSource,
  activeSpecialties: patientForm.activeSpecialties,
  phone: patientForm.phone,
  email: patientForm.email,
  guardianName: patientForm.guardianName || undefined
};
    savePatient(newOrUpdate);
    savePatientAssignments(finalId, patientForm.assignedProfessionals);
    setIsPatientModalOpen(false);
  };

  const handleToggleSpecialty = (spec: Specialty) => {
    const isChecked = patientForm.activeSpecialties.includes(spec);
    if (isChecked) {
      setPatientForm(prev => ({
        ...prev,
        activeSpecialties: prev.activeSpecialties.filter(s => s !== spec)
      }));
    } else {
      setPatientForm(prev => ({
        ...prev,
        activeSpecialties: [...prev.activeSpecialties, spec]
      }));
    }
  };

  const handleToggleProfessional = (proId: string) => {
    const isChecked = patientForm.assignedProfessionals.includes(proId);
    if (isChecked) {
      setPatientForm(prev => ({
        ...prev,
        assignedProfessionals: prev.assignedProfessionals.filter(id => id !== proId)
      }));
    } else {
      setPatientForm(prev => ({
        ...prev,
        assignedProfessionals: [...prev.assignedProfessionals, proId]
      }));
    }
  };

  const handleDeletePatient = (id: string, name: string) => {
    if (window.confirm(`¿Está seguro de eliminar permanentemente al paciente ${name}? Esta acción no se puede deshacer.`)) {
      deletePatient(id);
      if (viewingPatientId === id) setViewingPatientId(null);
    }
  };

  const handleOpenQuickSchedule = (patient: Patient) => {
    setSelectedPatientForQuickSchedule(patient);
    setQuickSchStatus('Programado');
    // Find therapists matching patient's active specialties
    const relevantPros = professionals.filter(p => patient.activeSpecialties.includes(p.specialty));
    if (relevantPros.length > 0) {
      setQuickSchProfessional(relevantPros[0].id);
      setQuickSchSpecialty(relevantPros[0].specialty);
    }
    setIsScheduleQuickModalOpen(true);
  };

  const handleSaveQuickSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientForQuickSchedule) return;
    
    const newApp = {
      id: `app-${Date.now()}`,
      patientId: selectedPatientForQuickSchedule.id,
      professionalId: quickSchProfessional,
      specialty: quickSchSpecialty,
      date: quickSchDate,
      time: quickSchTime,
      durationMinutes: 45,
      status: quickSchStatus
    };
    saveAppointment(newApp);
    setIsScheduleQuickModalOpen(false);
  };

  // Upload document logic
  const handleSaveDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!viewingPatientId) return;
    
    // Choose size randomly matching realistic clinical document loads
    const sizes = ['1.2 MB', '820 KB', '2.5 MB', '450 KB', '1.1 MB'];
    const fileSize = sizes[Math.floor(Math.random() * sizes.length)];
    
    saveDocument({
      patientId: viewingPatientId,
      title: newDocData.title,
      type: newDocData.type,
      specialty: newDocData.specialty,
      fileType: newDocData.fileType,
      fileSize
    }, newDocData.notes);

    setNewDocData({
      title: '',
      type: 'Informes clínicos',
      specialty: 'Psicología',
      fileType: 'pdf',
      notes: ''
    });
    setIsUploadModalOpen(false);
  };

  const handleSaveNewVersion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!documentVersionId) return;
    
    const sizes = ['1.4 MB', '910 KB', '2.6 MB', '490 KB', '1.3 MB'];
    const fileSize = sizes[Math.floor(Math.random() * sizes.length)];

    uploadNewVersion(documentVersionId, fileSize, newVersionNotes);
    setNewVersionNotes('');
    setDocumentVersionId(null);
  };

  // Find patient being viewed
  const activePatient = patients.find(p => p.id === viewingPatientId);
  const patientAppointments = activePatient ? appointments.filter(a => a.patientId === activePatient.id) : [];
  const patientRecords = activePatient ? records.filter(r => r.patientId === activePatient.id) : [];
  const patientDocs = activePatient 
    ? documents.filter(d => d.patientId === activePatient.id && (docTypeFilter === 'all' || d.type === docTypeFilter)) 
    : [];

  return (
    <div className="space-y-6" id="patients-module-root">
      
      {/* Top action grid & Search */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center" id="patients-directory-actions">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nombre, apellido o CI..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-850 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs text-slate-600">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span>Estado:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="font-semibold text-slate-800 bg-transparent py-0.5 pr-4 pl-0.5 select-none focus:outline-none focus:ring-0"
            >
              <option value="all">Todos</option>
              <option value="Activo">Activo</option>
              <option value="Pendiente">Pendiente</option>
              <option value="Lista de espera">Lista de espera</option>
              <option value="Inactivo">Inactivo</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs text-slate-600">
            <Layers className="w-3.5 h-3.5 text-slate-400" />
            <span>Especialidad:</span>
            <select
              value={specialtyFilter}
              onChange={(e) => setSpecialtyFilter(e.target.value)}
              className="font-semibold text-slate-800 bg-transparent py-0.5 pr-4 pl-0.5 focus:outline-none"
            >
              <option value="all">Todas</option>
              <option value="Psicología">Psicología</option>
              <option value="Psicopedagogía">Psicopedagogía</option>
              <option value="Fonoaudiología">Fonoaudiología</option>
              <option value="Terapia Ocupacional">Terapia Ocupacional</option>
            </select>
          </div>

          {canManagePatients && (
            <button
              onClick={() => handleOpenPatientModal()}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl cursor-pointer shadow-sm transition"
              id="add-patient-btn"
            >
              <Plus className="w-4 h-4" />
              Nuevo Paciente
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Patients Directory or split-view if viewing active patient */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start" id="patients-directories-container">
        
        {/* Left list block (spans 1 of 3 columns if viewing details, else full 3 columns) */}
        <div className={`space-y-4 ${viewingPatientId ? 'lg:col-span-1' : 'lg:col-span-3'}`} id="patients-master-list">
          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
            <div className="bg-slate-50 border-b border-slate-100 px-5 py-3 flex justify-between items-center">
              <span className="text-[10px] text-slate-400 font-mono tracking-widest uppercase font-semibold">
                Pacientes Registrados ({filteredPatients.length})
              </span>
            </div>

            {filteredPatients.length === 0 ? (
              <div className="p-12 text-center text-slate-400" id="patients-empty-state">
                <ClipboardList className="w-10 h-10 mx-auto stroke-1 mb-2 text-slate-300" />
                <p className="text-sm font-medium">No se encontraron pacientes activos con estos filtros.</p>
                <p className="text-xs text-slate-400 mt-1">Crea nuevos registros de pacientes o cambia tu rol de acceso.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-[640px] overflow-y-auto" id="patients-scroll-list">
                {filteredPatients.map((pat) => {
                  const patientAge = calculateAge(pat.birthDate);
                  const isViewing = pat.id === viewingPatientId;

                  return (
                    <div 
                      key={pat.id} 
                      className={`p-4 flex items-center justify-between gap-4 transition-colors hover:bg-slate-50 cursor-pointer ${
                        isViewing ? 'bg-indigo-50/20' : ''
                      }`}
                      onClick={() => {
                        setViewingPatientId(pat.id);
                        setActiveClinicalTab('general');
                      }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {/* Auto-avatar */}
                        <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200/50 flex items-center justify-center font-display font-semibold text-slate-700 shrink-0 select-none">
                          {getInitials(pat.name)}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-slate-900 truncate leading-none mb-1">
                            {pat.name}
                          </h4>
                          <div className="flex items-center gap-2 text-xs text-slate-500 font-mono flex-wrap">
                            <span>{patientAge} años</span>
                            <span>·</span>
                            <span>CI {pat.documentId}</span>
                            {pat.referralSource && (
                              <>
                                <span>·</span>
                                <span className="font-semibold text-sky-600 bg-sky-50 px-1 rounded border border-sky-100">{pat.referralSource}</span>
                              </>
                            )}
                          </div>
                          
                          {/* Specialties badge lists */}
                          <div className="flex items-center gap-1 mt-2 flex-wrap">
                            {pat.activeSpecialties.map((s, index) => (
                              <span 
                                key={index} 
                                className="text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded"
                                style={{ 
                                  backgroundColor: `${s === 'Psicología' ? '#fae8ff' : s === 'Psicopedagogía' ? '#dbeafe' : s === 'Fonoaudiología' ? '#dcfce7' : '#ffedd5'}`, 
                                  color: `${s === 'Psicología' ? '#86198f' : s === 'Psicopedagogía' ? '#1e40af' : s === 'Fonoaudiología' ? '#166534' : '#9a3412'}` 
                                }}
                              >
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Patient Actions */}
                      <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-md ${
                          pat.status === 'Activo' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                          pat.status === 'Pendiente' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                          pat.status === 'Lista de espera' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                          'bg-slate-50 text-slate-700 border border-slate-100'
                        }`}>
                          {pat.status}
                        </span>

                        <button
                          onClick={() => handleOpenQuickSchedule(pat)}
                          title="Agendar turno inmediato"
                          className="p-1.5 bg-slate-50 border border-slate-100 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg cursor-pointer shrink-0"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => {
                            setViewingPatientId(pat.id);
                            setActiveClinicalTab('general');
                          }}
                          className="p-1.5 bg-slate-50 border border-slate-100 text-indigo-600 hover:bg-indigo-100 rounded-lg cursor-pointer shrink-0"
                        >
                          <ChevronRight className="w-3.5 h-3.5 font-bold" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Detailed Inspector block (spans 2 of 3 columns if active, else invisible) */}
        {viewingPatientId && activePatient && (
          <div className="lg:col-span-2 space-y-6" id="patients-detail-inspector">
            
            {/* Header / Meta card of Patient */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative">
              <button 
                onClick={() => setViewingPatientId(null)}
                className="absolute right-4 top-4 p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center text-xl font-display font-semibold border border-indigo-100 shrink-0">
                  {getInitials(activePatient.name)}
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xl font-display font-bold text-slate-900 truncate leading-none">{activePatient.name}</h3>
                    <span className="text-xs font-mono font-bold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded">CI {activePatient.documentId}</span>
                    {activePatient.referralSource && (
                      <span className="text-xs font-semibold bg-sky-50 text-sky-700 px-2 py-0.5 rounded border border-sky-100">
                        Convenio: {activePatient.referralSource}
                      </span>
                    )}
                  </div>
                  
                  {activePatient.guardianName && (
                    <p className="text-xs text-slate-600 font-sans">
                      <strong className="text-slate-500">Tutor responsable:</strong> {activePatient.guardianName}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 font-mono mt-1 pt-1 border-t border-slate-50">
                    <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-slate-400" /> {activePatient.phone}</span>
                    <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-slate-400" /> {activePatient.email}</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3 text-slate-400" /> Nacimiento: {activePatient.birthDate}</span>
                  </div>
                </div>
              </div>

              {/* Action bar on general details */}
              <div className="mt-6 pt-4 border-t border-slate-150 flex flex-wrap gap-2.5 justify-end">
                {canManagePatients && (
                  <>
                    <button
                      onClick={() => handleOpenPatientModal(activePatient)}
                      className="flex items-center gap-1 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 py-1.5 px-3 rounded-lg text-xs font-semibold cursor-pointer transition"
                    >
                      <Edit className="w-3.5 h-3.5" /> Editar Datos
                    </button>
                    <button
                      onClick={() => handleDeletePatient(activePatient.id, activePatient.name)}
                      className="flex items-center gap-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 py-1.5 px-3 rounded-lg text-xs font-semibold cursor-pointer transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Eliminar Paciente
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Subcomponents Dynamic Tabs Bar */}
            <div className="border-b border-slate-150 flex flex-wrap gap-1" id="patient-tab-controls">
              <button 
                onClick={() => setActiveClinicalTab('general')}
                className={`py-2 px-4 rounded-t-lg font-semibold text-xs transition-all ${
                  activeClinicalTab === 'general' ? 'border-b-2 border-indigo-600 text-indigo-700' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Datos Clínicos
              </button>

              {/* Dynamic Tabs based on assigned specialties - only visible if NOT administrative */}
              {!isAdministrative && activePatient.activeSpecialties.includes('Psicología') && (
                <button 
                  onClick={() => setActiveClinicalTab('psi')}
                  className={`py-2 px-4 rounded-t-lg font-semibold text-xs transition-all ${
                    activeClinicalTab === 'psi' ? 'border-b-2 border-purple-600 text-purple-700' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  🟣 Psicología ({patientRecords.filter(r => r.specialty === 'Psicología').length})
                </button>
              )}

              {!isAdministrative && activePatient.activeSpecialties.includes('Psicopedagogía') && (
                <button 
                  onClick={() => setActiveClinicalTab('psp')}
                  className={`py-2 px-4 rounded-t-lg font-semibold text-xs transition-all ${
                    activeClinicalTab === 'psp' ? 'border-b-2 border-blue-600 text-blue-700' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  🔵 Psicopedagogía ({patientRecords.filter(r => r.specialty === 'Psicopedagogía').length})
                </button>
              )}

              {!isAdministrative && activePatient.activeSpecialties.includes('Fonoaudiología') && (
                <button 
                  onClick={() => setActiveClinicalTab('fon')}
                  className={`py-2 px-4 rounded-t-lg font-semibold text-xs transition-all ${
                    activeClinicalTab === 'fon' ? 'border-b-2 border-green-600 text-green-700' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  🟢 Fonoaudiología ({patientRecords.filter(r => r.specialty === 'Fonoaudiología').length})
                </button>
              )}

              {!isAdministrative && activePatient.activeSpecialties.includes('Terapia Ocupacional') && (
                <button 
                  onClick={() => setActiveClinicalTab('to')}
                  className={`py-2 px-4 rounded-t-lg font-semibold text-xs transition-all ${
                    activeClinicalTab === 'to' ? 'border-b-2 border-orange-600 text-orange-700' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  🟠 Terapia Ocupacional ({patientRecords.filter(r => r.specialty === 'Terapia Ocupacional').length})
                </button>
              )}

              {!isAdministrative && (
                <button 
                  onClick={() => setActiveClinicalTab('docs')}
                  className={`py-2 px-4 rounded-t-lg font-semibold text-xs transition-all ${
                    activeClinicalTab === 'docs' ? 'border-b-2 border-slate-600 text-slate-800' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  📁 Documentos ({patientDocs.length})
                </button>
              )}

              <button 
                onClick={() => setActiveClinicalTab('agenda')}
                className={`py-2 px-4 rounded-t-lg font-semibold text-xs transition-all ${
                  activeClinicalTab === 'agenda' ? 'border-b-2 border-amber-600 text-amber-700' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                🗓️ Turnos ({patientAppointments.length})
              </button>
            </div>

            {/* TAB CONTENT: General Details */}
            {activeClinicalTab === 'general' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6" id="general-details-tab">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-xl space-y-1">
                    <span className="text-[10px] uppercase font-mono tracking-wide text-slate-400">Especialidades Activas</span>
                    <div className="flex flex-wrap gap-1 pt-1.5">
                      {activePatient.activeSpecialties.map((s, i) => (
                        <span key={i} className="text-xs bg-indigo-50 border border-indigo-150 text-indigo-700 py-1 px-2.5 rounded-lg font-medium">{s}</span>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-xl space-y-2">
                    <span className="text-[10px] uppercase font-mono tracking-wide text-slate-400">Profesionales Asignados</span>
                    <div className="space-y-2 pt-1 font-sans">
                      {/* Active Assignments */}
                      {patientProfessionals.filter(pp => pp.patientId === activePatient.id && pp.active).map(pp => {
                        const prof = professionals.find(p => p.id === pp.professionalId);
                        return (
                          <div key={pp.id} className="text-xs text-slate-700 flex items-center gap-1.5 leading-none">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: prof?.color || '#cbd5e1' }}></span>
                            <span>{prof?.name || 'Clínico'} <strong className="text-slate-400 font-normal">({pp.specialty})</strong></span>
                          </div>
                        );
                      })}
                      {/* Historical Inactive Assignments */}
                      {patientProfessionals.filter(pp => pp.patientId === activePatient.id && !pp.active).map(pp => {
                        const prof = professionals.find(p => p.id === pp.professionalId);
                        return (
                          <div key={pp.id} className="text-xs text-slate-400 flex items-center gap-1.5 leading-none italic opacity-80">
                            <span className="w-2.5 h-2.5 rounded-full bg-slate-300"></span>
                            <span>{prof?.name || 'Clínico'} <strong>({pp.specialty})</strong> <span className="text-[10px] rounded bg-slate-250 text-slate-500 bg-gray-200 px-1 font-mono tracking-normal ml-1">Histórico</span></span>
                          </div>
                        );
                      })}
                      {patientProfessionals.filter(pp => pp.patientId === activePatient.id).length === 0 && (
                        <span className="text-xs text-slate-400 italic">Ningún profesional asignado</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Patient Summary of history */}
                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-slate-800 border-b border-slate-100 pb-2">Diagnóstico General Primario</h4>
                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/50 p-4 rounded-xl border border-dashed border-slate-200">
                    Juan realiza tratamiento interdisciplinar combinado. Su ficha está bajo el control confidencial consolidado de cada área médica. El objetivo general de la coordinación es potenciar las habilidades cognitivo-escolares y su capacidad funcional social.
                  </p>
                </div>
              </div>
            )}

            {/* TAB CONTENT: Specialty histories (psi, psp, fon, to) */}
            {['psi', 'psp', 'fon', 'to'].includes(activeClinicalTab) && (() => {
              const tabSpec: Specialty = 
                activeClinicalTab === 'psi' ? 'Psicología' :
                activeClinicalTab === 'psp' ? 'Psicopedagogía' :
                activeClinicalTab === 'fon' ? 'Fonoaudiología' :
                'Terapia Ocupacional';

              const filteredRecordsOfSpec = patientRecords.filter(r => r.specialty === tabSpec);

              return (
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6" id="specialty-clinical-events">
                  <div className="flex justify-between items-center pb-2.5 border-b border-slate-100 text-slate-900">
                    <div className="space-y-0.5">
                      <h4 className="text-sm font-semibold flex items-center gap-2">
                        <ClipboardList className="w-4 h-4 text-slate-500" />
                        Historial Clínico: {tabSpec}
                      </h4>
                      <p className="text-slate-500 text-xs font-sans">Sesiones registradas, valoraciones y seguimientos almacenados para el área.</p>
                    </div>

                    {/* Role Gate: only allow recording if Administrator OR matching therapist specialty */}
                    {(currentUser.role === 'Administrador' || (currentUser.role === 'Profesional' && professionals.find(p => p.id === currentUser.professionalId)?.specialty === tabSpec)) && (
                      <div className="text-xs text-indigo-600 font-semibold bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-xl">
                        ✓ Permitido editar área
                      </div>
                    )}
                  </div>

                  {filteredRecordsOfSpec.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 border border-dashed border-slate-200 rounded-xl bg-slate-50/30">
                      <FileCode className="w-10 h-10 stroke-1 mx-auto text-slate-300 mb-1.5" />
                      <p className="text-xs font-semibold text-slate-700">Sin sesiones clínicas registradas en {tabSpec}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">Puedes registrar sesiones en este canal clínico desde el módulo de "Sesiones".</p>
                    </div>
                  ) : (
                    <div className="space-y-6" id="clinical-spec-scroll">
                      {filteredRecordsOfSpec.map((rec) => {
                        const doc = professionals.find(p => p.id === rec.professionalId);
                        return (
                          <div key={rec.id} className="p-4 bg-slate-50 rounded-xl space-y-3.5 border border-slate-100 relative">
                            {/* Record Header */}
                            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-1.5 text-xs pb-2 border-b border-slate-200/55">
                              <div>
                                <span className="font-semibold text-slate-900 bg-white border border-slate-200 px-2.5 py-1 rounded-md text-[11px] uppercase tracking-wide mr-2 shadow-xs">
                                  Sesión #{rec.sessionNumber}
                                </span>
                                <span className="text-slate-400 font-mono font-medium">{rec.date} {rec.time}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="bg-slate-200/80 text-slate-800 px-2 py-0.5 rounded text-[10px] font-semibold">{rec.recordType}</span>
                                <span className="text-slate-500 font-medium">{doc?.name || 'Terapeuta'}</span>
                              </div>
                            </div>

                            {/* Text content */}
                            <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap font-sans">{rec.text}</p>

                            {/* Interdisciplinary comments list */}
                            {rec.interdisciplinaryComments.length > 0 && (
                              <div className="pt-2.5 border-t border-slate-200/55 space-y-2">
                                <span className="text-[10px] uppercase font-mono tracking-wider font-semibold text-slate-400 block mb-1">Comentarios interdisciplinarios:</span>
                                {rec.interdisciplinaryComments.map((comm) => (
                                  <div key={comm.id} className="p-2 bg-white rounded-lg border border-slate-100 text-xs space-y-1">
                                    <div className="flex justify-between items-center text-[10px] text-slate-500 font-medium">
                                      <span>{comm.professionalName} ({comm.specialty})</span>
                                      <span className="font-mono">{comm.date}</span>
                                    </div>
                                    <p className="text-slate-600 text-[11px] leading-relaxed font-sans">{comm.text}</p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* TAB CONTENT: Documents repository */}
            {activeClinicalTab === 'docs' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6" id="documents-tab">
                <div className="flex flex-col sm:flex-row gap-4 justify-between sm:items-center">
                  <div className="space-y-0.5">
                    <h4 className="text-sm font-semibold flex items-center gap-1.5 text-slate-800">
                      📁 Expediente Documental de {activePatient.name}
                    </h4>
                    <p className="text-slate-400 text-xs font-sans">Administre consentimientos, derivaciones pediatras u otros informes.</p>
                  </div>

                  {/* Filter & Upload btns */}
                  <div className="flex items-center gap-2">
                    <select
                      value={docTypeFilter}
                      onChange={(e) => setDocTypeFilter(e.target.value)}
                      className="text-xs bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-lg font-medium text-slate-600 focus:outline-none focus:ring-1"
                    >
                      <option value="all">Ver todos los tipos</option>
                      <option value="Informes clínicos">Informes clínicos</option>
                      <option value="Consentimientos informados">Consentimientos informados</option>
                      <option value="Derivaciones">Derivaciones</option>
                      <option value="Evaluaciones">Evaluaciones</option>
                      <option value="Historias clínicas">Historias clínicas</option>
                      <option value="Informes escolares">Informes escolares</option>
                      <option value="Informes judiciales">Informes judiciales</option>
                    </select>

                    <button
                      onClick={() => setIsUploadModalOpen(true)}
                      className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-3 py-1.5 rounded-lg cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" /> Subir
                    </button>
                  </div>
                </div>

                {/* Documents Table */}
                {patientDocs.length === 0 ? (
                  <div className="p-10 border border-dashed border-slate-200 rounded-xl text-center text-slate-400 bg-slate-50/20" id="empty-docs-view">
                    <FileText className="w-10 h-10 mx-auto stroke-1 mb-2 text-slate-300" />
                    <p className="text-xs font-semibold text-slate-700">Sin documentos clínicos cargados</p>
                    <p className="text-[11px] text-slate-450 mt-1">Cargue consentimientos o evaluaciones para asegurar la trazabilidad del centro.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto" id="docs-history-table">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-450 uppercase font-mono tracking-wider text-[10px] font-semibold">
                          <th className="pb-3 pr-2">Nombre del documento</th>
                          <th className="pb-3 px-2">Especialidad / Tipo</th>
                          <th className="pb-3 px-2">Subida / Autor</th>
                          <th className="pb-3 px-2">Peso</th>
                          <th className="pb-3 pl-2 text-right">Acciones</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {patientDocs.map((doc) => (
                          <tr key={doc.id} className="hover:bg-slate-50/50">
                            <td className="py-3 pr-2 space-y-1">
                              <span className="font-semibold text-slate-900 block">{doc.title}</span>
                              <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                                <span className="bg-slate-100 text-slate-500 font-bold px-1 rounded uppercase">{doc.fileType}</span>
                                <span>v{doc.versions.length}</span>
                              </span>
                            </td>
                            <td className="py-3 px-2 space-y-1">
                              <span className="bg-slate-100 text-slate-700 font-medium px-1.5 py-0.5 rounded text-[10px] inline-block">{doc.type}</span>
                              <span className="text-slate-400 block text-[10px]">{doc.specialty}</span>
                            </td>
                            <td className="py-3 px-2 space-y-0.5 font-mono">
                              <span className="text-slate-900 block">{doc.uploadedAt}</span>
                              <span className="text-slate-400 text-[10px]">{doc.uploadedBy}</span>
                            </td>
                            <td className="py-3 px-2 font-mono text-slate-500">{doc.fileSize}</td>
                            <td className="py-3 pl-2 text-right">
                              <div className="flex gap-1.5 justify-end">
                                <button
                                  onClick={() => setPreviewingDoc(doc)}
                                  className="p-1 px-2 border border-slate-200 text-slate-550 hover:bg-slate-100 rounded text-[10px] font-semibold cursor-pointer"
                                  title="Ver Vista Previa"
                                >
                                  Ver
                                </button>
                                <button
                                  onClick={() => setDocumentVersionId(doc.id)}
                                  className="p-1 px-2 border border-indigo-200 text-indigo-600 hover:bg-indigo-50 rounded text-[10px] font-semibold cursor-pointer"
                                  title="Subir Nueva Versión"
                                >
                                  Nueva version
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: Appointments of the patient */}
            {activeClinicalTab === 'agenda' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6" id="appointments-tab">
                <div className="space-y-0.5">
                  <h4 className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
                    🗓️ Historial de Turnos de {activePatient.name}
                  </h4>
                  <p className="text-slate-400 text-xs font-sans">Consulta los turnos programados, en curso, finalizados o cancelados.</p>
                </div>

                {patientAppointments.length === 0 ? (
                  <div className="p-8 border border-dashed border-slate-200 rounded-xl text-center text-slate-400 bg-slate-50/20">
                    <p className="text-xs font-medium">No se registran turnos actuales o históricos para el paciente.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {patientAppointments.map((app) => {
                      const clinician = professionals.find(p => p.id === app.professionalId);
                      return (
                        <div key={app.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between gap-4 text-xs">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white border border-slate-200 rounded-lg flex flex-col items-center justify-center font-mono">
                              <span className="font-bold text-slate-800 leading-tight">{app.time}</span>
                              <span className="text-[9px] text-slate-450 uppercase">Hora</span>
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-slate-900">{clinician?.name || 'Clínico'}</span>
                                <span className="bg-slate-200/70 text-slate-700 px-2 py-0.5 rounded-[5px] text-[10px] font-medium">{app.specialty}</span>
                              </div>
                              <p className="text-slate-500 font-mono text-[10px] mt-1">Fecha agendada: {app.date}</p>
                            </div>
                          </div>

                          <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-md ${
                            app.status === 'Confirmado' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                            app.status === 'En curso' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                            app.status === 'Finalizado' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                            app.status === 'Ausente' ? 'bg-rose-50 text-rose-700 border border-rose-100' :
                            'bg-slate-200/50 text-slate-500'
                          }`}>
                            {app.status}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

          </div>
        )}

      </div>

      {/* MODAL 1: ADD / EDIT PATIENT (Admin-only) */}
      {isPatientModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="patient-edit-modal">
          <div className="bg-white rounded-2xl w-full max-w-2xl border border-slate-100 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center text-slate-900 bg-slate-50">
              <h3 className="text-lg font-display font-semibold">
                {selectedPatientForEdit ? `Editar Paciente: ${selectedPatientForEdit.name}` : 'Registrar Nuevo Paciente'}
              </h3>
              <button 
                onClick={() => setIsPatientModalOpen(false)}
                className="p-1 px-2.5 rounded-lg hover:bg-slate-150 text-slate-400 hover:text-slate-800 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePatient} className="p-6 space-y-5 text-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Nombre Completo</label>
                  <input
                    type="text"
                    required
                    value={patientForm.name}
                    onChange={(e) => setPatientForm({ ...patientForm, name: e.target.value })}
                    placeholder="Ej. Juan Pérez"
                    className="w-full p-2.5 bg-white border border-slate-250 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                {/* Identity Identification */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">CI / Documento de Identidad</label>
                  <input
                    type="text"
                    required
                    value={patientForm.documentId}
                    onChange={(e) => setPatientForm({ ...patientForm, documentId: e.target.value })}
                    placeholder="Ej. x.xxx.xxx-x"
                    className="w-full p-2.5 bg-white border border-slate-250 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                {/* Birthdate */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Fecha de Nacimiento</label>
                  <input
                    type="date"
                    required
                    value={patientForm.birthDate}
                    onChange={(e) => setPatientForm({ ...patientForm, birthDate: e.target.value })}
                    className="w-full p-2.5 bg-white border border-slate-250 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                {/* Status */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Estado de Admisión</label>
                  <select
                    value={patientForm.status}
                    onChange={(e) => setPatientForm({ ...patientForm, status: e.target.value as PatientStatus })}
                    className="w-full p-2.5 bg-white border border-slate-250 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="Activo">Activo</option>
                    <option value="Pendiente">Pendiente</option>
                    <option value="Lista de espera">Lista de espera</option>
                    <option value="Inactivo">Inactivo</option>
                  </select>
                </div>

                {/* Referral Source / Convenio */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Procedencia / Convenio</label>
                  <select
                    value={patientForm.referralSource}
                    onChange={(e) => setPatientForm({ ...patientForm, referralSource: e.target.value as ReferralSource })}
                    className="w-full p-2.5 bg-white border border-slate-250 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-none font-medium"
                  >
                    <option value="BPS">BPS</option>
                    <option value="Camec">Camec (Mutualista)</option>
                    <option value="Evangélico">Evangélico (Mutualista)</option>
                    <option value="Particular">Particular (Privado)</option>
                  </select>
                </div>
                
                {/* Contact phone */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Teléfono Móvil o de Contacto</label>
                  <input
                    type="text"
                    required
                    value={patientForm.phone}
                    onChange={(e) => setPatientForm({ ...patientForm, phone: e.target.value })}
                    placeholder="Ej. +598 ..."
                    className="w-full p-2.5 bg-white border border-slate-250 rounded-xl focus:ring-1"
                  />
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Correo Electrónico (Notificación)</label>
                  <input
                    type="email"
                    required
                    value={patientForm.email}
                    onChange={(e) => setPatientForm({ ...patientForm, email: e.target.value })}
                    placeholder="Ej. mail@gmail.com"
                    className="w-full p-2.5 bg-white border border-slate-250 rounded-xl focus:ring-1"
                  />
                </div>

                {/* Guardian / responsible (if child) */}
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-xs font-semibold text-slate-700">Tutor Responsable / Parentesco (Opcional)</label>
                  <input
                    type="text"
                    value={patientForm.guardianName}
                    onChange={(e) => setPatientForm({ ...patientForm, guardianName: e.target.value })}
                    placeholder="Ej. Padre, Madre o Tutor)"
                    className="w-full p-2.5 bg-white border border-slate-250 rounded-xl focus:ring-1"
                  />
                </div>
              </div>

              {/* Checkboxes Area: ACTIVE SPECIALTIES */}
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <label className="text-xs font-semibold text-slate-700 block">Especialidades Clínicas Requeridas (Ficha segmentada)</label>
                <div className="grid grid-cols-2 gap-3" id="specialties-checkboxes">
                  {['Psicología', 'Psicopedagogía', 'Fonoaudiología', 'Terapia Ocupacional'].map((spec) => {
                    const isChecked = patientForm.activeSpecialties.includes(spec as Specialty);
                    return (
                      <button
                        key={spec}
                        type="button"
                        onClick={() => handleToggleSpecialty(spec as Specialty)}
                        className={`p-3 border text-left rounded-xl font-medium text-xs flex items-center justify-between transition cursor-pointer ${
                          isChecked ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'bg-white border-slate-250 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span>{spec === 'Psicología' ? '🟣' : spec === 'Psicopedagogía' ? '🔵' : spec === 'Fonoaudiología' ? '🟢' : '🟠'} {spec}</span>
                        {isChecked ? <Check className="w-4 h-4 text-indigo-600" /> : <Plus className="w-3.5 h-3.5 text-slate-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Checkboxes Area: ASSIGNED CLINICIANS */}
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <label className="text-xs font-semibold text-slate-700 block">Profesionales Asignados al Tratamiento</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5" id="clinical-assignments-checkboxes">
                  {professionals.map((prof) => {
                    const isAssigned = patientForm.assignedProfessionals.includes(prof.id);
                    return (
                      <button
                        key={prof.id}
                        type="button"
                        onClick={() => handleToggleProfessional(prof.id)}
                        className={`p-3 border text-left rounded-xl transition flex items-center justify-between cursor-pointer ${
                          isAssigned ? 'bg-slate-100 border-slate-750 text-slate-900 font-semibold' : 'bg-white border-slate-250 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: prof.color }}></span>
                          <div>
                            <div className="text-xs">{prof.name}</div>
                            <div className="text-[10px] text-slate-400 font-mono">{prof.specialty} · {prof.license}</div>
                          </div>
                        </div>
                        {isAssigned ? <Check className="w-4 h-4 text-emerald-600" /> : <Plus className="w-3.5 h-3.5 text-slate-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setIsPatientModalOpen(false)}
                  className="bg-slate-50 hover:bg-slate-100 border border-slate-200 py-2.5 px-5 rounded-xl font-semibold cursor-pointer text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-750 text-white font-semibold py-2.5 px-5 rounded-xl cursor-pointer shadow-xs"
                >
                  Guardar Datos
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: QUICK APPOINTMENT PROGRAMMING */}
      {isScheduleQuickModalOpen && selectedPatientForQuickSchedule && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="quick-schedule-modal">
          <div className="bg-white rounded-2xl w-full max-w-md border border-slate-100 shadow-2xl">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-base font-display font-semibold text-slate-900">Programar Sesión para: {selectedPatientForQuickSchedule.name}</h3>
              <button onClick={() => setIsScheduleQuickModalOpen(false)} className="text-slate-400 hover:text-slate-700">✕</button>
            </div>

            <form onSubmit={handleSaveQuickSchedule} className="p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Especialidad para el Turno</label>
                <select
                  value={quickSchSpecialty}
                  onChange={(e) => {
                    const val = e.target.value as Specialty;
                    setQuickSchSpecialty(val);
                    // Autofill first matching physician
                    const match = professionals.find(p => p.specialty === val);
                    if (match) setQuickSchProfessional(match.id);
                  }}
                  className="w-full p-2.5 bg-white border border-slate-250 rounded-xl focus:ring-1 focus:ring-indigo-505"
                >
                  {selectedPatientForQuickSchedule.activeSpecialties.map((spec) => (
                    <option key={spec} value={spec}>{spec}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Profesional Asignado</label>
                <select
                  value={quickSchProfessional}
                  onChange={(e) => {
                    setQuickSchProfessional(e.target.value);
                    const doc = professionals.find(p => p.id === e.target.value);
                    if (doc) setQuickSchSpecialty(doc.specialty);
                  }}
                  className="w-full p-2.5 bg-white border border-slate-250 rounded-xl"
                >
                  {professionals.filter(p => selectedPatientForQuickSchedule.activeSpecialties.includes(p.specialty)).map((prof) => (
                    <option key={prof.id} value={prof.id}>{prof.name} ({prof.specialty})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Fecha del Turno</label>
                  <input
                    type="date"
                    required
                    value={quickSchDate}
                    onChange={(e) => setQuickSchDate(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Hora de Inicio</label>
                  <input
                    type="time"
                    required
                    value={quickSchTime}
                    onChange={(e) => setQuickSchTime(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Estado del Turno</label>
                <select
                  value={quickSchStatus}
                  onChange={(e) => setQuickSchStatus(e.target.value as AppointmentStatus)}
                  className="w-full p-2.5 bg-white border border-slate-250 rounded-xl font-medium text-slate-800"
                >
                  <option value="Programado">📅 Programado</option>
                  <option value="Confirmado">👍 Confirmado</option>
                  <option value="En curso">🔄 En curso</option>
                  <option value="Finalizado">✔️ Asiste (Finalizado)</option>
                  <option value="Ausente">❌ Inasistencia (Ausente)</option>
                  <option value="Cancelado">🔄 Reprogramado (Cancelado)</option>
                </select>
              </div>

              <div className="pt-4 border-t border-slate-100 flex gap-2.5 justify-end">
                <button
                  type="button"
                  onClick={() => setIsScheduleQuickModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-slate-655 font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-white font-semibold shadow-xs"
                >
                  Programar Turno
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: UPLOAD NEW PATIENT DOCUMENT */}
      {isUploadModalOpen && viewingPatientId && activePatient && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="upload-doc-modal">
          <div className="bg-white rounded-2xl w-full max-w-md border border-slate-100 shadow-2xl">
            <div className="p-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center text-slate-900">
              <h3 className="font-display font-semibold">Subir Documento para {activePatient.name}</h3>
              <button onClick={() => setIsUploadModalOpen(false)} className="text-slate-450 hover:text-slate-800">✕</button>
            </div>

            <form onSubmit={handleSaveDoc} className="p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Título / Nombre del archivo</label>
                <input
                  type="text"
                  required
                  value={newDocData.title}
                  onChange={(e) => setNewDocData({ ...newDocData, title: e.target.value })}
                  placeholder="Ej. Consentimiento de Sesiones Escolares"
                  className="w-full p-2.5 bg-white border border-slate-250 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Tipo de Documento</label>
                  <select
                    value={newDocData.type}
                    onChange={(e) => setNewDocData({ ...newDocData, type: e.target.value as DocumentType })}
                    className="w-full p-2.5 bg-white border border-slate-250 rounded-xl"
                  >
                    <option value="Informes clínicos">Informes clínicos</option>
                    <option value="Consentimientos informados">Consentimientos informados</option>
                    <option value="Derivaciones">Derivaciones</option>
                    <option value="Evaluaciones">Evaluaciones</option>
                    <option value="Historias clínicas">Historias clínicas</option>
                    <option value="Informes escolares">Informes escolares</option>
                    <option value="Informes judiciales">Informes judiciales</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Especialidad Ligada</label>
                  <select
                    value={newDocData.specialty}
                    onChange={(e) => setNewDocData({ ...newDocData, specialty: e.target.value as Specialty })}
                    className="w-full p-2.5 bg-white border border-slate-250 rounded-xl"
                  >
                    {activePatient.activeSpecialties.map((spec) => (
                      <option key={spec} value={spec}>{spec}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Formato del Archivo</label>
                  <select
                    value={newDocData.fileType}
                    onChange={(e) => setNewDocData({ ...newDocData, fileType: e.target.value })}
                    className="w-full p-2.5 bg-white border border-slate-250 rounded-xl"
                  >
                    <option value="pdf">PDF (.pdf)</option>
                    <option value="docx">Word (.docx)</option>
                    <option value="png">Imagen (.png)</option>
                    <option value="jpg">Imagen (.jpg)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Usuario Gestor</label>
                  <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl font-mono text-slate-550 truncate">
                    {currentUser.name}
                  </div>
                </div>
              </div>

              {/* Drag Area Interface representation (pure lúdica y guiada) */}
              <div className="p-6 border border-dashed border-indigo-250 rounded-xl bg-indigo-50/20 text-center space-y-1">
                <Upload className="w-6 h-6 text-indigo-500 mx-auto" />
                <span className="font-semibold text-indigo-700 block">Zona de Carga Interactiva</span>
                <p className="text-[10px] text-slate-400">Arrastre y suelte su archivo local aquí para simular</p>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Notas de la Carga (Opcional)</label>
                <textarea
                  value={newDocData.notes}
                  onChange={(e) => setNewDocData({ ...newDocData, notes: e.target.value })}
                  placeholder="Ej. Copia digitalizada firmada físicamente por los padres..."
                  className="w-full p-2.5 bg-white border border-slate-250 rounded-xl h-20"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-xs"
                >
                  Registrar Archivo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: UPLOAD NEW VERSION OF FILE (incremental) */}
      {documentVersionId && (() => {
        const targetDoc = documents.find(d => d.id === documentVersionId);
        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="upload-version-modal">
            <div className="bg-white rounded-2xl w-full max-w-md border border-slate-100 shadow-2xl">
              <div className="p-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center text-slate-900">
                <h3 className="font-display font-semibold">Subir Nueva Versión</h3>
                <button onClick={() => setDocumentVersionId(null)} className="text-slate-400">✕</button>
              </div>

              <form onSubmit={handleSaveNewVersion} className="p-5 space-y-4 text-xs">
                <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-900 space-y-0.5">
                  <span className="font-bold block">Documento base: "{targetDoc?.title}"</span>
                  <p className="text-[10px] leading-normal text-slate-500">
                    Se asociará una nueva versión cronológica. La versión anterior (v{targetDoc?.versions.length}) quedará indexada en el historial de manera inalterable.
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Notas de los cambios en esta versión</label>
                  <textarea
                    required
                    value={newVersionNotes}
                    onChange={(e) => setNewVersionNotes(e.target.value)}
                    placeholder="Ej. Corrección del diagnóstico sugerido o nueva firma recibida en secretaría..."
                    className="w-full p-2.5 bg-white border border-slate-250 rounded-xl h-24"
                  />
                </div>

                {/* Drag-drop simulator row */}
                <div className="p-5 border border-dashed border-indigo-200 bg-indigo-50/10 rounded-xl text-center">
                  <History className="w-5 h-5 text-indigo-500 mx-auto" />
                  <span className="font-semibold text-slate-750 block mt-1">Cargar Nueva Versión</span>
                  <p className="text-[10px] text-slate-400">El sistema incrementará la firma v{((targetDoc?.versions.length || 1) + 1)} automáticamente.</p>
                </div>

                <div className="pt-4 border-t border-slate-110 flex gap-2.5 justify-end">
                  <button
                    type="button"
                    onClick={() => setDocumentVersionId(null)}
                    className="px-4 py-2 border border-slate-200 rounded-lg text-slate-655"
                  >
                    Salir
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white rounded-lg font-semibold shadow-xs"
                  >
                    Subir v{((targetDoc?.versions.length || 1) + 1)}
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {/* OVERLAY PREVIEWER: PREVIEW CLINICAL FILES GENTLY */}
      {previewingDoc && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="document-previewer-overlay">
          <div className="bg-slate-900 rounded-2xl w-full max-w-3xl border border-slate-800 shadow-2xl overflow-hidden text-white">
            
            {/* Top Toolbar */}
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center text-xs">
              <div className="space-y-0.5">
                <span className="font-semibold text-slate-100 block">{previewingDoc.title}</span>
                <p className="text-[10px] text-slate-450 font-mono">Indexado como {previewingDoc.type} · {previewingDoc.fileSize}</p>
              </div>

              <div className="flex items-center gap-2">
                <a 
                  href="#"
                  onClick={(e) => { e.preventDefault(); alert('Simulación: El documento está codificado de forma segura. Descarga iniciada.'); }}
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 px-3 py-1.5 rounded-lg text-[11px] font-semibold"
                >
                  <Download className="w-3.5 h-3.5" /> Descargar
                </a>
                <button
                  onClick={() => setPreviewingDoc(null)}
                  className="p-1 px-2.5 rounded-lg bg-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-700"
                >
                  Cerrar
                </button>
              </div>
            </div>

            {/* Simulated Clinical Sheet View */}
            <div className="p-8 md:p-12 overflow-y-auto max-h-[60vh] bg-neutral-100 text-neutral-800 font-sans" id="sheet-preview-doc">
              <div className="max-w-xl mx-auto bg-white p-8 md:p-12 shadow-md border border-neutral-200 min-h-[460px] flex flex-col justify-between">
                
                {/* Header branding */}
                <div className="border-b-2 border-neutral-900 pb-4 flex justify-between items-start text-xs font-mono">
                  <div>
                    <h5 className="font-bold text-sm tracking-tight text-neutral-900">SINERGIA CLÍNICA INTEGRAL</h5>
                    <p className="text-[10px] text-neutral-500">Centro Médico Terapéutico Interdisciplinar</p>
                  </div>
                  <span className="text-[10px] bg-neutral-100 text-neutral-700 px-2 py-0.5 border border-neutral-300 font-bold">REPORTE CLÍNICO SECRETO</span>
                </div>

                {/* Patient data block */}
                <div className="my-6 grid grid-cols-2 gap-4 text-[11px] font-mono bg-neutral-50 p-3.5 border border-neutral-200">
                  <div><strong>PACIENTE:</strong> {activePatient?.name}</div>
                  <div><strong>CI:</strong> {activePatient?.documentId}</div>
                  <div><strong>PROFE:</strong> {previewingDoc.uploadedBy}</div>
                  <div><strong>ÁREA:</strong> {previewingDoc.specialty}</div>
                </div>

                {/* Simulation content template */}
                <div className="space-y-4 flex-1">
                  <h4 className="text-sm font-bold text-neutral-900 underline block uppercase">VALORACIÓN: {previewingDoc.title}</h4>
                  <p className="text-xs leading-relaxed text-neutral-700 text-justify font-sans">
                    Documento de valor estratégico para la coordinación interdisciplinar de las terapias. Se establece de forma definitiva la validez de las metodologías aplicadas. Este informe incluye el perfil descriptivo del comportamiento motor, visomotor, conductual y emocional que ha sido relevado en bloques continuos por los profesionales actuantes.
                  </p>
                  <p className="text-xs leading-relaxed text-neutral-700 text-justify font-sans">
                    Queda asentado de mutuo acuerdo con los responsables familiares el esquema de visitas de lunes a viernes y el plan integral para la segregación documental, garantizando la inalterabilidad e inmutabilidad de los registros históricos del paciente en el centro.
                  </p>
                </div>

                {/* Version & Sign block */}
                <div className="border-t border-neutral-200 pt-4 flex justify-between items-end text-[10px] font-mono mt-8">
                  <div>
                    <span>Sello de Validación Electrónica</span>
                    <p className="text-emerald-700 font-bold">DOCUMENTO VALIDADO v{previewingDoc.versions.length}</p>
                  </div>
                  <div className="text-right">
                    <span>Firma Digital Sello N° 1240a</span>
                    <p className="text-black font-semibold">C. M. Sinergia</p>
                  </div>
                </div>

              </div>
            </div>

            {/* Version control footer panel inside previewer */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 text-xs">
              <span className="text-[10px] uppercase font-mono text-slate-400 block mb-2 font-semibold">Historial de Versiones del Documento:</span>
              <div className="divide-y divide-slate-800 max-h-[140px] overflow-y-auto" id="version-timeline-preview">
                {previewingDoc.versions.map((ver, idx) => (
                  <div key={idx} className="py-2.5 first:pt-0 last:pb-0 flex items-start gap-2.5 justify-between">
                    <div className="flex gap-2">
                      <span className="bg-slate-800 text-slate-350 px-2 py-0.5 rounded font-mono text-[10px]">v{ver.version}</span>
                      <div className="min-w-0">
                        <p className="text-slate-300 font-medium truncate">{ver.notes}</p>
                        <span className="text-[10px] text-slate-450 block">{ver.date} · Por {ver.authorName}</span>
                      </div>
                    </div>
                    <span className="text-slate-500 font-mono text-[10px] whitespace-nowrap">{ver.fileSize}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
