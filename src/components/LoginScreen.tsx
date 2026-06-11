import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { 
  Building2, KeyRound, UserCheck, Shield, BookOpen, Clock, Eye, EyeOff, AlertCircle, HeartHandshake, ShieldAlert, MapPin
} from 'lucide-react';
import { motion } from 'motion/react';
import { CentroCrecerLogo } from './CentroCrecerLogo';
import { supabase } from '../lib/supabase';

export const LoginScreen: React.FC = () => {
  const { loginUser, userProfiles } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const getPasswordForUser = (uname: string) => {
    switch (uname) {
      case 'admin': return 'admin123';
      case 'recepcion': return 'recepcion123';
      case 'valeria': return 'gomez123';
      case 'martin': return 'esposito123';
      case 'andrea': return 'herrera123';
      case 'sofia': return 'diaz123';
      default: return 'password123';
    }
  };

  const usersList = userProfiles.map(p => ({
    username: p.username,
    password: getPasswordForUser(p.username),
    name: p.name,
    role: p.role,
    professionalId: p.professionalId,
    desc: p.desc || '',
    badgeColor: p.badgeColor || 'bg-slate-50 text-slate-700 border-slate-200'
  }));

 const handleFormSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setErrorMsg(null);

const lowercaseUser = username.trim().toLowerCase();

const { data: matched, error } = await supabase
  .from('user_profiles')
  .select('*')
  .ilike('username', lowercaseUser)
  .single();

  console.log('LOGIN USER:', matched);
  console.log('PASSWORD INGRESADA:', password);

  if (error || !matched) {
  setErrorMsg('El usuario ingresado no existe.');
  return;
}

if (password !== matched.temporary_password) {
  setErrorMsg('La contraseña ingresada es incorrecta.');
  return;
}

  localStorage.setItem(
    'loggedUserProfile',
    JSON.stringify(matched)
  );
  loginUser(
    matched.username,
    matched.role,
    matched.full_name || matched.username,
    matched.professional_id
  );
};

  const selectPreset = (preset: typeof usersList[number]) => {
    setUsername(preset.username);
    setPassword(preset.password);
    setErrorMsg(null);
    loginUser(preset.username, preset.role, preset.name, preset.professionalId);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 md:p-8 font-sans" id="login-container">
      <div className="w-full max-w-5xl bg-white rounded-3xl border border-slate-200 shadow-2xl flex flex-col lg:flex-row overflow-hidden min-h-[640px]" id="login-card">
        
        {/* Left Side: Elegant Branding Visual */}
        <div className="lg:w-5/12 bg-blue-600 p-8 md:p-12 text-white flex flex-col justify-between relative overflow-hidden" id="login-branding-pannel">
          {/* Abstract circles */}
          <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 bg-white/5 rounded-full blur-2xl"></div>
          <div className="absolute bottom-0 left-0 -mb-20 -mb-20 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl"></div>

          <div className="flex items-center gap-3.5 relative z-10" id="login-logo-header">
            <div className="bg-white p-1 rounded-2xl border border-white/20 shrink-0 shadow-lg">
              <CentroCrecerLogo size="sm" variant="icon" />
            </div>
            <div>
              <span className="text-xl font-display font-black tracking-tight text-white block">CENTRO CRECER</span>
              <span className="text-[9px] text-blue-100 font-mono tracking-wider uppercase font-semibold leading-none">Centro Interdisciplinario Integral</span>
            </div>
          </div>

          <div className="space-y-4 my-8 relative z-10" id="login-brand-copy">
            <div className="bg-white/10 px-3.5 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border border-white/5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Portal de Registro Médico</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-display font-semibold leading-tight tracking-tight">
              Uniendo especialidades clínicas.
            </h2>
            <p className="text-blue-100/90 text-sm leading-relaxed">
              Gestione agendas profesionales, asiente fichas médicas por área y controle admisiones de pacientes en un entorno seguro y confidencial.
            </p>
            <div className="flex items-start gap-1.5 pt-2 text-xs text-blue-150">
              <MapPin className="w-4 h-4 text-emerald-350 shrink-0 mt-0.5" />
              <span className="font-sans">18 de Julio 292, Colonia del Sacramento, Uruguay</span>
            </div>
          </div>

          <div className="border-t border-white/15 pt-6 text-xs text-blue-100/70 space-y-1 relative z-10" id="login-branding-footer">
            <div className="flex items-center gap-1.5 font-semibold">
              <Clock className="w-3.5 h-3.5" />
              <span>Conexión Protegida y Auditada</span>
            </div>
            <p className="font-mono text-[10px]">v2.4.0 (Colonia · CI Standard)</p>
          </div>
        </div>

        {/* Right Side: Authenticator & Presets */}
        <div className="flex-1 p-8 md:p-12 flex flex-col justify-between bg-white" id="login-authenticator-pannel">
          
          <div className="space-y-6">
            <div className="space-y-1.5 text-center lg:text-left flex flex-col lg:flex-row items-center gap-3 lg:gap-0 lg:justify-between">
              <div>
                <h3 className="text-2xl font-display font-bold text-slate-950">Acceso Clínico</h3>
                <p className="text-slate-500 text-xs">Ingrese sus credenciales de acceso para entrar al sistema de gestión.</p>
              </div>
              <div className="bg-slate-100 p-1.5 rounded-full block border border-slate-200">
                <CentroCrecerLogo size="sm" variant="icon" />
              </div>
            </div>

            {errorMsg && (
              <motion.div 
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-rose-50 border border-rose-100 p-3.5 rounded-xl flex gap-2.5 items-start text-xs text-rose-800 leading-normal"
                id="login-error-alert"
              >
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">Error de autenticación</span>
                  <span>{errorMsg}</span>
                </div>
              </motion.div>
            )}

            {/* Direct Username Form */}
            <form onSubmit={handleFormSubmit} className="space-y-4" id="login-form-element">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 block">Nombre de Usuario</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Ej. admin o recepcion"
                    className="w-full pl-3.5 pr-10 py-2.5 text-xs bg-slate-50/50 border border-slate-205 rounded-xl text-slate-850 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white"
                  />
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <UserCheck className="w-4 h-4" />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 block">Contraseña</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Ingresar contraseña..."
                    className="w-full pl-3.5 pr-10 py-2.5 text-xs bg-slate-50/50 border border-slate-205 rounded-xl text-slate-850 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white animate-transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition focus:outline-none"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs py-3 rounded-xl shadow-xs transition hover:shadow cursor-pointer tracking-wide flex justify-center items-center gap-1.5 focus:outline-none"
              >
                <KeyRound className="w-4 h-4" />
                <span>Iniciar Sesión</span>
              </button>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
};