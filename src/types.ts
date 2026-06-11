/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Specialty = 'Psicología' | 'Psicopedagogía' | 'Fonoaudiología' | 'Terapia Ocupacional';

export type PatientStatus = 'Activo' | 'Pendiente' | 'Lista de espera' | 'Inactivo';

export type ReferralSource = 'BPS' | 'Camec' | 'Evangélico' | 'Particular';

export type ProfessionalStatus = 'Disponible' | 'Parcialmente disponible' | 'No disponible';

export type AppointmentStatus = 'Programado' | 'Confirmado' | 'En curso' | 'Finalizado' | 'Ausente' | 'Cancelado';

export type ClinicalRecordType = 'Sesión individual' | 'Nota interdisciplinaria' | 'Evaluación' | 'Seguimiento';

export interface Patient {
  id: string;
  centerId?: string;
  name: string;
  documentId: string;
  birthDate: string;
  status: PatientStatus;
  referralSource?: ReferralSource; // Referral/cobertura source: BPS, Camec, Evangélico, Particular
  assignedProfessionals?: string[]; // Professional IDs (for backward compatibility if needed)
  activeSpecialties: Specialty[];
  phone: string;
  email: string;
  guardianName?: string; // If minor
}

export interface PatientProfessional {
  id: string;
  centerId?: string;
  patientId: string;
  professionalId: string;
  specialty: Specialty;
  assignedAt: string; // YYYY-MM-DD
  active: boolean;
}

export interface Professional {
  id: string;
  centerId?: string;
  name: string;
  license: string; // Matrícula
  specialty: Specialty;
  color: string; // Hex or tailwind color class
  status: ProfessionalStatus;
  activePatientsCount: number;
  weeklyHoursLimit: number;
}

export interface Appointment {
  id: string;
  centerId?: string;
  patientId: string;
  professionalId: string;
  specialty: Specialty;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  durationMinutes: number;
  status: AppointmentStatus;
}

export interface InterdisciplinaryComment {
  id: string;
  professionalId: string;
  professionalName: string;
  specialty: Specialty;
  date: string; // YYYY-MM-DD HH:MM
  text: string;
}

export interface ClinicalRecord {
  id: string;
  centerId?: string;
  patientId: string;
  sessionNumber: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  professionalId: string;
  specialty: Specialty;
  recordType: ClinicalRecordType;
  text: string;
  attendanceStatus?: 'Asiste' | 'Reprogramado' | 'Inasistencia'; // Optional attendance status linked to the calendar
  interdisciplinaryComments: InterdisciplinaryComment[]; // Custom notes from other practitioners
}

export type DocumentType = 
  | 'Informes clínicos'
  | 'Consentimientos informados'
  | 'Derivaciones'
  | 'Evaluaciones'
  | 'Historias clínicas'
  | 'Informes escolares'
  | 'Informes judiciales';

export interface DocumentVersion {
  version: number;
  date: string;
  authorName: string;
  fileSize: string;
  notes?: string;
}

export interface PatientDocument {
  id: string;
  centerId?: string;
  patientId: string;
  title: string;
  type: DocumentType;
  uploadedAt: string; // YYYY-MM-DD
  uploadedBy: string; // Professional Name
  specialty: Specialty;
  fileType: string; // e.g. 'pdf', 'docx', 'png'
  fileSize: string;
  versions: DocumentVersion[];
}

export interface AuditLog {
  id: string;
  centerId?: string;
  user: string;
  role: string; // Dynamic role
  action: string;
  timestamp: string; // ISO String
}

export interface RolePermissions {
  canAccessClinicalHistory: boolean;
  canAccessDocuments: boolean;
  canManagePatients: boolean;
  canManageProfessionals: boolean;
  canManageAppointments: boolean;
  canViewAuditLogs: boolean;
  patientVisibility: 'all' | 'assigned_only' | 'none';
  clinicalTabVisibility: 'all' | 'assigned_only' | 'none';
}

export interface AppRole {
  id: string; // 'Administrador', 'Profesional', 'Administrativo' or new dynamic roles
  name: string;
  description: string;
  permissions: RolePermissions;
}

export interface UserProfile {
  id: string;
  centerId?: string;
  username: string;
  name: string; // mantener para compatibilidad actual
  fullName?: string;
  email?: string;
  role: string;
  professionalId?: string;
  authUserId?: string;
  status: 'Activo' | 'Inactivo';
  mustChangePassword?: boolean;
  badgeColor?: string;
  desc?: string;
  createdAt: string;
  updatedAt?: string;
}
