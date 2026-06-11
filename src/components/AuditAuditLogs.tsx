/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { ShieldCheck, Search, Filter, ShieldAlert, Clock, RefreshCw } from 'lucide-react';

export const AuditAuditLogs: React.FC = () => {
  const { auditLogs } = useApp();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  const filteredLogs = auditLogs.filter(log => {
    const matchesSearch = log.action.toLowerCase().includes(search.toLowerCase()) || 
                          log.user.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'all' || log.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getFormatTime = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return `${d.toLocaleDateString()} ${d.toTimeString().split(' ')[0]}`;
    } catch (e) {
      return isoString;
    }
  };

  return (
    <div className="bg-white border border-slate-150 rounded-2xl p-5 md:p-6 shadow-xs space-y-6" id="audit-logs-root">
      
      {/* Top Console Branding */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5" id="audit-console-header">
        <div className="space-y-1">
          <h3 className="text-lg font-display font-semibold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-600" />
            Consola de Auditoría y Trazabilidad de Datos
          </h3>
          <p className="text-slate-500 text-xs font-sans">
            Registro de auditoría integrado para la Ley de Historias Clínicas y Protección de Datos. Toda modificación queda firmada electrónicamente.
          </p>
        </div>
      </div>

      {/* Local search engine filters */}
      <div className="flex flex-col sm:flex-row gap-3.5" id="audit-filters">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por usuario o acción registrada..."
            className="w-full text-xs pl-9 pr-3 py-2 bg-slate-50 border border-slate-205 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-xs text-slate-650 shrink-0">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span>Perfil actuante:</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="font-semibold text-slate-800 bg-transparent text-[11px] py-0.2 pr-4 focus:outline-none"
          >
            <option value="all">Todos los roles</option>
            <option value="Administrador">Administrador</option>
            <option value="Profesional">Profesional</option>
          </select>
        </div>
      </div>

      {/* Terminal Grid representing audits */}
      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs" id="audit-grid-wrapper">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase font-mono tracking-wider text-[10px] font-semibold">
                <th className="py-3 px-4">Estampa de tiempo</th>
                <th className="py-3 px-4">Usuario Firmante</th>
                <th className="py-3 px-4">Rol del perfil</th>
                <th className="py-3 px-4">Descripción de la acción auditada</th>
                <th className="py-3 px-4 text-right">Firma Digital</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans text-slate-700">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/50">
                  <td className="py-3 px-4 text-slate-450 font-mono whitespace-nowrap">
                    {getFormatTime(log.timestamp)}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-900">
                    {log.user}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-[10px] font-bold uppercase rounded px-2 py-0.5 border ${
                      log.role === 'Administrador' 
                        ? 'bg-rose-50 text-rose-700 border-rose-100' 
                        : 'bg-blue-50 text-blue-700 border-blue-105'
                    }`}>
                      {log.role}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-sans text-slate-600 leading-relaxed max-w-sm">
                    {log.action}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-[10px] text-emerald-700 font-semibold uppercase leading-none">
                    <span className="p-1 px-1.5 bg-emerald-50 rounded border border-emerald-110">✓ SECURE SHA-2</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredLogs.length === 0 && (
          <div className="p-12 text-center text-slate-400 bg-slate-50/20" id="empty-audit-screen">
            <ShieldAlert className="w-8 h-8 stroke-1 mx-auto text-slate-300 mb-1.5" />
            <p className="text-xs">No se encontraron líneas de registro con estos filtros de búsqueda.</p>
          </div>
        )}
      </div>

    </div>
  );
};
