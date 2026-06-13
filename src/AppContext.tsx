/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Patient, Professional, Appointment, ClinicalRecord, PatientDocument, AuditLog, 
  Specialty, PatientStatus, ProfessionalStatus, AppointmentStatus, ClinicalRecordType, DocumentType,
  PatientProfessional, UserProfile, AppRole, RolePermissions
} from './types';
import { 
  INITIAL_PATIENTS, INITIAL_PROFESSIONALS, getInitialAppointments, 
  INITIAL_CLINICAL_RECORDS, INITIAL_DOCUMENTS, INITIAL_AUDIT_LOGS,
  INITIAL_PATIENT_PROFESSIONALS, INITIAL_ROLES, INITIAL_USER_PROFILES
} from './initialData';
import { supabase } from './lib/supabase';


export interface User {
  username: string;
  name: string;
  role: string; // Dynamic role (Administrador, Profesional, etc. refering to AppRole.id)
  professionalId?: string; // If role is Profesional, bonds to p1, p2, p3, p4
}

interface AppContextType {
  currentUser: User;
  setCurrentUser: (user: User) => void;
  isLoggedIn: boolean;
  loginUser: (username: string, role: string, name: string, professionalId?: string) => boolean;
  logoutUser: () => void;
  patients: Patient[];
  professionals: Professional[];
  patientProfessionals: PatientProfessional[];
  appointments: Appointment[];
  records: ClinicalRecord[];
  documents: PatientDocument[];
  auditLogs: AuditLog[];
  userProfiles: UserProfile[];
  roles: AppRole[];
  saveUserProfile: (profile: UserProfile) => Promise<void>;
  saveRole: (role: AppRole) => void;
  currentUserPermissions: RolePermissions;
  
  // Patient Actions
  savePatient: (patient: Patient) => Promise<void>;
  deletePatient: (id: string) => Promise<void>;
  savePatientAssignments: (patientId: string, professionalIds: string[]) => void;
  
  // Professional Actions
  saveProfessional: (professional: Professional) => void;
  
  // Appointment Actions
  saveAppointment: (appointment: Appointment) => void;
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  deleteAppointment: (id: string) => void;
  
  // Clinical Record Actions
  saveClinicalRecord: (record: Omit<ClinicalRecord, 'id' | 'sessionNumber' | 'interdisciplinaryComments'>) => void;
  addInterdisciplinaryComment: (recordId: string, text: string) => void;
  updateClinicalRecord: (id: string, text: string, recordType: ClinicalRecordType, date?: string, time?: string) => void;
  deleteClinicalRecord: (id: string) => void;
  
  // Document Actions
  saveDocument: (doc: Omit<PatientDocument, 'id' | 'uploadedAt' | 'uploadedBy' | 'versions'>, initialNotes?: string) => void;
  uploadNewVersion: (documentId: string, fileSize: string, notes?: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_PREFIX = 'interdisciplinary_center_';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Core states
  const [currentUser, setCurrentUserInternal] = useState<User>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}current_user`);
    if (saved) return JSON.parse(saved);
    return { username: 'admin', name: 'Administrador Principal', role: 'Administrador' };
  });

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}is_logged_in`);
    return saved === 'true';
  });

  /*const [professionals, setProfessionals] = useState<Professional[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}professionals`);
    return saved ? JSON.parse(saved) : INITIAL_PROFESSIONALS;
  });*/
  const [patients, setPatients] = useState<Patient[]>([]);
  const [professionals, setProfessionals] = useState<Professional[]>([]);

  useEffect(() => {
  const loadProfessionals = async () => {
    const { data, error } = await supabase
      .from('professionals')
      .select('*');

    console.log('PROFESSIONALS DATA:', data);
    console.log('PROFESSIONALS ERROR:', error);

    if (!error && data?.length > 0) {
      setProfessionals(data);
    }
  };

  loadProfessionals();
}, []);

  const [patientProfessionals, setPatientProfessionals] = useState<PatientProfessional[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}patient_professionals`);
    return saved ? JSON.parse(saved) : INITIAL_PATIENT_PROFESSIONALS;
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}appointments`);
    return saved ? JSON.parse(saved) : getInitialAppointments();
  });

  useEffect(() => {
  const loadAppointments = async () => {
    const result = await supabase
      .from('appointments')
      .select('*');

    console.log('APPOINTMENTS COMPLETE RESULT:', result);

    const { data, error } = result;

    console.log('APPOINTMENTS DATA:', data);
    console.log('APPOINTMENTS ERROR:', error);

    if (!error && data?.length > 0) {
      setAppointments(data);
    }
  };

  loadAppointments();
}, []);

  useEffect(() => {
  const loadPatients = async () => {
    const { data, error } = await supabase
      .from('patients')
      .select('*');

    console.log('PATIENTS DATA:', data);
    console.log('PATIENTS ERROR:', error);

    if (!error && data) {
      const mappedPatients: Patient[] = data.map(patient => ({
        id: patient.id,
        centerId: patient.center_id,
        name: patient.name,
        documentId: patient.document_id,
        birthDate: patient.birth_date,
        status: patient.status,
        referralSource: patient.referral_source,
        activeSpecialties: patient.active_specialties || [],
        phone: patient.phone,
        email: patient.email,
        guardianName: patient.guardian_name
      }));

      setPatients(mappedPatients);
    }
  };

  loadPatients();
}, []);

useEffect(() => {
  const loadUserProfiles = async () => {

    const result = await supabase
      .from('user_profiles')
      .select('*');

    console.log('USERS COMPLETE RESULT:', result);

    const { data, error } = result;

    console.log('USERS DATA:', data);
    console.log('USERS ERROR:', error);

    if (!error && data?.length > 0) {

      const mappedUsers: UserProfile[] = data.map(user => ({
        id: user.id,
        centerId: user.center_id,
        username: user.username,
        name: user.full_name || user.username,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
        professionalId: user.professional_id,
        authUserId: user.auth_user_id,
        status: user.status,
        mustChangePassword: user.must_change_password,
        createdAt: user.created_at,
        updatedAt: user.updated_at
      }));

      setUserProfiles(mappedUsers);
    }
  };

  loadUserProfiles();
}, []);

  const [records, setRecords] = useState<ClinicalRecord[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}records`);
    return saved ? JSON.parse(saved) : INITIAL_CLINICAL_RECORDS;
  });

  useEffect(() => {
  const loadClinicalRecords = async () => {

    const result = await supabase
      .from('clinical_records')
      .select('*');

    console.log('CLINICAL RECORDS COMPLETE RESULT:', result);

    const { data, error } = result;

    console.log('CLINICAL RECORDS DATA:', data);
    console.log('CLINICAL RECORDS ERROR:', error);

    if (!error && data?.length > 0) {
      setRecords(data);
    }
  };

  loadClinicalRecords();
}, []);

  const [documents, setDocuments] = useState<PatientDocument[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}documents`);
    return saved ? JSON.parse(saved) : INITIAL_DOCUMENTS;
  });

  useEffect(() => {
  const loadDocuments = async () => {

    const result = await supabase
      .from('patient_documents')
      .select('*');

    console.log('DOCUMENTS COMPLETE RESULT:', result);

    const { data, error } = result;

    console.log('DOCUMENTS DATA:', data);
    console.log('DOCUMENTS ERROR:', error);

    if (!error && data?.length > 0) {
      setDocuments(data);
    }
  };

  loadDocuments();
}, []);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}audit_logs`);
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS();
  });

  const [userProfiles, setUserProfiles] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}user_profiles`);
    return saved ? JSON.parse(saved) : INITIAL_USER_PROFILES;
  });

  const [roles, setRoles] = useState<AppRole[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}roles`);
    return saved ? JSON.parse(saved) : INITIAL_ROLES;
  });

  // 2. Persist to localStorage on change
  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}current_user`, JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}is_logged_in`, String(isLoggedIn));
  }, [isLoggedIn]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}patients`, JSON.stringify(patients));
  }, [patients]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}professionals`, JSON.stringify(professionals));
  }, [professionals]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}patient_professionals`, JSON.stringify(patientProfessionals));
  }, [patientProfessionals]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}appointments`, JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}records`, JSON.stringify(records));
  }, [records]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}documents`, JSON.stringify(documents));
  }, [documents]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}audit_logs`, JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}user_profiles`, JSON.stringify(userProfiles));
  }, [userProfiles]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}roles`, JSON.stringify(roles));
  }, [roles]);

  // Dynamically compute permissions for current user
  const currentUserPermissions = React.useMemo<RolePermissions>(() => {
    const activeRole = roles.find(r => r.id === currentUser.role);
    if (activeRole) {
      return activeRole.permissions;
    }
    // Deep fallback if role is not defined or is dynamic but has no permissions record
    return {
      canAccessClinicalHistory: false,
      canAccessDocuments: false,
      canManagePatients: false,
      canManageProfessionals: false,
      canManageAppointments: false,
      canViewAuditLogs: false,
      patientVisibility: 'none',
      clinicalTabVisibility: 'none'
    };
  }, [currentUser.role, roles]);

  // 3. System auditing helper
  const logSecurityAction = (action: string) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      user: currentUser.name,
      role: currentUser.role,
      action,
      timestamp: new Date().toISOString()
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const setCurrentUser = (user: User) => {
    setCurrentUserInternal(user);
    const logAction = `Cambio de usuario activo a: ${user.name} (${user.role}).`;
    // We log it synchronously
    const newLog: AuditLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      user: user.name,
      role: user.role,
      action: logAction,
      timestamp: new Date().toISOString()
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const loginUser = (username: string, role: string, name: string, professionalId?: string): boolean => {
    const newUser: User = { username, role, name, professionalId };
    setCurrentUserInternal(newUser);
    setIsLoggedIn(true);
    
    const loginLog: AuditLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      user: name,
      role: role,
      action: `Inició sesión con credenciales como ${role}.`,
      timestamp: new Date().toISOString()
    };
    setAuditLogs(prev => [loginLog, ...prev]);
    return true;
  };

  const logoutUser = () => {
    const logoutLog: AuditLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      user: currentUser.name,
      role: currentUser.role,
      action: `Cerró su sesión activa.`,
      timestamp: new Date().toISOString()
    };
    setAuditLogs(prev => [logoutLog, ...prev]);
    setIsLoggedIn(false);
  };

  // 4. Patient Actions (CRUD)
  const savePatient = async (patient: Patient) => {

  const exists = patients.some(p => p.id === patient.id);

  if (exists) {

    const { error } = await supabase
      .from('patients')
      .update({
        center_id: patient.centerId,
        name: patient.name,
        document_id: patient.documentId,
        birth_date: patient.birthDate,
        status: patient.status,
        referral_source: patient.referralSource,
        active_specialties: patient.activeSpecialties,
        phone: patient.phone,
        email: patient.email,
        guardian_name: patient.guardianName
      })
      .eq('id', patient.id);

    if (error) {
      console.error('ERROR UPDATE PATIENT:', error);
      alert(`Error actualizando paciente: ${error.message}`);
      return;
    }

    setPatients(prev =>
      prev.map(p => p.id === patient.id ? patient : p)
    );

    logSecurityAction(
      `Modificó datos del paciente: ${patient.name} (CI ${patient.documentId}).`
    );

  } else {

    const { error } = await supabase
      .from('patients')
      .insert({
        id: patient.id,
        center_id: patient.centerId,
        name: patient.name,
        document_id: patient.documentId,
        birth_date: patient.birthDate,
        status: patient.status,
        referral_source: patient.referralSource,
        active_specialties: patient.activeSpecialties,
        phone: patient.phone,
        email: patient.email,
        guardian_name: patient.guardianName
      });

    if (error) {
      console.error('ERROR INSERT PATIENT:', error);
      alert(`Error creando paciente: ${error.message}`);
      return;
    }

    setPatients(prev => [...prev, patient]);

    logSecurityAction(
      `Registró nuevo paciente en el sistema: ${patient.name} (CI ${patient.documentId}).`
    );
  }
};

  const deletePatient = async (id: string) => {

  const target = patients.find(p => p.id === id);

  if (!target) return;

  const { error } = await supabase
    .from('patients')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('ERROR DELETE PATIENT:', error);
    alert(`Error eliminando paciente: ${error.message}`);
    return;
  }

  setPatients(prev => prev.filter(p => p.id !== id));

  setAppointments(prev =>
    prev.filter(a => a.patientId !== id)
  );

  logSecurityAction(
    `Eliminó de manera permanente el paciente: ${target.name} (CI ${target.documentId}) junto con sus citas.`
  );
};

  // 5. Professional Actions
  const saveProfessional = (prof: Professional) => {
    setProfessionals(prev => {
      const exists = prev.some(p => p.id === prof.id);
      if (exists) {
        logSecurityAction(`Modificó ficha del profesional: ${prof.name} (Especialidad: ${prof.specialty}).`);
        return prev.map(p => p.id === prof.id ? prof : p);
      } else {
        logSecurityAction(`Registró nuevo profesional clínico: ${prof.name} (${prof.specialty}).`);
        return [...prev, prof];
      }
    });
  };

  // 6. Appointment Actions
  const saveAppointment = (app: Appointment) => {
    const pat = patients.find(p => p.id === app.patientId);
    const pro = professionals.find(p => p.id === app.professionalId);
    
    setAppointments(prev => {
      const exists = prev.some(a => a.id === app.id);
      if (exists) {
        logSecurityAction(`Reprogramó turno del paciente ${pat?.name || 'Desconocido'} con ${pro?.name || 'Terapeuta'} para el día ${app.date} a las ${app.time}.`);
        return prev.map(a => a.id === app.id ? app : a);
      } else {
        logSecurityAction(`Agendó nuevo turno para ${pat?.name || 'Desconocido'} con ${pro?.name || 'Terapeuta'} (${app.specialty}) para el ${app.date} a las ${app.time}.`);
        return [...prev, app];
      }
    });
  };

  const updateAppointmentStatus = (id: string, status: AppointmentStatus) => {
    setAppointments(prev => prev.map(app => {
      if (app.id === id) {
        const pat = patients.find(p => p.id === app.patientId);
        logSecurityAction(`Cambió estado del turno de ${pat?.name || 'Paciente'} a [${status}].`);
        return { ...app, status };
      }
      return app;
    }));
  };

  const deleteAppointment = (id: string) => {
    const target = appointments.find(a => a.id === id);
    if (!target) return;
    const pat = patients.find(p => p.id === target.patientId);
    setAppointments(prev => prev.filter(a => a.id !== id));
    logSecurityAction(`Canceló y eliminó turno de ${pat?.name || 'Paciente'} el día ${target.date} a las ${target.time}.`);
  };

  // 7. Clinical Record Actions Segmented by Specialty
  const saveClinicalRecord = (recordData: Omit<ClinicalRecord, 'id' | 'sessionNumber' | 'interdisciplinaryComments'>) => {
    const activePatientRecords = records.filter(r => r.patientId === recordData.patientId && r.specialty === recordData.specialty);
    const sessionNumber = activePatientRecords.length + 1;
    
    const newRecord: ClinicalRecord = {
      ...recordData,
      id: `rec-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      sessionNumber,
      interdisciplinaryComments: []
    };

    setRecords(prev => [newRecord, ...prev]);
    
    const pat = patients.find(p => p.id === recordData.patientId);
    const pro = professionals.find(p => p.id === recordData.professionalId);
    logSecurityAction(`Añadió sesión clínica N° ${sessionNumber} de ${recordData.specialty} para ${pat?.name || 'Paciente'} hecha por ${pro?.name || 'Terapeuta'}.`);

    // Sincronización automática de Asistencia con la Agenda/Calendario
    if (recordData.attendanceStatus) {
      const targetStatus: AppointmentStatus = 
        recordData.attendanceStatus === 'Asiste' ? 'Finalizado' :
        recordData.attendanceStatus === 'Inasistencia' ? 'Ausente' :
        'Cancelado'; // 'Reprogramado' maps to 'Cancelado' status in the business types

      setAppointments(prevApps => {
        // Find existing scheduled appointment on the same date for the same patient and professional
        const existingIndex = prevApps.findIndex(app => 
          app.patientId === recordData.patientId && 
          app.professionalId === recordData.professionalId && 
          app.date === recordData.date
        );

        if (existingIndex !== -1) {
          const updatedApps = [...prevApps];
          updatedApps[existingIndex] = {
            ...updatedApps[existingIndex],
            status: targetStatus
          };
          logSecurityAction(`Sincronización automática: Turno agendado en calendario actualizado a [${targetStatus}] al registrar sesión.`);
          return updatedApps;
        } else {
          // If no scheduled session exists, create a new appointment in the agenda post-facto
          const newApp: Appointment = {
            id: `app-auto-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            patientId: recordData.patientId,
            professionalId: recordData.professionalId,
            specialty: recordData.specialty,
            date: recordData.date,
            time: recordData.time,
            durationMinutes: 45,
            status: targetStatus
          };
          logSecurityAction(`Sincronización automática: Registrando nuevo turno de auxilio en agenda en estado [${targetStatus}] para ${pat?.name || 'Paciente'} el ${recordData.date}.`);
          return [...prevApps, newApp];
        }
      });
    }
  };

  const updateClinicalRecord = (id: string, text: string, recordType: ClinicalRecordType, date?: string, time?: string) => {
    setRecords(prev => prev.map(rec => {
      if (rec.id === id) {
        const pat = patients.find(p => p.id === rec.patientId);
        logSecurityAction(`Modificó la sesión clínica N° ${rec.sessionNumber} de ${rec.specialty} para ${pat?.name || 'Paciente'}.`);
        return {
          ...rec,
          text,
          recordType,
          ...(date ? { date } : {}),
          ...(time ? { time } : {})
        };
      }
      return rec;
    }));
  };

  const deleteClinicalRecord = (id: string) => {
    const target = records.find(r => r.id === id);
    if (!target) return;
    const pat = patients.find(p => p.id === target.patientId);
    setRecords(prev => prev.filter(r => r.id !== id));
    logSecurityAction(`Eliminó la sesión clínica N° ${target.sessionNumber} de ${target.specialty} para ${pat?.name || 'Paciente'}.`);
  };

  const addInterdisciplinaryComment = (recordId: string, text: string) => {
    // Current user comments must register their profile
    const activeProId = currentUser.role === 'Profesional' ? currentUser.professionalId : undefined;
    const activeProName = currentUser.name;
    const activeSpecialty = activeProId 
      ? professionals.find(p => p.id === activeProId)?.specialty || 'Psicología' 
      : 'Psicología'; // Default if admin

    const newComment = {
      id: `comm-${Date.now()}`,
      professionalId: activeProId || 'admin',
      professionalName: activeProName,
      specialty: activeSpecialty as Specialty,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      text
    };

    setRecords(prev => prev.map(rec => {
      if (rec.id === recordId) {
        const pat = patients.find(p => p.id === rec.patientId);
        logSecurityAction(`Agregó comentario interdisciplinario en la sesión N° ${rec.sessionNumber} de ${pat?.name || 'Paciente'}.`);
        return {
          ...rec,
          interdisciplinaryComments: [...rec.interdisciplinaryComments, newComment]
        };
      }
      return rec;
    }));
  };

  // 8. Document Repository Actions
  const saveDocument = (docData: Omit<PatientDocument, 'id' | 'uploadedAt' | 'uploadedBy' | 'versions'>, initialNotes?: string) => {
    const defaultAuthorName = currentUser.name;
    const todayStr = new Date().toISOString().split('T')[0];
    
    const newDoc: PatientDocument = {
      ...docData,
      id: `doc-${Date.now()}`,
      uploadedAt: todayStr,
      uploadedBy: defaultAuthorName,
      versions: [
        {
          version: 1,
          date: todayStr,
          authorName: defaultAuthorName,
          fileSize: docData.fileSize,
          notes: initialNotes || 'Carga inicial del documento clínico.'
        }
      ]
    };

    setDocuments(prev => [newDoc, ...prev]);
    
    const pat = patients.find(p => p.id === docData.patientId);
    logSecurityAction(`Subió el documento clínico "${docData.title}" (${docData.type}) asignado a ${pat?.name || 'Paciente'}.`);
  };

  const uploadNewVersion = (documentId: string, fileSize: string, notes?: string) => {
    setDocuments(prev => prev.map(doc => {
      if (doc.id === documentId) {
        const nextVerNum = doc.versions.length + 1;
        const defaultAuthorName = currentUser.name;
        const todayStr = new Date().toISOString().split('T')[0];
        
        const newVer = {
          version: nextVerNum,
          date: todayStr,
          authorName: defaultAuthorName,
          fileSize,
          notes: notes || `Versión ${nextVerNum} subida por actualización clínica.`
        };

        logSecurityAction(`Actualizó una nueva versión (v${nextVerNum}) del archivo "${doc.title}" para el paciente de ${doc.specialty}.`);
        return {
          ...doc,
          fileSize, // update latest file size
          versions: [newVer, ...doc.versions] // unshift new version for chronological display
        };
      }
      return doc;
    }));
  };

  const savePatientAssignments = (patientId: string, professionalIds: string[]) => {
    setPatientProfessionals(prev => {
      // Create a map of active status based on target list of professionalId strings
      const targetIds = new Set(professionalIds);
      
      // We will map over the existing assignments for this patient and set active = false for those not in targetIds
      let updated = prev.map(item => {
        if (item.patientId === patientId) {
          if (targetIds.has(item.professionalId)) {
            // It is in the target list, so it must be active = true
            targetIds.delete(item.professionalId); // Done with this one, no need to recreate
            return { ...item, active: true };
          } else {
            // It was previously assigned, but now removed. Set active = false to preserve history!
            return { ...item, active: false };
          }
        }
        return item;
      });

      // Any remaining ids in targetIds are brand-new assignments!
      const newAssignments: PatientProfessional[] = Array.from(targetIds).map(proId => {
        const specialty = professionals.find(p => p.id === proId)?.specialty || 'Psicología';
        return {
          id: `pp-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          patientId,
          professionalId: proId,
          specialty,
          assignedAt: new Date().toISOString().split('T')[0],
          active: true
        };
      });

      const finalWithNew = [...updated, ...newAssignments];

      // Audit Log
      const patName = patients.find(p => p.id === patientId)?.name || 'Paciente';
      const assignedNames = professionalIds
        .map(pid => professionals.find(p => p.id === pid)?.name)
        .filter(Boolean)
        .join(', ');
      logSecurityAction(`Actualizó asignaciones para: ${patName}. Profesionales activos actuales: [${assignedNames || 'Ninguno'}].`);

      return finalWithNew;
    });
  };

 const saveUserProfile = async (profile: UserProfile) => {
      const exists = userProfiles.some(up => up.id === profile.id);

if (exists) {

  const { error } = await supabase
    .from('user_profiles')
    .update({
      username: profile.username,
      full_name: profile.fullName,
      email: profile.email,
      role: profile.role,
      professional_id: profile.professionalId,
      status: profile.status,
      must_change_password: profile.mustChangePassword
    })
    .eq('id', profile.id);

  if (error) {
    console.error(error);
    return;
  }

  setUserProfiles(prev =>
    prev.map(up => up.id === profile.id ? profile : up)
  );

} else {

  const { error } = await supabase
    .from('user_profiles')
    .insert({
      id: profile.id,
      center_id: profile.centerId,
      username: profile.username,
      full_name: profile.fullName,
      email: profile.email,
      role: profile.role,
      professional_id: profile.professionalId,
      status: profile.status,
      must_change_password: profile.mustChangePassword
    });

  if (error) {
    console.error(error);
    return;
  }

  setUserProfiles(prev => [...prev, profile]);
}

logSecurityAction(
  `Modificó/creó perfil de usuario: ${profile.name} (${profile.role}).`
)};

  const saveRole = (role: AppRole) => {
    setRoles(prev => {
      const exists = prev.some(r => r.id === role.id);
      if (exists) {
        return prev.map(r => r.id === role.id ? role : r);
      }
      return [...prev, role];
    });
    logSecurityAction(`Modificó/creó rol de sistema: ${role.name}.`);
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      setCurrentUser,
      isLoggedIn,
      loginUser,
      logoutUser,
      patients,
      professionals,
      patientProfessionals,
      appointments,
      records,
      documents,
      auditLogs,
      userProfiles,
      roles,
      saveUserProfile,
      saveRole,
      currentUserPermissions,
      savePatient,
      deletePatient,
      savePatientAssignments,
      saveProfessional,
      saveAppointment,
      updateAppointmentStatus,
      deleteAppointment,
      saveClinicalRecord,
      addInterdisciplinaryComment,
      updateClinicalRecord,
      deleteClinicalRecord,
      saveDocument,
      uploadNewVersion
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
