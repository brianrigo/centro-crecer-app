/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Patient, Professional, Appointment, ClinicalRecord, PatientDocument, AuditLog, PatientProfessional, AppRole, UserProfile } from './types';

// Helper to get formatted date relative to today
export const getRelativeDateString = (offsetDays: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

export const INITIAL_ROLES: AppRole[] = [
  {
    id: 'Administrador',
    name: 'Administrador',
    description: 'Control de Administrador Principal: Acceso total e intersectorial a módulos, configuraciones, fichas clínicas y reportes de auditoría.',
    permissions: {
      canAccessClinicalHistory: true,
      canAccessDocuments: true,
      canManagePatients: true,
      canManageProfessionals: true,
      canManageAppointments: true,
      canViewAuditLogs: true,
      patientVisibility: 'all',
      clinicalTabVisibility: 'all'
    }
  },
  {
    id: 'Administrativo',
    name: 'Administrativo',
    description: 'Control de Admisión y Recepción: Gestión de agendas de citas, admisiones de pacientes y asignaciones, sin acceso al dossier clínico/médico.',
    permissions: {
      canAccessClinicalHistory: false,
      canAccessDocuments: false,
      canManagePatients: true,
      canManageProfessionals: false,
      canManageAppointments: true,
      canViewAuditLogs: false,
      patientVisibility: 'all',
      clinicalTabVisibility: 'none'
    }
  },
  {
    id: 'Profesional',
    name: 'Profesional',
    description: 'Espacio Clínico: Acceso a agenda propia, registro y visualización de evolución para pacientes asignados activamente.',
    permissions: {
      canAccessClinicalHistory: true,
      canAccessDocuments: true,
      canManagePatients: false,
      canManageProfessionals: false,
      canManageAppointments: false,
      canViewAuditLogs: false,
      patientVisibility: 'assigned_only',
      clinicalTabVisibility: 'assigned_only'
    }
  }
];

export const INITIAL_USER_PROFILES: UserProfile[] = [
  {
    id: 'u1',
    username: 'admin',
    name: 'Administrador Principal',
    role: 'Administrador',
    status: 'Activo',
    createdAt: getRelativeDateString(-120),
    badgeColor: 'bg-blue-100 text-blue-700 border-blue-200',
    desc: 'Control Total y Auditorías Centro Crecer'
  },
  {
    id: 'u2',
    username: 'recepcion',
    name: 'Sofía Rodríguez',
    role: 'Administrativo',
    status: 'Activo',
    createdAt: getRelativeDateString(-90),
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    desc: 'Gestión de Agendas y Admisiones'
  },
  {
    id: 'u3',
    username: 'valeria',
    name: 'Dra. Valeria Gómez',
    role: 'Profesional',
    professionalId: 'p1',
    status: 'Activo',
    createdAt: getRelativeDateString(-110),
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
    desc: 'Licenciada en Psicología'
  },
  {
    id: 'u4',
    username: 'martin',
    name: 'Lic. Martín Espósito',
    role: 'Profesional',
    professionalId: 'p2',
    status: 'Activo',
    createdAt: getRelativeDateString(-100),
    badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
    desc: 'Licenciado en Psicopedagogía'
  },
  {
    id: 'u5',
    username: 'andrea',
    name: 'Lic. Andrea Herrera',
    role: 'Profesional',
    professionalId: 'p3',
    status: 'Activo',
    createdAt: getRelativeDateString(-80),
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    desc: 'Licenciada en Fonoaudiología'
  },
  {
    id: 'u6',
    username: 'sofia',
    name: 'Lic. Sofía Díaz',
    role: 'Profesional',
    professionalId: 'p4',
    status: 'Activo',
    createdAt: getRelativeDateString(-70),
    badgeColor: 'bg-orange-50 text-orange-700 border-orange-200',
    desc: 'Licenciada en Terapia Ocupacional'
  }
];


export const INITIAL_PATIENT_PROFESSIONALS: PatientProfessional[] = [
  // Juan Pérez (pat1)
  { id: 'pp1', patientId: 'pat1', professionalId: 'p1', specialty: 'Psicología', assignedAt: getRelativeDateString(-40), active: true },
  { id: 'pp2', patientId: 'pat1', professionalId: 'p2', specialty: 'Psicopedagogía', assignedAt: getRelativeDateString(-40), active: true },
  { id: 'pp3_hist', patientId: 'pat1', professionalId: 'p3', specialty: 'Fonoaudiología', assignedAt: getRelativeDateString(-90), active: false },

  // Mía Bianchi (pat2)
  { id: 'pp4', patientId: 'pat2', professionalId: 'p3', specialty: 'Fonoaudiología', assignedAt: getRelativeDateString(-30), active: true },
  { id: 'pp5', patientId: 'pat2', professionalId: 'p4', specialty: 'Terapia Ocupacional', assignedAt: getRelativeDateString(-30), active: true },

  // Mateo Rojas (pat3)
  { id: 'pp6', patientId: 'pat3', professionalId: 'p1', specialty: 'Psicología', assignedAt: getRelativeDateString(-20), active: true },
  { id: 'pp7', patientId: 'pat3', professionalId: 'p2', specialty: 'Psicopedagogía', assignedAt: getRelativeDateString(-20), active: true },
  { id: 'pp8', patientId: 'pat3', professionalId: 'p4', specialty: 'Terapia Ocupacional', assignedAt: getRelativeDateString(-15), active: true },

  // Camila Fernández (pat4)
  { id: 'pp9', patientId: 'pat4', professionalId: 'p3', specialty: 'Fonoaudiología', assignedAt: getRelativeDateString(-10), active: true },

  // Facundo Castro (pat5)
  { id: 'pp10', patientId: 'pat5', professionalId: 'p1', specialty: 'Psicología', assignedAt: getRelativeDateString(-5), active: true },

  // Valentina Paz (pat6)
  { id: 'pp11', patientId: 'pat6', professionalId: 'p2', specialty: 'Psicopedagogía', assignedAt: getRelativeDateString(-50), active: true }
];

export const INITIAL_PROFESSIONALS: Professional[] = [
  {
    id: 'p1',
    name: 'Dra. Valeria Gómez',
    license: 'MP 4392',
    specialty: 'Psicología',
    color: '#a855f7', // Purple
    status: 'Disponible',
    activePatientsCount: 12,
    weeklyHoursLimit: 20,
  },
  {
    id: 'p2',
    name: 'Lic. Martín Espósito',
    license: 'MP 8751',
    specialty: 'Psicopedagogía',
    color: '#3b82f6', // Blue
    status: 'Disponible',
    activePatientsCount: 8,
    weeklyHoursLimit: 16,
  },
  {
    id: 'p3',
    name: 'Lic. Andrea Herrera',
    license: 'MP 2940',
    specialty: 'Fonoaudiología',
    color: '#22c55e', // Green
    status: 'Parcialmente disponible',
    activePatientsCount: 6,
    weeklyHoursLimit: 12,
  },
  {
    id: 'p4',
    name: 'Lic. Sofía Díaz',
    license: 'MP 6821',
    specialty: 'Terapia Ocupacional',
    color: '#f97316', // Orange
    status: 'No disponible',
    activePatientsCount: 5,
    weeklyHoursLimit: 10,
  }
];

export const INITIAL_PATIENTS: Patient[] = [
  {
    id: 'pat1',
    name: 'Juan Pérez',
    documentId: '42.128.940',
    birthDate: '2018-05-12', // ~8 years old
    status: 'Activo',
    referralSource: 'BPS',
    assignedProfessionals: ['p1', 'p2'],
    activeSpecialties: ['Psicología', 'Psicopedagogía'],
    phone: '+54 11 5392-0192',
    email: 'contacto.perez@gmail.com',
    guardianName: 'Clara López (Madre)'
  },
  {
    id: 'pat2',
    name: 'Mía Bianchi',
    documentId: '45.492.302',
    birthDate: '2020-10-23', // ~5 years old
    status: 'Activo',
    referralSource: 'Camec',
    assignedProfessionals: ['p3', 'p4'],
    activeSpecialties: ['Fonoaudiología', 'Terapia Ocupacional'],
    phone: '+54 11 6821-4920',
    email: 'bianchi.marcos@outlook.com',
    guardianName: 'Marcos Bianchi (Padre)'
  },
  {
    id: 'pat3',
    name: 'Mateo Rojas',
    documentId: '43.109.431',
    birthDate: '2017-02-18', // ~9 years old
    status: 'Activo',
    referralSource: 'Particular',
    assignedProfessionals: ['p1', 'p2', 'p4'],
    activeSpecialties: ['Psicología', 'Psicopedagogía', 'Terapia Ocupacional'],
    phone: '+54 11 2941-8402',
    email: 'rojas.paula@gmail.com',
    guardianName: 'Paula Rojas (Madre)'
  },
  {
    id: 'pat4',
    name: 'Camila Fernández',
    documentId: '48.029.312',
    birthDate: '2022-08-04', // ~3 years old
    status: 'Pendiente',
    referralSource: 'Evangélico',
    assignedProfessionals: ['p3'],
    activeSpecialties: ['Fonoaudiología'],
    phone: '+54 11 8401-2940',
    email: 'fernandez.lucas@gmail.com',
    guardianName: 'Lucas Fernández (Padre)'
  },
  {
    id: 'pat5',
    name: 'Facundo Castro',
    documentId: '44.921.849',
    birthDate: '2016-11-30', // ~9 years old
    status: 'Lista de espera',
    referralSource: 'BPS',
    assignedProfessionals: ['p1'],
    activeSpecialties: ['Psicología'],
    phone: '+54 11 2901-5731',
    email: 'castro.f@hotmail.com',
    guardianName: 'Mariana Castro (Madre)'
  },
  {
    id: 'pat6',
    name: 'Valentina Paz',
    documentId: '41.229.043',
    birthDate: '2015-06-03', // ~11 years old
    status: 'Inactivo',
    referralSource: 'Particular',
    assignedProfessionals: ['p2'],
    activeSpecialties: ['Psicopedagogía'],
    phone: '+54 11 3901-4491',
    email: 'marina.paz@gmail.com',
    guardianName: 'Marina Paz (Madre)'
  }
];

// Helper to align relative dates to Monday, Tuesday, Wednesday, etc of the current active week
const getDayOfThisWeek = (targetDay: number) => {
  // targetDay: 1 = Mon, 2 = Tue, 3 = Wed, 4 = Thu, 5 = Fri, 6 = Sat, 0 = Sun
  const today = new Date();
  const currentDay = today.getDay(); // 0 is Sun, 1 is Mon...
  const distance = targetDay - currentDay;
  const targetDate = new Date();
  targetDate.setDate(today.getDate() + distance);
  return targetDate.toISOString().split('T')[0];
};

export const getInitialAppointments = (): Appointment[] => [
  {
    id: 'app1',
    patientId: 'pat1',
    professionalId: 'p1',
    specialty: 'Psicología',
    date: getDayOfThisWeek(1), // Mon
    time: '09:00',
    durationMinutes: 45,
    status: 'Finalizado'
  },
  {
    id: 'app2',
    patientId: 'pat1',
    professionalId: 'p2',
    specialty: 'Psicopedagogía',
    date: getDayOfThisWeek(1), // Mon
    time: '11:00',
    durationMinutes: 45,
    status: 'Finalizado'
  },
  {
    id: 'app3',
    patientId: 'pat2',
    professionalId: 'p3',
    specialty: 'Fonoaudiología',
    date: getDayOfThisWeek(2), // Tue
    time: '10:00',
    durationMinutes: 45,
    status: 'Confirmado'
  },
  {
    id: 'app4',
    patientId: 'pat3',
    professionalId: 'p1',
    specialty: 'Psicología',
    date: getDayOfThisWeek(3), // Wed
    time: '15:00',
    durationMinutes: 45,
    status: 'En curso' // Set as "En curso" or "Programado"
  },
  {
    id: 'app5',
    patientId: 'pat2',
    professionalId: 'p4',
    specialty: 'Terapia Ocupacional',
    date: getDayOfThisWeek(4), // Thu
    time: '16:00',
    durationMinutes: 45,
    status: 'Programado'
  },
  {
    id: 'app6',
    patientId: 'pat3',
    professionalId: 'p2',
    specialty: 'Psicopedagogía',
    date: getDayOfThisWeek(5), // Fri
    time: '14:00',
    durationMinutes: 45,
    status: 'Programado'
  }
];

export const INITIAL_CLINICAL_RECORDS: ClinicalRecord[] = [
  {
    id: 'rec1',
    patientId: 'pat1',
    sessionNumber: 1,
    date: getRelativeDateString(-12),
    time: '09:00',
    professionalId: 'p1',
    specialty: 'Psicología',
    recordType: 'Evaluación',
    text: 'Sesión de admisión psicoterapéutica. Se presenta Juan acompañado por su madre. Durante la entrevista inicial, se observa un niño comunicativo, con ligeras dificultades en la tolerancia a la frustración. Se plantea trabajar pautas conductuales y regularización emocional.',
    attendanceStatus: 'Asiste',
    interdisciplinaryComments: [
      {
        id: 'comm1',
        professionalId: 'p2',
        professionalName: 'Lic. Martín Espósito',
        specialty: 'Psicopedagogía',
        date: getRelativeDateString(-11) + ' 15:30',
        text: 'Coincido con la observación sobre tolerancia a la frustración. En mis pruebas de atención sostenida, Juan tiende a abandonar los rompecabezas complejos rápidamente si no lo guío verbalmente.'
      }
    ]
  },
  {
    id: 'rec2',
    patientId: 'pat1',
    sessionNumber: 2,
    date: getRelativeDateString(-5),
    time: '09:00',
    professionalId: 'p1',
    specialty: 'Psicología',
    recordType: 'Sesión individual',
    text: 'Se trabajó mediante juego simbólico (técnica de caja de arena). Juan proyecta dinámicas de competencia en el entorno familiar. Responde positivamente al establecimiento de límites firmes pero lúdicos.',
    attendanceStatus: 'Asiste',
    interdisciplinaryComments: []
  },
  {
    id: 'rec3',
    patientId: 'pat1',
    sessionNumber: 1,
    date: getRelativeDateString(-10),
    time: '11:00',
    professionalId: 'p2',
    specialty: 'Psicopedagogía',
    recordType: 'Evaluación',
    text: 'Entrevista de admisión psicopedagógica. Aplicación de pruebas visomotoras completas. Se observa buena organización espacial primaria, pero con picos de hiperactividad motriz que comprometen el trazo gráfico final.',
    attendanceStatus: 'Asiste',
    interdisciplinaryComments: []
  },
  {
    id: 'rec4',
    patientId: 'pat1',
    sessionNumber: 2,
    date: getRelativeDateString(-3),
    time: '11:00',
    professionalId: 'p2',
    specialty: 'Psicopedagogía',
    recordType: 'Seguimiento',
    text: 'Se ejercitaron mecanismos automáticos de lectoescritura mediante dinámicas digitales e impresas. Logra mantener el foco atencional por bloques continuos de 15 minutos. Requiere descansos sensoriales cortos entre tareas.',
    attendanceStatus: 'Asiste',
    interdisciplinaryComments: [
      {
        id: 'comm2',
        professionalId: 'p1',
        professionalName: 'Dra. Valeria Gómez',
        specialty: 'Psicología',
        date: getRelativeDateString(-2) + ' 10:15',
        text: 'Excelente hallazgo sobre el ritmo de 15 minutos. Voy a replicar esta técnica temporal en la próxima sesión con el tablero lúdico familiar.'
      }
    ]
  },
  {
    id: 'rec5',
    patientId: 'pat2',
    sessionNumber: 1,
    date: getRelativeDateString(-8),
    time: '10:00',
    professionalId: 'p3',
    specialty: 'Fonoaudiología',
    recordType: 'Evaluación',
    text: 'Evaluación clínico-auditiva y del habla en Mía. Se detecta dislalia selectiva del fonema /r/. Buen nivel de comprensión receptiva general. Se pauta esquema de ejercicios miofuncionales y de soplo.',
    attendanceStatus: 'Asiste',
    interdisciplinaryComments: []
  },
  {
    id: 'rec6',
    patientId: 'pat2',
    sessionNumber: 1,
    date: getRelativeDateString(-6),
    time: '16:00',
    professionalId: 'p4',
    specialty: 'Terapia Ocupacional',
    recordType: 'Evaluación',
    text: 'Valoración inicial del perfil sensorial. Mía presenta signos de hipersensibilidad táctil (evita texturas rugosas y arcilla lúdica). Se estructurarán intervenciones de desensibilización sistemática.',
    interdisciplinaryComments: [
      {
        id: 'comm3',
        professionalId: 'p3',
        professionalName: 'Lic. Andrea Herrera',
        specialty: 'Fonoaudiología',
        date: getRelativeDateString(-5) + ' 11:00',
        text: 'He notado que prefiere no manipular los sorbetes de cartón duros. Probaré con silicona blanda en nuestras prácticas fonoaudiológicas.'
      }
    ]
  }
];

export const INITIAL_DOCUMENTS: PatientDocument[] = [
  {
    id: 'doc1',
    patientId: 'pat1',
    title: 'Informe Neurocognitivo Inicial',
    type: 'Evaluaciones',
    uploadedAt: getRelativeDateString(-12),
    uploadedBy: 'Lic. Martín Espósito',
    specialty: 'Psicopedagogía',
    fileType: 'pdf',
    fileSize: '1.4 MB',
    versions: [
      {
        version: 1,
        date: getRelativeDateString(-12),
        authorName: 'Lic. Martín Espósito',
        fileSize: '1.4 MB',
        notes: 'Informe inicial descriptivo para derivación escolar.'
      }
    ]
  },
  {
    id: 'doc2',
    patientId: 'pat1',
    title: 'Consentimiento Informado Psicopatología',
    type: 'Consentimientos informados',
    uploadedAt: getRelativeDateString(-15),
    uploadedBy: 'Dra. Valeria Gómez',
    specialty: 'Psicología',
    fileType: 'pdf',
    fileSize: '412 KB',
    versions: [
      {
        version: 2,
        date: getRelativeDateString(-14),
        authorName: 'Dra. Valeria Gómez',
        fileSize: '412 KB',
        notes: 'Firmado correctamente con firma física digitalizada.'
      },
      {
        version: 1,
        date: getRelativeDateString(-15),
        authorName: 'Dra. Valeria Gómez',
        fileSize: '408 KB',
        notes: 'Borrador inicial enviado para lectura.'
      }
    ]
  },
  {
    id: 'doc3',
    patientId: 'pat2',
    title: 'Derivación Pediátrica Sanatorio Central',
    type: 'Derivaciones',
    uploadedAt: getRelativeDateString(-10),
    uploadedBy: 'Lic. Andrea Herrera',
    specialty: 'Fonoaudiología',
    fileType: 'png',
    fileSize: '2.1 MB',
    versions: [
      {
        version: 1,
        date: getRelativeDateString(-10),
        authorName: 'Lic. Andrea Herrera',
        fileSize: '2.1 MB',
        notes: 'Derivación pediatra con indicación de fonoaudiología.'
      }
    ]
  }
];

export const INITIAL_AUDIT_LOGS = (): AuditLog[] => [
  {
    id: 'log1',
    user: 'Administrador Principal',
    role: 'Administrador',
    action: 'Ingreso al sistema - Acceso a panel de control interdisciplinario.',
    timestamp: new Date(Date.now() - 3 * 3600 * 1000).toISOString()
  },
  {
    id: 'log2',
    user: 'Dra. Valeria Gómez',
    role: 'Profesional',
    action: 'Registró sesión de Psicología para Juan Pérez (Sesión N° 2).',
    timestamp: new Date(Date.now() - 2.5 * 3600 * 1000).toISOString()
  },
  {
    id: 'log3',
    user: 'Lic. Martín Espósito',
    role: 'Profesional',
    action: 'Subió documento "Informe Neurocognitivo Inicial" para Juan Pérez.',
    timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString()
  },
  {
    id: 'log4',
    user: 'Lic. Andrea Herrera',
    role: 'Profesional',
    action: 'Añadió comentario interdisciplinar en la sesión de Psicología.',
    timestamp: new Date(Date.now() - 1 * 3600 * 1000).toISOString()
  }
];
