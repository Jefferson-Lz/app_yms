// @ts-nocheck
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, Filter, FileSpreadsheet, Download, RefreshCw, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import type { VehicleEntry, StevedoreEntry } from '../types';

interface HistoryViewProps {
  vehicles: VehicleEntry[];
  stevedores: StevedoreEntry[];
}

export default function HistoryView({ vehicles, stevedores }: HistoryViewProps) {
  const [filterType, setFilterType] = useState<'all' | 'vehicle' | 'stevedore'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'autorizado' | 'rechazado'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Combine both entries for unified audit history
  const historyList: Array<{
    id: string;
    type: 'Vehículo' | 'Estibador';
    identifier: string; // Plate or DNI
    name: string;      // Driver or Estibador Name
    provider: string;
    details: string;    // Route or EntryType
    status: 'autorizado' | 'rechazado';
    timestamp: string;
    date: string;
    operator: string;
    comments?: string;
  }> = [];

  // Add all authorized & rejected vehicles to log
  vehicles
    .filter(v => v.status !== 'pendiente')
    .forEach(v => {
      historyList.push({
        id: v.id,
        type: 'Vehículo',
        identifier: v.plate,
        name: v.driverName,
        provider: v.provider,
        details: `Ruta: ${v.route}${v.exitTime ? ` (Salida registrada: ${v.exitTime} hs)` : ' (En terminal)'}`,
        status: v.status as 'autorizado' | 'rechazado',
        timestamp: v.authorizedTime || v.timestamp,
        date: v.date,
        operator: v.authorizedBy || 'Oficial Ramírez',
        comments: v.comments || 'Ingreso verificado exitosamente',
      });
    });

  // Add all authorized & rejected stevedores to log
  stevedores
    .filter(s => s.status !== 'pendiente')
    .forEach(s => {
      historyList.push({
        id: s.id,
        type: 'Estibador',
        identifier: s.dni,
        name: s.name,
        provider: s.provider,
        details: `Acceso: ${s.entryType}${s.exitTime ? ` (Salida registrada: ${s.exitTime} hs)` : ' (En terminal)'}`,
        status: s.status as 'autorizado' | 'rechazado',
        timestamp: s.authorizedTime || s.timestamp,
        date: s.date,
        operator: s.authorizedBy || 'Oficial Ramírez',
        comments: s.comments || 'Identificación e inducción al día',
      });
    });

  // Sort by date and time (most recent first)
  const sortedHistory = historyList.sort((a, b) => {
    return `${b.date}T${b.timestamp}`.localeCompare(`${a.date}T${a.timestamp}`);
  });

  // Apply filters
  const filteredHistory = sortedHistory.filter(item => {
    const matchesSearch =
      item.identifier.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.provider.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.operator.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType =
      filterType === 'all' ||
      (filterType === 'vehicle' && item.type === 'Vehículo') ||
      (filterType === 'stevedore' && item.type === 'Estibador');

    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;

    return matchesSearch && matchesType && matchesStatus;
  });

  // Export to CSV helper
  const handleExportCSV = () => {
    if (filteredHistory.length === 0) {
      alert('No hay registros para exportar en este momento.');
      return;
    }

    const headers = ['Fecha', 'Hora', 'Tipo', 'Identificador (Placa/DNI)', 'Nombre", "Proveedor', 'Operador', 'Estado', 'Comentario'];
    const csvRows = [headers.join(',')];

    filteredHistory.forEach(item => {
      const row = [
        item.date,
        item.timestamp,
        item.type,
        item.identifier,
        `"${item.name.replace(/"/g, '""')}"`,
        `"${item.provider.replace(/"/g, '""')}"`,
        `"${item.operator.replace(/"/g, '""')}"`,
        item.status.toUpperCase(),
        `"${(item.comments || '').replace(/"/g, '""')}"`
      ];
      csvRows.push(row.join(','));
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + encodingUri(csvRows.join('\n'));
    const link = document.createElement('a');
    link.setAttribute('href', csvContent);
    link.setAttribute('download', `historial_ingresos_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Helper because URL encoding handles commas/quotes cleanly
  function encodingUri(str: string) {
    return encodeURIComponent(str);
  }

  const handleResetFilters = () => {
    setSearchTerm('');
    setFilterType('all');
    setFilterStatus('all');
  };

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div>
        <h2 className="font-bold text-2xl text-slate-900 tracking-tight">Historial de Ingresos</h2>
        <p className="text-xs text-slate-500 font-medium">
          Registro histórico y auditoría de accesos ingresados y rechazados.
        </p>
      </div>

      {/* Advanced Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex-1 flex items-center bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
            <Search className="w-4 h-4 text-slate-400 mr-2" />
            <input
              type="text"
              placeholder="Buscar por placa, DNI, conductor, empresa u operador..."
              className="bg-transparent border-none text-xs w-full p-0 text-slate-700 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Filter by Category */}
            <div className="flex items-center bg-slate-100 rounded-lg p-1 text-xs border border-slate-200">
              <button
                onClick={() => setFilterType('all')}
                className={`px-3 py-1 rounded-md font-bold uppercase tracking-wider cursor-pointer ${
                  filterType === 'all' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Todos
              </button>
              <button
                onClick={() => setFilterType('vehicle')}
                className={`px-3 py-1 rounded-md font-bold uppercase tracking-wider cursor-pointer ${
                  filterType === 'vehicle' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Vehículos
              </button>
              <button
                onClick={() => setFilterType('stevedore')}
                className={`px-3 py-1 rounded-md font-bold uppercase tracking-wider cursor-pointer ${
                  filterType === 'stevedore' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Estibadores
              </button>
            </div>

            {/* Filter by Status */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="bg-slate-50 border border-slate-200 text-xs text-slate-600 font-bold uppercase tracking-wider rounded-lg px-3 py-2 cursor-pointer outline-none"
            >
              <option value="all">TODOS LOS ESTADOS</option>
              <option value="autorizado">SÓLO INGRESADOS</option>
              <option value="rechazado">SÓLO RECHAZADOS</option>
            </select>

            {/* Reset */}
            <button
              onClick={handleResetFilters}
              className="p-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-600 transition-colors cursor-pointer"
              title="Restaurar Filtros"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            {/* Download/Export */}
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white hover:bg-emerald-700 rounded-lg text-xs font-bold tracking-wider transition-colors shadow-xs cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>EXPORTAR (.CSV)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Audit Log Table Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {filteredHistory.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-2" />
            <p className="font-semibold text-slate-900 text-sm">No se encontraron registros de auditoría</p>
            <p className="text-xs text-slate-500 mt-1">Pruebe modificando los términos de búsqueda o filtros configurados.</p>
          </div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-widest leading-none">
                  <th className="px-6 py-4">Fecha / Hora</th>
                  <th className="px-6 py-4">Tipo</th>
                  <th className="px-6 py-4">Placa / DNI</th>
                  <th className="px-6 py-4">Nombre Completo</th>
                  <th className="px-6 py-4">Empresa / Proveedor</th>
                  <th className="px-6 py-4">Detalles</th>
                  <th className="px-6 py-4">Registrado por</th>
                  <th className="px-6 py-4 text-center">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredHistory.map((item, index) => (
                  <tr key={`${item.id}-${index}`} className="hover:bg-slate-50/50 transition-all text-xs text-slate-600">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col font-mono text-[11px]">
                        <span className="font-bold text-slate-800">{item.date}</span>
                        <span className="text-slate-400">{item.timestamp} hrs</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        item.type === 'Vehículo' ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'bg-orange-50 text-orange-700 border border-orange-100'
                      }`}>
                        {item.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="font-mono font-bold bg-slate-100 text-slate-800 px-2 py-1 rounded text-[11px] border border-slate-200/50">
                        {item.identifier}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-900">{item.name}</td>
                    <td className="px-6 py-4 font-medium text-slate-700">{item.provider}</td>
                    <td className="px-6 py-4 text-slate-500 font-medium whitespace-nowrap">{item.details}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 font-medium text-slate-800">
                        <span className="w-2 h-2 rounded-full bg-slate-400" />
                        <span>{item.operator}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      {item.status === 'autorizado' ? (
                        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-200/60 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Ingresado
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-red-50 text-red-800 border border-red-200/60 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider" title={item.comments}>
                          <XCircle className="w-3.5 h-3.5 text-red-600" />
                          Rechazado
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer info counts */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-slate-400 text-xs">
          <span>
            Mostrando <b>{filteredHistory.length}</b> de <b>{historyList.length}</b> registros procesados
          </span>
          <span className="font-medium text-slate-500">
            Última Modificación: Hoy 03:26 UTC (Sincronizado)
          </span>
        </div>
      </div>
    </div>
  );
}
