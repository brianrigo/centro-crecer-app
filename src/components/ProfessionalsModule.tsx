/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { Professional, Specialty, ProfessionalStatus } from '../types';
import { 
  Users, Mail, Award, Calendar, ToggleLeft, ShieldAlert, Sparkles, Plus, Edit, Activity, Check, HeartHandshake, Eye
} from 'lucide-react';

interface ProfessionalsModuleProps {
  onViewPersonalAgenda: (professionalId: string) => void;
}

export const ProfessionalsModule: React.FC<ProfessionalsModuleProps> = ({ onViewPersonalAgenda }) => {
  const { currentUser, professionals, saveProfessional } = useApp();
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [editingProfessional, setEditingProfessional] = useState<Professional | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [license, setLicense] = useState('');
  const [specialty, setSpecialty] = useState<Specialty>('Psicología');
  const [color, setColor] = useState('#a855f7');
  const [status, setStatus] = useState<ProfessionalStatus>('Disponible');
  const [weeklyHoursLimit, setWeeklyHoursLimit] = useState(15);

  const isAdmin = currentUser.role === 'Administrador';

  const handleOpenModal = (pro: Professional | null = null) => {
    if (pro) {
      setEditingProfessional(pro);
      setName(pro.name);
      setLicense(pro.license);
      setSpecialty(pro.specialty);
      setColor(pro.color);
      setStatus(pro.status);
      setWeeklyHoursLimit(pro.weeklyHoursLimit);
    } else {
      setEditingProfessional(null);
      setName('');
      setLicense('');
      setSpecialty('Psicología');
      setColor('#a855f7');
      setStatus('Disponible');
      setWeeklyHoursLimit(15);
    }
    setIsOpenModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const finalId = editingProfessional ? editingProfessional.id : `p-${Date.now()}`;
    const newPro: Professional = {
      id: finalId,
      name,
      license,
      specialty,
      color,
      status,
      activePatientsCount: editingProfessional ? editingProfessional.activePatientsCount : 0,
      weeklyHoursLimit: Number(weeklyHoursLimit)
    };

    saveProfessional(newPro);
    setIsOpenModal(false);
  };

  // Helper specialty colored representations
  const getSpecialtyLabelColor = (spec: Specialty) => {
    switch (spec) {
      case 'Psicología': return 'bg-purple-100 text-purple-800';
      case 'Psicopedagogía': return 'bg-blue-100 text-blue-800';
      case 'Fonoaudiología': return 'bg-green-100 text-green-800';
      case 'Terapia Ocupacional': return 'bg-orange-100 text-orange-850';
    }
  };

  // Pre-configured pastel or vibrant colors for specialists
  const THEME_COLORS = [
    { name: 'Púrpura (Psi)', hex: '#a855f7' },
    { name: 'Azul (Psp)', hex: '#3b82f6' },
    { name: 'Verde (Fon)', hex: '#22c55e' },
    { name: 'Naranja (To)', hex: '#f97316' },
    { name: 'Índigo', hex: '#6366f1' },
    { name: 'Rosa', hex: '#ec4899' }
  ];

  return (
    <div className="space-y-6" id="professionals-module-root">
      
      {/* Module Title with CTA */}
      <div className="flex justify-between items-center" id="professionals-bar">
        <div className="space-y-0.5">
          <p className="text-xs text-slate-400 font-sans">Visualice el registro consolidado de terapeutas y pautas de asignación.</p>
        </div>

        {isAdmin && (
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl cursor-pointer shadow-sm transition"
            id="add-professional-btn"
          >
            <Plus className="w-4 h-4" />
            Nuevo Profesional
          </button>
        )}
      </div>

      {/* Grid displays */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" id="professionals-grid">
        {professionals.map((prof) => (
          <div 
            key={prof.id} 
            className="bg-white rounded-2xl border border-slate-150 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
            id={`prof-card-${prof.id}`}
          >
            <div className="space-y-4">
              {/* Card Header: Color chip + status badge */}
              <div className="flex justify-between items-start">
                <span 
                  className="w-4 h-4 rounded-full border border-white shadow-sm shrink-0" 
                  style={{ backgroundColor: prof.color }}
                ></span>
                
                <span className={`text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-md border ${
                  prof.status === 'Disponible' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                  prof.status === 'Parcialmente disponible' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                  'bg-rose-50 text-rose-600 border-rose-100'
                }`}>
                  {prof.status}
                </span>
              </div>

              {/* Therapist info */}
              <div className="space-y-1">
                <h4 className="font-display font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{prof.name}</h4>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className={`text-[10px] font-bold uppercase rounded py-0.5 px-1.5 ${getSpecialtyLabelColor(prof.specialty)}`}>
                    {prof.specialty}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">({prof.license})</span>
                </div>
              </div>

              {/* Stats values */}
              <div className="grid grid-cols-2 gap-4 pt-3.5 border-t border-slate-50 text-slate-500 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-mono">Pacientes</span>
                  <strong className="text-slate-900 text-sm">{prof.activePatientsCount || 10}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-mono">Capacidad</span>
                  <strong className="text-slate-900 text-sm">{prof.weeklyHoursLimit} turnos/sem</strong>
                </div>
              </div>
            </div>

            {/* Quick Action links */}
            <div className="mt-6 pt-3.5 border-t border-slate-100 flex gap-2 justify-end">
              <button
                onClick={() => onViewPersonalAgenda(prof.id)}
                className="flex items-center gap-1 p-1.5 px-2.5 bg-slate-50 border border-slate-150 text-slate-600 hover:bg-slate-150 hover:text-slate-900 rounded-lg text-[10.5px] font-semibold cursor-pointer"
                title="Inspeccionar Agenda"
              >
                <Calendar className="w-3.5 h-3.5" /> Agenda
              </button>

              {isAdmin && (
                <button
                  onClick={() => handleOpenModal(prof)}
                  className="flex items-center gap-1 p-1.5 px-2.5 bg-slate-50 border border-slate-150 text-indigo-650 hover:bg-indigo-100 rounded-lg text-[10.5px] font-semibold cursor-pointer"
                >
                  <Edit className="w-3.5 h-3.5" /> Modificar
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* FORM MODAL: REGISTER / AMEND THERAPIST (Admin Only) */}
      {isOpenModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="professional-edit-modal">
          <div className="bg-white rounded-2xl w-full max-w-md border border-slate-100 shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center text-slate-900 bg-slate-50">
              <h3 className="font-display font-semibold">
                {editingProfessional ? `Modificar Datos: ${editingProfessional.name}` : 'Registrar Nuevo Profesional'}
              </h3>
              <button onClick={() => setIsOpenModal(false)} className="text-slate-400 hover:text-slate-700">✕</button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 text-xs">
              
              {/* Doctor Name */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Nombre Completo</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Dr. Facundo Gómez"
                  className="w-full p-2.5 bg-white border border-slate-250 rounded-xl focus:ring-1 focus:outline-none"
                />
              </div>

              {/* license */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Número de Matrícula (Nacional o Provincial)</label>
                <input
                  type="text"
                  required
                  value={license}
                  onChange={(e) => setLicense(e.target.value)}
                  placeholder="Ej. MN 28409"
                  className="w-full p-2.5 bg-white border border-slate-250 rounded-xl focus:ring-1"
                />
              </div>

              {/* Specialty & Color selection */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Especialidad Clínica</label>
                  <select
                    value={specialty}
                    onChange={(e) => {
                      const spec = e.target.value as Specialty;
                      setSpecialty(spec);
                      // Auto-select standard specialty color
                      if (spec === 'Psicología') setColor('#a855f7');
                      else if (spec === 'Psicopedagogía') setColor('#3b82f6');
                      else if (spec === 'Fonoaudiología') setColor('#22c55e');
                      else setColor('#f97316');
                    }}
                    className="w-full p-2.5 bg-white border border-slate-250 rounded-xl focus:ring-1"
                  >
                    <option value="Psicología">Psicología</option>
                    <option value="Psicopedagogía">Psicopedagogía</option>
                    <option value="Fonoaudiología">Fonoaudiología</option>
                    <option value="Terapia Ocupacional">Terapia Ocupacional</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Estado de Disponibilidad</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ProfessionalStatus)}
                    className="w-full p-2.5 bg-white border border-slate-250 rounded-xl"
                  >
                    <option value="Disponible">Disponible</option>
                    <option value="Parcialmente disponible">Parcialmente disponible</option>
                    <option value="No disponible">No disponible</option>
                  </select>
                </div>
              </div>

              {/* Color chooser */}
              <div className="space-y-2">
                <label className="font-semibold text-slate-700 block">Color de Identificación (Agenda general)</label>
                <div className="flex gap-2">
                  {THEME_COLORS.map((col) => (
                    <button
                      key={col.hex}
                      type="button"
                      onClick={() => setColor(col.hex)}
                      className="w-8 h-8 rounded-full border-2 transition-all flex items-center justify-center shrink-0 cursor-pointer"
                      style={{ 
                        backgroundColor: col.hex, 
                        borderColor: color === col.hex ? '#0f172a' : '#ffffff' 
                      }}
                      title={col.name}
                    >
                      {color === col.hex && <Check className="w-4.5 h-4.1 stroke-[3] text-white" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Weekly load cap */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Capacidad Máxima (Turnos por semana)</label>
                <input
                  type="number"
                  min="2"
                  max="40"
                  required
                  value={weeklyHoursLimit}
                  onChange={(e) => setWeeklyHoursLimit(Number(e.target.value))}
                  className="w-full p-2.5 bg-white border border-slate-250 rounded-xl focus:ring-1"
                />
                <span className="text-[10px] text-slate-400">Determina el límite operativo en la barra de progreso del dashboard.</span>
              </div>

              <div className="pt-4 border-t border-slate-100 flex gap-2.5 justify-end">
                <button
                  type="button"
                  onClick={() => setIsOpenModal(false)}
                  className="bg-slate-50 hover:bg-slate-100 border border-slate-200 py-2.5 px-4 rounded-xl font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-750 text-white font-semibold py-2.5 px-5 rounded-xl cursor-pointer"
                >
                  Guardar Profesional
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
