-- ============================================================================
-- SQL SCHEMA FOR SUPABASE - MULTI-TENANT ARCHITECTURE WITH MANY-TO-MANY RELATIONSHIPS
-- Application: Centro Crecer (Interdisciplinary Clinical & Session Management)
-- Author: AI Engineering Assistant
-- Date: 2026-06-06
-- ============================================================================
--
-- This script provisions a fully relational, multi-tenant database structure in
-- standard PostgreSQL / Supabase, incorporating high-performance indexing, 
-- cascade constraints, JSONB deep structures, and custom Row-Level 
-- Security (RLS) policies based on User-Roles and active Patient-assignments.
--
-- Compatibility model is fully preserved and extended with the TypeScript domain.
--
-- ============================================================================

-- 1. EXTENSIONS SETUP
-- Enable pgcrypto and uuid-ossp for secure random UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Clean up existing tables to ensure a fresh, repeatable migration
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS patient_documents CASCADE;
DROP TABLE IF EXISTS clinical_records CASCADE;
DROP TABLE IF EXISTS appointments CASCADE;
DROP TABLE IF EXISTS patient_professionals CASCADE;
DROP TABLE IF EXISTS patients CASCADE;
DROP TABLE IF EXISTS professionals CASCADE;
DROP TABLE IF EXISTS user_profiles CASCADE;
DROP TABLE IF EXISTS centers CASCADE;

-- ============================================================================
-- 2. CREATE MULTI-TENANT BASE ORG TABLE
-- ============================================================================
CREATE TABLE centers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    status VARCHAR(50) DEFAULT 'Activo' CHECK (status IN ('Activo', 'Suspendido', 'Inactivo')),
    address VARCHAR(255),
    phone VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE centers IS 'Holds the tenant identities (clinical centers/clinics). All data is isolated by center_id.';

-- ============================================================================
-- 3. PROFESSIONALS TABLE
-- ============================================================================
CREATE TABLE professionals (
    id VARCHAR(100) PRIMARY KEY, -- Supports custom IDs (e.g. 'p1', 'p2') or UUIDStrings
    center_id UUID NOT NULL REFERENCES centers(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    license VARCHAR(100) NOT NULL, -- Matrícula profesional
    specialty VARCHAR(100) NOT NULL CHECK (specialty IN ('Psicología', 'Psicopedagogía', 'Fonoaudiología', 'Terapia Ocupacional')),
    color VARCHAR(50) NOT NULL DEFAULT '#3b82f6', -- HEX identifier for agendas
    status VARCHAR(50) NOT NULL DEFAULT 'Disponible' CHECK (status IN ('Disponible', 'Parcialmente disponible', 'No disponible')),
    active_patients_count INT DEFAULT 0 CHECK (active_patients_count >= 0),
    weekly_hours_limit INT DEFAULT 20 CHECK (weekly_hours_limit > 0),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_license_per_center UNIQUE (center_id, license)
);

COMMENT ON TABLE professionals IS 'Maintains clinical staff directory grouped under distinct tenants.';

-- ============================================================================
-- 4. PROFILES AND AUTH RELATIONS
-- ============================================================================
-- Maps Supabase Auth (auth.users) to Centro Crecer roles, centers, and professionals
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY, -- Maps directly to auth.users.id
    center_id UUID NOT NULL REFERENCES centers(id) ON DELETE CASCADE,
    username VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('Administrador', 'Profesional', 'Administrativo')),
    professional_id VARCHAR(100) REFERENCES professionals(id) ON DELETE SET NULL, -- Bridges auth user with professional profile (if provider)
    status VARCHAR(50) DEFAULT 'Activo' CHECK (status IN ('Activo', 'Inactivo')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_user_per_center UNIQUE (center_id, username)
);

COMMENT ON TABLE user_profiles IS 'Bridges Supabase native users to their multi-tenant context (center_id), role, and professional profile.';

-- ============================================================================
-- 5. PATIENTS TABLE (NO MORE assigned_professionals TEXT ARRAY - FULLY NORMALIZED)
-- ============================================================================
CREATE TABLE patients (
    id VARCHAR(100) PRIMARY KEY, -- Supports custom IDs ('pat1', 'pat2') or UUIDStrings
    center_id UUID NOT NULL REFERENCES centers(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    document_id VARCHAR(100) NOT NULL, -- DNI / Cédula de Identidad
    birth_date DATE NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Activo' CHECK (status IN ('Activo', 'Pendiente', 'Lista de espera', 'Inactivo')),
    referral_source VARCHAR(50) DEFAULT 'Particular' CHECK (referral_source IN ('BPS', 'Camec', 'Evangélico', 'Particular')),
    active_specialties TEXT[] DEFAULT '{}'::TEXT[],       -- Array of Specialty names
    phone VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    guardian_name VARCHAR(255), -- Required if patient is a minor
    created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE patients IS 'Patient master log. Relational assignments are tracked in patient_professionals.';

-- ============================================================================
-- 6. MANY-TO-MANY RELATIONSHIP TABLE: PATIENT PROFESSIONALS
-- ============================================================================
CREATE TABLE patient_professionals (
    id VARCHAR(100) PRIMARY KEY, -- Supports custom IDs (e.g. 'pp1', 'pp2') or UUIDStrings
    center_id UUID NOT NULL REFERENCES centers(id) ON DELETE CASCADE,
    patient_id VARCHAR(100) NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    professional_id VARCHAR(100) NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
    specialty VARCHAR(100) NOT NULL CHECK (specialty IN ('Psicología', 'Psicopedagogía', 'Fonoaudiología', 'Terapia Ocupacional')),
    assigned_at TIMESTAMPTZ DEFAULT NOW(),
    active BOOLEAN DEFAULT TRUE NOT NULL,
    CONSTRAINT unique_patient_pro_assignment UNIQUE (center_id, patient_id, professional_id)
);

COMMENT ON TABLE patient_professionals IS 'Normalized join-table managing many-to-many patient/professional relations. Inactive assignments are preserved with active = false to ensure historic audits.';

-- ============================================================================
-- 7. APPOINTMENTS (AGENDAS) TABLE
-- ============================================================================
CREATE TABLE appointments (
    id VARCHAR(100) PRIMARY KEY, -- Supports custom IDs ('app1', 'app2') or UUIDStrings
    center_id UUID NOT NULL REFERENCES centers(id) ON DELETE CASCADE,
    patient_id VARCHAR(100) NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    professional_id VARCHAR(100) NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
    specialty VARCHAR(100) NOT NULL CHECK (specialty IN ('Psicología', 'Psicopedagogía', 'Fonoaudiología', 'Terapia Ocupacional')),
    date DATE NOT NULL,
    time TIME NOT NULL, -- Format HH:MM:ss
    duration_minutes INT NOT NULL DEFAULT 45 CHECK (duration_minutes > 0),
    status VARCHAR(50) NOT NULL DEFAULT 'Programado' CHECK (status IN ('Programado', 'Confirmado', 'En curso', 'Finalizado', 'Ausente', 'Cancelado')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE appointments IS 'Sessions matrix, tracking patient-therapist assignments, timeslot reservations, and active attendance status.';

-- ============================================================================
-- 8. CLINICAL RECORDS (HISTORIAS CLÍNICAS) TABLE
-- ============================================================================
CREATE TABLE clinical_records (
    id VARCHAR(100) PRIMARY KEY, -- Supports custom IDs ('rec1', 'rec2') or UUIDStrings
    center_id UUID NOT NULL REFERENCES centers(id) ON DELETE CASCADE,
    patient_id VARCHAR(100) NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    session_number INT NOT NULL CHECK (session_number >= 0),
    date DATE NOT NULL,
    time TIME NOT NULL,
    professional_id VARCHAR(100) NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
    specialty VARCHAR(100) NOT NULL,
    record_type VARCHAR(100) NOT NULL CHECK (record_type IN ('Sesión individual', 'Nota interdisciplinaria', 'Evaluación', 'Seguimiento')),
    text TEXT NOT NULL,
    attendance_status VARCHAR(50) CHECK (attendance_status IN ('Asiste', 'Reprogramado', 'Inasistencia')),
    interdisciplinary_comments JSONB DEFAULT '[]'::JSONB, -- Embedded comment blocks
    created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE clinical_records IS 'Official medical records log containing structured session entries and interdisciplinary comments.';

-- ============================================================================
-- 9. PATIENT DOCUMENTS TABLE
-- ============================================================================
CREATE TABLE patient_documents (
    id VARCHAR(100) PRIMARY KEY, -- Supports custom IDs ('doc1', 'doc2') or UUIDStrings
    center_id UUID NOT NULL REFERENCES centers(id) ON DELETE CASCADE,
    patient_id VARCHAR(100) NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL CHECK (type IN ('Informes clínicos', 'Consentimientos informados', 'Derivaciones', 'Evaluaciones', 'Historias clínicas', 'Informes escolares', 'Informes judiciales')),
    uploaded_at DATE NOT NULL,
    uploaded_by VARCHAR(255) NOT NULL, -- Professional name
    specialty VARCHAR(100) NOT NULL,
    file_type VARCHAR(50) NOT NULL, -- PDF, DOCX, PNG, etc.
    file_size VARCHAR(50) NOT NULL, -- Formatted string like "1.4 MB"
    versions JSONB DEFAULT '[]'::JSONB, -- Array of DocumentVersion
    created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE patient_documents IS 'Categorized system documents repository with detailed revision version mappings.';

-- ============================================================================
-- 10. AUDIT LOGS TABLE
-- ============================================================================
CREATE TABLE audit_logs (
    id VARCHAR(100) PRIMARY KEY, -- Supports custom IDs ('log1', 'log2') or UUIDStrings
    center_id UUID NOT NULL REFERENCES centers(id) ON DELETE CASCADE,
    user_username VARCHAR(255) NOT NULL, -- Maps to clinical user identity
    role VARCHAR(50) NOT NULL CHECK (role IN ('Administrador', 'Profesional', 'Administrativo')),
    action TEXT NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE audit_logs IS 'Immutable compliance ledger auditing operator activities inside each clinical scope.';


-- ============================================================================
-- 11. HIGH-PERFORMANCE INDEXING STRATEGY
-- ============================================================================
-- Building indices over tenancy and primary lookups to guarantee extreme throughput

-- Tenant isolation indexes
CREATE INDEX idx_user_profiles_center ON user_profiles(center_id);
CREATE INDEX idx_professionals_center ON professionals(center_id);
CREATE INDEX idx_patients_center ON patients(center_id);
CREATE INDEX idx_patient_professionals_center ON patient_professionals(center_id);
CREATE INDEX idx_appointments_center ON appointments(center_id);
CREATE INDEX idx_clinical_records_center ON clinical_records(center_id);
CREATE INDEX idx_patient_documents_center ON patient_documents(center_id);
CREATE INDEX idx_audit_logs_center ON audit_logs(center_id);

-- Operational relational search indexes
CREATE INDEX idx_patient_professionals_lookup ON patient_professionals(patient_id, professional_id);
CREATE INDEX idx_patient_professionals_pro ON patient_professionals(professional_id, active);
CREATE INDEX idx_appointments_date_time ON appointments(date, time);
CREATE INDEX idx_appointments_patient ON appointments(patient_id);
CREATE INDEX idx_appointments_professional ON appointments(professional_id);
CREATE INDEX idx_clinical_records_patient ON clinical_records(patient_id);
CREATE INDEX idx_patient_documents_patient ON patient_documents(patient_id);
CREATE INDEX idx_patients_document ON patients(document_id);


-- ============================================================================
-- 12. SEED DATA MIGRATION WITH ADVANCED RELATION DESIGN
-- ============================================================================

-- Create Two Demonstration Centers
INSERT INTO centers (id, name, slug, address, phone) VALUES 
('11111111-1111-1111-1111-111111111111', 'Centro Crecer - Sede Central', 'crecer-central', 'Calle Principal 123', '+54 11 4444-0001'),
('22222222-2222-2222-2222-222222222222', 'Centro Crecer - Sede Norte', 'crecer-norte', 'Av. del Libertador 4567', '+54 11 4444-0002');

-- Seed Professionals (Demo: All original initialData.ts staff are assigned to Crecer Sede Central)
INSERT INTO professionals (id, center_id, name, license, specialty, color, status, active_patients_count, weekly_hours_limit) VALUES
('p1', '11111111-1111-1111-1111-111111111111', 'Dra. Valeria Gómez', 'MP 4392', 'Psicología', '#a855f7', 'Disponible', 12, 20),
('p2', '11111111-1111-1111-1111-111111111111', 'Lic. Martín Espósito', 'MP 8751', 'Psicopedagogía', '#3b82f6', 'Disponible', 8, 16),
('p3', '11111111-1111-1111-1111-111111111111', 'Lic. Andrea Herrera', 'MP 2940', 'Fonoaudiología', '#22c55e', 'Parcialmente disponible', 6, 12),
('p4', '11111111-1111-1111-1111-111111111111', 'Lic. Sofía Díaz', 'MP 6821', 'Terapia Ocupacional', '#f97316', 'No disponible', 5, 10);

-- Seed Sede Norte Professionals (Adding tenant variation)
INSERT INTO professionals (id, center_id, name, license, specialty, color, status, active_patients_count, weekly_hours_limit) VALUES
('p5_norte', '22222222-2222-2222-2222-222222222222', 'Dra. Liliana Ruiz', 'MP 5543', 'Psicología', '#a855f7', 'Disponible', 3, 20);

-- Seed Patients
INSERT INTO patients (id, center_id, name, document_id, birth_date, status, referral_source, active_specialties, phone, email, guardian_name) VALUES
('pat1', '11111111-1111-1111-1111-111111111111', 'Juan Pérez', '42.128.940', '2018-05-12', 'Activo', 'BPS', ARRAY['Psicología', 'Psicopedagogía'], '+54 11 5392-0192', 'contacto.perez@gmail.com', 'Clara López (Madre)'),
('pat2', '11111111-1111-1111-1111-111111111111', 'Mía Bianchi', '45.492.302', '2020-10-23', 'Activo', 'Camec', ARRAY['Fonoaudiología', 'Terapia Ocupacional'], '+54 11 6821-4920', 'bianchi.marcos@outlook.com', 'Marcos Bianchi (Padre)'),
('pat3', '11111111-1111-1111-1111-111111111111', 'Mateo Rojas', '43.109.431', '2017-02-18', 'Activo', 'Particular', ARRAY['Psicología', 'Psicopedagogía', 'Terapia Ocupacional'], '+54 11 2941-8402', 'rojas.paula@gmail.com', 'Paula Rojas (Madre)'),
('pat4', '11111111-1111-1111-1111-111111111111', 'Camila Fernández', '48.029.312', '2022-08-04', 'Pendiente', 'Evangélico', ARRAY['Fonoaudiología'], '+54 11 8401-2940', 'fernandez.lucas@gmail.com', 'Lucas Fernández (Padre)'),
('pat5', '11111111-1111-1111-1111-111111111111', 'Facundo Castro', '44.921.849', '2016-11-30', 'Lista de espera', 'BPS', ARRAY['Psicología'], '+54 11 2901-5731', 'castro.f@hotmail.com', 'Mariana Castro (Madre)'),
('pat6', '11111111-1111-1111-1111-111111111111', 'Valentina Paz', '41.229.043', '2015-06-03', 'Inactivo', 'Particular', ARRAY['Psicopedagogía'], '+54 11 3901-4491', 'marina.paz@gmail.com', 'Marina Paz (Madre)');

-- Seed Sede Norte Patients (Tenant isolation demonstration)
INSERT INTO patients (id, center_id, name, document_id, birth_date, status, referral_source, active_specialties, phone, email, guardian_name) VALUES
('pat7_norte', '22222222-2222-2222-2222-222222222222', 'Lucas Morales', '49.112.540', '2019-01-15', 'Activo', 'Particular', ARRAY['Psicología'], '+54 11 9988-1212', 'morales.parent@gmail.com', 'Darío Morales (Padre)');

-- Many-to-many professional relations: patient_professionals
-- Demonstrates multiple professional assignments, even matching same specialties, and preserving historic inactive logs.
INSERT INTO patient_professionals (id, center_id, patient_id, professional_id, specialty, assigned_at, active) VALUES
-- Juan Pérez (pat1): Active in Psychology ('p1') and Psychopedagogy ('p2')
('pp1', '11111111-1111-1111-1111-111111111111', 'pat1', 'p1', 'Psicología', NOW() - INTERVAL '40 days', true),
('pp2', '11111111-1111-1111-1111-111111111111', 'pat1', 'p2', 'Psicopedagogía', NOW() - INTERVAL '40 days', true),
-- Demonstration of Historical Tracing: Juan Pérez had an inactive log with Lic. Andrea Herrera ('p3')
('pp3_hist', '11111111-1111-1111-1111-111111111111', 'pat1', 'p3', 'Fonoaudiología', NOW() - INTERVAL '90 days', false),

-- Mía Bianchi (pat2): Active in Speech Therapy ('p3') and Occupational Therapy ('p4')
('pp4', '11111111-1111-1111-1111-111111111111', 'pat2', 'p3', 'Fonoaudiología', NOW() - INTERVAL '30 days', true),
('pp5', '11111111-1111-1111-1111-111111111111', 'pat2', 'p4', 'Terapia Ocupacional', NOW() - INTERVAL '30 days', true),

-- Mateo Rojas (pat3): Active in Psychology ('p1'), Psychopedagogy ('p2'), and Occupational Therapy ('p4')
('pp6', '11111111-1111-1111-1111-111111111111', 'pat3', 'p1', 'Psicología', NOW() - INTERVAL '20 days', true),
('pp7', '11111111-1111-1111-1111-111111111111', 'pat3', 'p2', 'Psicopedagogía', NOW() - INTERVAL '20 days', true),
('pp8', '11111111-1111-1111-1111-111111111111', 'pat3', 'p4', 'Terapia Ocupacional', NOW() - INTERVAL '15 days', true),

-- Camila Fernández (pat4): Active in Speech Therapy ('p3')
('pp9', '11111111-1111-1111-1111-111111111111', 'pat4', 'p3', 'Fonoaudiología', NOW() - INTERVAL '10 days', true),

-- Facundo Castro (pat5): Active in Psychology ('p1')
('pp10', '11111111-1111-1111-1111-111111111111', 'pat5', 'p1', 'Psicología', NOW() - INTERVAL '5 days', true),

-- Valentina Paz (pat6): Active in Psychopedagogy ('p2')
('pp11', '11111111-1111-1111-1111-111111111111', 'pat6', 'p2', 'Psicopedagogía', NOW() - INTERVAL '50 days', true),

-- NORTH BRANCH Mappings (Tenant Isolated)
('pp12_norte', '22222222-2222-2222-2222-222222222222', 'pat7_norte', 'p5_norte', 'Psicología', NOW() - INTERVAL '20 days', true);


-- Seed Appointments
INSERT INTO appointments (id, center_id, patient_id, professional_id, specialty, date, time, duration_minutes, status) VALUES
('app1', '11111111-1111-1111-1111-111111111111', 'pat1', 'p1', 'Psicología', CURRENT_DATE - (EXTRACT(DOW FROM CURRENT_DATE)::INTEGER - 1), '09:00:00', 45, 'Finalizado'),
('app2', '11111111-1111-1111-1111-111111111111', 'pat1', 'p2', 'Psicopedagogía', CURRENT_DATE - (EXTRACT(DOW FROM CURRENT_DATE)::INTEGER - 1), '11:00:00', 45, 'Finalizado'),
('app3', '11111111-1111-1111-1111-111111111111', 'pat2', 'p3', 'Fonoaudiología', CURRENT_DATE - (EXTRACT(DOW FROM CURRENT_DATE)::INTEGER - 2), '10:00:00', 45, 'Confirmado'),
('app4', '11111111-1111-1111-1111-111111111111', 'pat3', 'p1', 'Psicología', CURRENT_DATE - (EXTRACT(DOW FROM CURRENT_DATE)::INTEGER - 3), '15:00:00', 45, 'En curso'),
('app5', '11111111-1111-1111-1111-111111111111', 'pat2', 'p4', 'Terapia Ocupacional', CURRENT_DATE - (EXTRACT(DOW FROM CURRENT_DATE)::INTEGER - 4), '16:00:00', 45, 'Programado'),
('app6', '11111111-1111-1111-1111-111111111111', 'pat3', 'p2', 'Psicopedagogía', CURRENT_DATE - (EXTRACT(DOW FROM CURRENT_DATE)::INTEGER - 5), '14:00:00', 45, 'Programado');

-- Seed Clinical Records
INSERT INTO clinical_records (id, center_id, patient_id, session_number, date, time, professional_id, specialty, record_type, text, attendance_status, interdisciplinary_comments) VALUES
('rec1', '11111111-1111-1111-1111-111111111111', 'pat1', 1, CURRENT_DATE - 12, '09:00:00', 'p1', 'Psicología', 'Evaluación', 
 'Sesión de admisión psicoterapéutica. Se presenta Juan acompañado por su madre. Durante la entrevista inicial, se observa un niño comunicativo, con ligeras dificultades en la tolerancia a la frustración. Se plantea trabajar pautas conductuales y regularización emocional.', 
 'Asiste', 
 '[{"id": "comm1", "professionalId": "p2", "professionalName": "Lic. Martín Espósito", "specialty": "Psicopedagogía", "date": "Hace 11 días", "text": "Coincido con la observación sobre tolerancia a la frustración. En mis pruebas de atención sostenida, Juan tiende a abandonar los rompecabezas complejos rápidamente si no lo guío verbalmente."}]'::JSONB),
('rec2', '11111111-1111-1111-1111-111111111111', 'pat1', 2, CURRENT_DATE - 5, '09:00:00', 'p1', 'Psicología', 'Sesión individual', 
 'Se trabajó mediante juego simbólico (técnica de caja de arena). Juan proyecta dinámicas de competencia en el entorno familiar. Responde positivamente al establecimiento de límites firmes pero lúdicos.', 
 'Asiste', 
 '[]'::JSONB),
('rec3', '11111111-1111-1111-1111-111111111111', 'pat1', 1, CURRENT_DATE - 10, '11:00:00', 'p2', 'Psicopedagogía', 'Evaluación', 
 'Entrevista de admisión psicopedagógica. Aplicación de pruebas visomotoras completas. Se observa buena organización espacial primaria, pero con picos de hiperactividad motriz que comprometen el trazo gráfico final.', 
 'Asiste', 
 '[]'::JSONB),
('rec4', '11111111-1111-1111-1111-111111111111', 'pat1', 2, CURRENT_DATE - 3, '11:00:00', 'p2', 'Psicopedagogía', 'Seguimiento', 
 'Se ejercitaron mecanismos automáticos de lectoescritura mediante dinámicas digitales e impresas. Logra mantener el foco atencional por bloques continuos de 15 minutos. Requiere descansos sensoriales cortos entre tareas.', 
 'Asiste', 
 '[{"id": "comm2", "professionalId": "p1", "professionalName": "Dra. Valeria Gómez", "specialty": "Psicología", "date": "Hace 2 días", "text": "Excelente hallazgo sobre el ritmo de 15 minutos. Voy a replicar esta técnica temporal en la próxima sesión con el tablero lúdico familiar."}]'::JSONB),
('rec5', '11111111-1111-1111-1111-111111111111', 'pat2', 1, CURRENT_DATE - 8, '10:00:00', 'p3', 'Fonoaudiología', 'Evaluación', 
 'Evaluación clínico-auditiva y del habla en Mía. Se detecta dislalia selectiva del fonema /r/. Buen nivel de comprensión receptiva general. Se pauta esquema de ejercicios miofuncionales y de soplo.', 
 'Asiste', 
 '[]'::JSONB),
('rec6', '11111111-1111-1111-1111-111111111111', 'pat2', 1, CURRENT_DATE - 6, '16:00:00', 'p4', 'Terapia Ocupacional', 'Evaluación', 
 'Valoración inicial del perfil sensorial. Mía presenta signos de hipersensibilidad táctil (evita texturas rugosas y arcilla lúdica). Se estructurarán intervenciones de desensibilización sistemática.', 
 NULL, 
 '[{"id": "comm3", "professionalId": "p3", "professionalName": "Lic. Andrea Herrera", "specialty": "Fonoaudiología", "date": "Hace 5 días", "text": "He notado que prefiere no manipular los sorbetes de cartón duros. Probaré con silicona blanda en nuestras prácticas fonoaudiológicas."}]'::JSONB);

-- Seed Patient Documents
INSERT INTO patient_documents (id, center_id, patient_id, title, type, uploaded_at, uploaded_by, specialty, file_type, file_size, versions) VALUES
('doc1', '11111111-1111-1111-1111-111111111111', 'pat1', 'Informe Neurocognitivo Inicial', 'Evaluaciones', CURRENT_DATE - 12, 'Lic. Martín Espósito', 'Psicopedagogía', 'pdf', '1.4 MB', 
 '[{"version": 1, "date": "Hace 12 días", "notes": "Informe inicial descriptivo para derivación escolar.", "fileSize": "1.4 MB", "authorName": "Lic. Martín Espósito"}]'::JSONB),
('doc2', '11111111-1111-1111-1111-111111111111', 'pat1', 'Consentimiento Informado Psicopatología', 'Consentimientos informados', CURRENT_DATE - 15, 'Dra. Valeria Gómez', 'Psicología', 'pdf', '412 KB', 
 '[{"version": 2, "date": "Hace 14 días", "notes": "Firmado correctamente con firma física digitalizada.", "fileSize": "412 KB", "authorName": "Dra. Valeria Gómez"}, {"version": 1, "date": "Hace 15 días", "notes": "Borrador inicial enviado para lectura.", "fileSize": "408 KB", "authorName": "Dra. Valeria Gómez"}]'::JSONB),
('doc3', '11111111-1111-1111-1111-111111111111', 'pat2', 'Derivación Pediátrica Sanatorio Central', 'Derivaciones', CURRENT_DATE - 10, 'Lic. Andrea Herrera', 'Fonoaudiología', 'png', '2.1 MB', 
 '[{"version": 1, "date": "Hace 10 días", "notes": "Derivación pediatra con indicación de fonoaudiología.", "fileSize": "2.1 MB", "authorName": "Lic. Andrea Herrera"}]'::JSONB);

-- Seed Audit logs
INSERT INTO audit_logs (id, center_id, user_username, role, action, timestamp) VALUES
('log1', '11111111-1111-1111-1111-111111111111', 'Administrador Principal', 'Administrador', 'Ingreso al sistema - Acceso a panel de control interdisciplinario.', NOW() - INTERVAL '3 hours'),
('log2', '11111111-1111-1111-1111-111111111111', 'Dra. Valeria Gómez', 'Profesional', 'Registró sesión de Psicología para Juan Pérez (Sesión N° 2).', NOW() - INTERVAL '2.5 hours'),
('log3', '11111111-1111-1111-1111-111111111111', 'Lic. Martín Espósito', 'Profesional', 'Subió documento "Informe Neurocognitivo Inicial" para Juan Pérez.', NOW() - INTERVAL '2 hours'),
('log4', '11111111-1111-1111-1111-111111111111', 'Lic. Andrea Herrera', 'Profesional', 'Añadió comentario interdisciplinar en la sesión de Psicología.', NOW() - INTERVAL '1 hours');


-- ============================================================================
-- 13. ROW LEVEL SECURITY (RLS) & TENANT/ASSIGNMENT ISOLATION POLICIES
-- ============================================================================
-- secure access dynamically inside Supabase based on roles and patient mappings

-- Enable Row-Level Security across all data silos
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE professionals ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_professionals ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Dynamic context retrievers
CREATE OR REPLACE FUNCTION get_user_tenant_id()
RETURNS UUID AS $$
    SELECT center_id FROM user_profiles WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE SQL SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_user_role()
RETURNS VARCHAR AS $$
    SELECT role FROM user_profiles WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE SQL SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_user_professional_id()
RETURNS VARCHAR AS $$
    SELECT professional_id FROM user_profiles WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE SQL SECURITY DEFINER;


-- A. POLICIES FOR 'user_profiles'
CREATE POLICY user_profiles_isolation_policy ON user_profiles
    FOR ALL
    TO authenticated
    USING (center_id = get_user_tenant_id())
    WITH CHECK (center_id = get_user_tenant_id());

-- B. POLICIES FOR 'professionals'
CREATE POLICY professionals_isolation_policy ON professionals
    FOR ALL
    TO authenticated
    USING (center_id = get_user_tenant_id())
    WITH CHECK (center_id = get_user_tenant_id());

-- C. POLICIES FOR 'patients'
-- Recepcionistas (Administrativos) and Admins can see and edit all center patients.
-- Professionals (Profesionales) can ONLY find patients they are actively assigned to.
CREATE POLICY patients_select_policy ON patients
    FOR SELECT
    TO authenticated
    USING (
        center_id = get_user_tenant_id()
        AND (
            get_user_role() IN ('Administrador', 'Administrativo')
            OR (
                get_user_role() = 'Profesional'
                AND EXISTS (
                    SELECT 1 FROM patient_professionals pp
                    WHERE pp.patient_id = patients.id
                    AND pp.professional_id = get_user_professional_id()
                    AND pp.active = true
                )
            )
        )
    );

CREATE POLICY patients_write_policy ON patients
    FOR ALL
    TO authenticated
    USING (
        center_id = get_user_tenant_id()
        AND get_user_role() IN ('Administrador', 'Administrativo')
    )
    WITH CHECK (
        center_id = get_user_tenant_id()
        AND get_user_role() IN ('Administrador', 'Administrativo')
    );

-- D. POLICIES FOR 'patient_professionals' (Assignments junction table)
-- Recepcionistas (Administrativos) and Admins can view & edit assignments.
-- Professionals can read all assignments to see who else is treating their patients (for interdisciplinary view).
CREATE POLICY patient_professionals_select ON patient_professionals
    FOR SELECT
    TO authenticated
    USING (center_id = get_user_tenant_id());

CREATE POLICY patient_professionals_write ON patient_professionals
    FOR ALL
    TO authenticated
    USING (
        center_id = get_user_tenant_id()
        AND get_user_role() IN ('Administrador', 'Administrativo')
    )
    WITH CHECK (
        center_id = get_user_tenant_id()
        AND get_user_role() IN ('Administrador', 'Administrativo')
    );

-- E. POLICIES FOR 'appointments'
-- Recepcionistas (Administrativos) and Admins have unrestricted access to control calendar items.
-- Professionals can see calendar items for their patients, and can write/edit their own agenda events.
CREATE POLICY appointments_select ON appointments
    FOR SELECT
    TO authenticated
    USING (
        center_id = get_user_tenant_id()
        AND (
            get_user_role() IN ('Administrador', 'Administrativo')
            OR (
                get_user_role() = 'Profesional'
                AND (
                    professional_id = get_user_professional_id()
                    OR EXISTS (
                        SELECT 1 FROM patient_professionals pp
                        WHERE pp.patient_id = appointments.patient_id
                        AND pp.professional_id = get_user_professional_id()
                        AND pp.active = true
                    )
                )
            )
        )
    );

CREATE POLICY appointments_write ON appointments
    FOR ALL
    TO authenticated
    USING (
        center_id = get_user_tenant_id()
        AND (
            get_user_role() IN ('Administrador', 'Administrativo')
            OR (
                get_user_role() = 'Profesional'
                AND professional_id = get_user_professional_id()
            )
        )
    )
    WITH CHECK (
        center_id = get_user_tenant_id()
        AND (
            get_user_role() IN ('Administrador', 'Administrativo')
            OR (
                get_user_role() = 'Profesional'
                AND professional_id = get_user_professional_id()
            )
        )
    );

-- F. POLICIES FOR 'clinical_records'
-- Admins have total medical access.
-- Recepcionistas (Administrativos) are BLOCKED (cannot select or write).
-- Professionals can read records of actively assigned patients, and write/edit their own records.
CREATE POLICY clinical_records_select ON clinical_records
    FOR SELECT
    TO authenticated
    USING (
        center_id = get_user_tenant_id()
        AND (
            get_user_role() = 'Administrador'
            OR (
                get_user_role() = 'Profesional'
                AND EXISTS (
                    SELECT 1 FROM patient_professionals pp
                    WHERE pp.patient_id = clinical_records.patient_id
                    AND pp.professional_id = get_user_professional_id()
                    AND pp.active = true
                )
            )
        )
    );

CREATE POLICY clinical_records_write ON clinical_records
    FOR ALL
    TO authenticated
    USING (
        center_id = get_user_tenant_id()
        AND (
            get_user_role() = 'Administrador'
            OR (
                get_user_role() = 'Profesional'
                AND professional_id = get_user_professional_id()
                AND EXISTS (
                    SELECT 1 FROM patient_professionals pp
                    WHERE pp.patient_id = clinical_records.patient_id
                    AND pp.professional_id = get_user_professional_id()
                    AND pp.active = true
                )
            )
        )
    )
    WITH CHECK (
        center_id = get_user_tenant_id()
        AND (
            get_user_role() = 'Administrador'
            OR (
                get_user_role() = 'Profesional'
                AND professional_id = get_user_professional_id()
                AND EXISTS (
                    SELECT 1 FROM patient_professionals pp
                    WHERE pp.patient_id = clinical_records.patient_id
                    AND pp.professional_id = get_user_professional_id()
                    AND pp.active = true
                )
            )
        )
    );

-- G. POLICIES FOR 'patient_documents'
-- Admins have total medical document access.
-- Recepcionistas (Administrativos) are BLOCKED (cannot select or write documents).
-- Professionals can read or manage/re-version files for their actively assigned patients.
CREATE POLICY patient_documents_select ON patient_documents
    FOR SELECT
    TO authenticated
    USING (
        center_id = get_user_tenant_id()
        AND (
            get_user_role() = 'Administrador'
            OR (
                get_user_role() = 'Profesional'
                AND EXISTS (
                    SELECT 1 FROM patient_professionals pp
                    WHERE pp.patient_id = patient_documents.patient_id
                    AND pp.professional_id = get_user_professional_id()
                    AND pp.active = true
                )
            )
        )
    );

CREATE POLICY patient_documents_write ON patient_documents
    FOR ALL
    TO authenticated
    USING (
        center_id = get_user_tenant_id()
        AND (
            get_user_role() = 'Administrador'
            OR (
                get_user_role() = 'Profesional'
                AND EXISTS (
                    SELECT 1 FROM patient_professionals pp
                    WHERE pp.patient_id = patient_documents.patient_id
                    AND pp.professional_id = get_user_professional_id()
                    AND pp.active = true
                )
            )
        )
    )
    WITH CHECK (
        center_id = get_user_tenant_id()
        AND (
            get_user_role() = 'Administrador'
            OR (
                get_user_role() = 'Profesional'
                AND EXISTS (
                    SELECT 1 FROM patient_professionals pp
                    WHERE pp.patient_id = patient_documents.patient_id
                    AND pp.professional_id = get_user_professional_id()
                    AND pp.active = true
                )
            )
        )
    );

-- H. POLICIES FOR 'audit_logs'
-- Permits insertion by authenticated users, restricts reads strictly to 'Administrador' role
CREATE POLICY audit_logs_insert_policy ON audit_logs
    FOR INSERT
    TO authenticated
    WITH CHECK (center_id = get_user_tenant_id());

CREATE POLICY audit_logs_select_policy ON audit_logs
    FOR SELECT
    TO authenticated
    USING (
        center_id = get_user_tenant_id() 
        AND EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE user_profiles.id = auth.uid() 
              AND user_profiles.role = 'Administrador'
        )
    );
