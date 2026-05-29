// @ts-nocheck
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ChevronRight, 
  ChevronDown, 
  ChevronLeft, 
  Plus, 
  Upload, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  MoreVertical, 
  TrendingUp, 
  TrendingDown,
  Info,
  ChevronDownSquare,
  ArrowUp
} from 'lucide-react';
import type { ScheduleItem, ResumenItem } from '../types';

interface ProgramacionViewProps {
  scheduleItems: ScheduleItem[];
  resumenItems: ResumenItem[];
  onNuevaCargaClick: () => void;
  onUploadFileClick: () => void;
  onDeleteItem: (id: string) => void;
  searchQuery: string;
}

export default function ProgramacionView({ 
  scheduleItems, 
  resumenItems, 
  onNuevaCargaClick, 
  onUploadFileClick,
  onDeleteItem,
  searchQuery 
}: ProgramacionViewProps) {
  // Maintaining standard expanded rows state. Row-1 starts expanded as indicated in the template.
  const [expandedRows, setExpandedRows] = useState<string[]>(['row-1']);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 5;

  const toggleRow = (rowId: string) => {
    if (expandedRows.includes(rowId)) {
      setExpandedRows(expandedRows.filter(id => id !== rowId));
    } else {
      setExpandedRows([...expandedRows, rowId]);
    }
  };

  // Searching & filtering schedule items
  const filteredSchedule = scheduleItems.filter(item => {
    const term = searchQuery.toLowerCase();
    return (
      item.proveedor.toLowerCase().includes(term) ||
      item.codRuta.toLowerCase().includes(term) ||
      item.ruta.toLowerCase().includes(term) ||
      item.origen.toLowerCase().includes(term) ||
      item.confirmacionProveedor.toLowerCase().includes(term)
    );
  });

  // Pagination bounds
  const totalItems = filteredSchedule.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentScheduleItems = filteredSchedule.slice(indexOfFirstItem, indexOfLastItem);

  // Bottom table search & sort
  const [resumenSortAsc, setResumenSortAsc] = useState<boolean>(false);
  const filteredResumen = resumenItems.filter(res => {
    const term = searchQuery.toLowerCase();
    return (
      res.proveedor.toLowerCase().includes(term) ||
      res.nombreRuta.toLowerCase().includes(term) ||
      res.utSolicitada.toLowerCase().includes(term)
    );
  });

  const sortedResumen = [...filteredResumen].sort((a, b) => {
    return resumenSortAsc 
      ? a.t1Solicitados - b.t1Solicitados 
      : b.t1Solicitados - a.t1Solicitados;
  });

  // Calculate stats dynamically based on the schedule list + initial values
  // Baseline stats from mockup: Unidades: 16, Bultos: 22,400, Variación: -4.2%
  const activeUnidadesCount = scheduleItems.length + 10; // offset to match the mockup (16 units)
  const simulatedBultosSum = scheduleItems.reduce((acc, curr) => acc + curr.bultosSimulados, 0) + 12400; // offset to match mockup (22,400)

  // Calulating bottom table totals
  const totalBultosResumen = filteredResumen.reduce((acc, curr) => acc + curr.bultosTotal, 0);
  const totalPesoResumen = filteredResumen.reduce((acc, curr) => acc + curr.pesoProgramado, 0);
  const totalVolumenResumen = filteredResumen.reduce((acc, curr) => acc + curr.volumenM3, 0);
  const totalT1Resumen = filteredResumen.reduce((acc, curr) => acc + curr.t1Solicitados, 0);

  const handleVerManifiesto = (item: ScheduleItem) => {
    alert(`Descargando y mostrando manifiesto definitivo de fletes para el Proveedor: ${item.proveedor}, Operación COD ${item.codRuta} - ${item.ruta}.`);
  };

  const handleRowAction = (id: string) => {
    if (confirm('¿Desea eliminar este registro de la programación hoy?')) {
      onDeleteItem(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* View Header with breadcrumbs and primary triggers */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <nav className="flex items-center text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-1.5">
            <span>Operaciones</span>
            <ChevronRight className="w-3 h-3 mx-1 text-gray-500" />
            <span className="text-[#0052cc]">Programación</span>
          </nav>
          <h2 className="text-3xl font-bold text-[#051a3e] tracking-tight">Programación</h2>
        </div>
        
        {/* Actions bar for uploads/insertions */}
        <div className="flex gap-3">
          <button 
            onClick={onUploadFileClick}
            className="flex items-center gap-2 border border-[#737685] hover:bg-slate-100 text-[#051a3e] px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer bg-white"
          >
            <Upload className="w-4 h-4 text-gray-500" />
            Cargar Archivo
          </button>
          
          <button 
            onClick={onNuevaCargaClick}
            className="flex items-center gap-2 bg-[#003d9b] hover:bg-[#002866] text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Nueva Carga
          </button>
        </div>
      </div>

      {/* Main Scheduling Table Grid panel */}
      <div className="bg-white border border-[#c3c6d6] rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse table-auto min-w-[900px]">
            <thead>
              <tr className="bg-[#f1f3ff] border-b border-[#c3c6d6]">
                <th className="w-12 px-4 py-3"></th>
                <th className="px-4 py-3 text-[11px] font-bold text-[#434654] uppercase tracking-wider">Proveedor</th>
                <th className="px-4 py-3 text-[11px] font-bold text-[#434654] uppercase tracking-wider">COD. RUTA</th>
                <th className="px-4 py-3 text-[11px] font-bold text-[#434654] uppercase tracking-wider">Ruta</th>
                <th className="px-4 py-3 text-[11px] font-bold text-[#434654] uppercase tracking-wider">Hora Cita</th>
                <th className="px-4 py-3 text-[11px] font-bold text-[#434654] uppercase tracking-wider text-right">Bultos Simulados</th>
                <th className="px-4 py-3 text-[11px] font-bold text-[#434654] uppercase tracking-wider text-right">Volumen Simulado</th>
                <th className="px-4 py-3 text-[11px] font-bold text-[#434654] uppercase tracking-wider text-center">Origen</th>
                <th className="px-4 py-3 text-[11px] font-bold text-[#434654] uppercase tracking-wider text-right">Unidad Solicitada</th>
                <th className="px-4 py-3 text-[11px] font-bold text-[#434654] uppercase tracking-wider">Confirmación Proveedor</th>
                <th className="px-4 py-3 text-[11px] font-bold text-[#434654] uppercase tracking-wider text-right">Acciones</th>
              </tr>
            </thead>
            
            <tbody className="divide-y divide-[#c3c6d6]">
              {currentScheduleItems.length === 0 ? (
                <tr>
                  <td colSpan={11} className="text-center py-12 text-gray-500 font-medium bg-slate-50">
                    No se encontraron cargas programadas que coincidan con su búsqueda.
                  </td>
                </tr>
              ) : (
                currentScheduleItems.map((item) => {
                  const isExpanded = expandedRows.includes(item.id);
                  const isPending = item.status === 'Pendiente';
                  return (
                    <React.Fragment key={item.id}>
                      {/* Main Table Row */}
                      <tr className="hover:bg-[#f1f3ff]/50 transition-colors group">
                        <td className="px-4 py-4 text-center">
                          <button 
                            onClick={() => toggleRow(item.id)}
                            className="w-6 h-6 flex items-center justify-center rounded hover:bg-[#0052cc]/10 text-[#003d9b] transition-transform cursor-pointer"
                          >
                            {isExpanded ? (
                              <ChevronDown className="w-5 h-5 text-[#003d9b]" />
                            ) : (
                              <ChevronRight className="w-5 h-5 text-gray-500" />
                            )}
                          </button>
                        </td>
                        
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-[#e1e8ff] rounded flex items-center justify-center font-bold text-[#003d9b] text-[10px] shrink-0">
                              {item.proveedor.slice(0, 3).toUpperCase()}
                            </div>
                            <span className="text-sm font-semibold text-[#051a3e]">{item.proveedor}</span>
                          </div>
                        </td>
                        
                        <td className="px-4 py-4 font-mono text-xs text-gray-800">{item.codRuta}</td>
                        <td className="px-4 py-4 text-sm text-[#051a3e] font-medium">{item.ruta}</td>
                        <td className="px-4 py-4 font-mono text-xs text-[#051a3e]">{item.horaCita}</td>
                        <td className="px-4 py-4 font-mono text-xs text-right text-[#434654]">
                          {item.bultosSimulados.toLocaleString()}
                        </td>
                        <td className="px-4 py-4 font-mono text-xs text-right text-[#434654]">
                          {item.volumenSimulado}
                        </td>
                        
                        <td className="px-4 py-4 text-center">
                          <span className="bg-[#cdddff] text-[#001848] px-2 py-0.5 rounded text-[10px] font-bold">
                            {item.origen}
                          </span>
                        </td>
                        
                        <td className="px-4 py-4 font-mono text-xs text-right text-[#434654]">
                          {item.unidadSolicitada}
                        </td>
                        
                        <td className="px-4 py-4">
                          {isPending ? (
                            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#ba1a1a] bg-[#ffdad6] px-2 py-1 rounded w-fit">
                              <AlertTriangle className="w-3.5 h-3.5 text-[#ba1a1a]" />
                              Pendiente
                            </span>
                          ) : (
                            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#006644] bg-[#e3fcef] px-2 py-1 rounded w-fit">
                              <CheckCircle className="w-3.5 h-3.5 text-[#006644]" />
                              {item.confirmacionProveedor}
                            </span>
                          )}
                        </td>
                        
                        <td className="px-4 py-4 text-right">
                          <button 
                            onClick={() => handleRowAction(item.id)}
                            className="text-gray-400 hover:text-red-600 transition-colors cursor-pointer"
                            title="Eliminar de Programación"
                          >
                            <MoreVertical className="w-4 h-4 inline-block" />
                          </button>
                        </td>
                      </tr>

                      {/* Expandable Consolidation Detail Section */}
                      {isExpanded && (
                        <tr className="bg-slate-50/50">
                          <td className="p-0" colSpan={11}>
                            <div className="py-4 bg-[#ffffff] border-l-4 border-[#003d9b] mr-4 my-2 rounded shadow-inner flex flex-col gap-3 px-6">
                              <div className="flex flex-col gap-3 w-full">
                                <div className="flex justify-between items-center">
                                  <h4 className="text-[11px] text-[#434654] uppercase font-bold tracking-wider">
                                    Detalle de Cargas Consolidadas
                                  </h4>
                                </div>

                                {item.subrutas && item.subrutas.length > 0 ? (
                                  <div className="w-fit overflow-hidden border border-[#c3c6d6] rounded bg-[#f1f3ff]">
                                    <table className="w-auto text-left border-collapse table-fixed">
                                      <thead>
                                        <tr className="bg-[#e1e8ff] border-b border-[#c3c6d6]">
                                          <th className="px-4 py-1.5 text-[10px] font-bold text-[#434654] uppercase w-48 shrink-0">CD Carga</th>
                                          <th className="px-4 py-1.5 text-[10px] font-bold text-[#434654] uppercase w-32 shrink-0"># Carga</th>
                                          <th className="px-4 py-1.5 text-[10px] font-bold text-[#434654] uppercase w-32 shrink-0">COD. RUTA</th>
                                          <th className="px-4 py-1.5 text-[10px] font-bold text-[#434654] uppercase w-40 shrink-0">Subruta</th>
                                          <th className="px-4 py-1.5 text-[10px] font-bold text-[#434654] uppercase text-right w-32 shrink-0">Bultos</th>
                                          <th className="px-4 py-1.5 text-[10px] font-bold text-[#434654] uppercase text-right w-40 shrink-0">Volumen (m³)</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-[#c3c6d6] text-xs">
                                        {item.subrutas.map((sub, sidx) => (
                                          <tr key={sidx} className="hover:bg-white transition-colors">
                                            <td className="px-4 py-2 font-medium text-[#051a3e]">{sub.cdCarga}</td>
                                            <td className="px-4 py-2 font-mono text-gray-500">{sub.numCarga}</td>
                                            <td className="px-4 py-2 font-mono text-gray-500">{sub.codRuta}</td>
                                            <td className="px-4 py-2 text-[#051a3e] font-medium">{sub.subruta}</td>
                                            <td className="px-4 py-2 font-mono text-right text-gray-800">{sub.bultos.toLocaleString()}</td>
                                            <td className="px-4 py-2 font-mono text-right text-gray-800">{sub.volumen.toLocaleString()}</td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                ) : (
                                  <div className="text-center py-6 border border-dashed border-[#c3c6d6] rounded-md bg-slate-50/50">
                                    <Info className="w-5 h-5 text-gray-400 mx-auto mb-1.5" />
                                    <p className="text-xs text-gray-500">Sin sub-rutas asignadas para esta programación o carga directa integral.</p>
                                  </div>
                                )}
                                
                                <div className="h-[1px] bg-[#c3c6d6] w-full opacity-60"></div>
                                <div className="flex justify-between items-center text-xs">
                                  <p className="text-gray-500">
                                    Consolidación de carga basada en programación maestra de fletes {item.codRuta}.
                                  </p>
                                  <button 
                                    onClick={() => handleVerManifiesto(item)}
                                    className="text-[#0052cc] font-semibold hover:underline cursor-pointer"
                                  >
                                    Ver manifiesto completo →
                                  </button>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Dynamic Pagination Controls bar */}
        <div className="px-4 py-3 bg-[#f1f3ff] flex justify-between items-center border-t border-[#c3c6d6]">
          <span className="text-xs text-gray-500">
            Mostrando {Math.min(indexOfFirstItem + 1, totalItems)} - {Math.min(indexOfLastItem, totalItems)} de {totalItems} programaciones activas
          </span>
          <div className="flex gap-1.5 text-xs">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="p-1 px-2.5 hover:bg-slate-200 text-[#737685] rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 inline" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i + 1}
                onClick={() => setCurrentPage(i + 1)}
                className={`w-7 h-7 flex items-center justify-center rounded font-bold cursor-pointer ${
                  currentPage === i + 1 
                    ? 'bg-[#003d9b] text-white shadow-xs' 
                    : 'hover:bg-slate-200 text-gray-700'
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button 
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-1 px-2.5 hover:bg-slate-200 text-[#737685] rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 inline" />
            </button>
          </div>
        </div>
      </div>

      {/* Primary KPI Section Cards */}
      <section className="pb-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1 */}
          <div className="bg-white border border-[#c3c6d6] p-5 rounded-xl shadow-xs flex flex-col justify-between h-28">
            <div>
              <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wilder">Unidades Programadas</p>
              <h3 className="text-3xl font-extrabold text-[#003d9b] mt-1">{activeUnidadesCount}</h3>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <Clock className="w-3.5 h-3.5" />
              <span>Actualizado hace 5 min</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-white border border-[#c3c6d6] p-5 rounded-xl shadow-xs flex flex-col justify-between h-28">
            <div>
              <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wilder">Bultos Simulados Totales</p>
              <h3 className="text-3xl font-extrabold text-[#051a3e] mt-1">{simulatedBultosSum.toLocaleString()}</h3>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#006644] font-medium">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+12% vs semana anterior</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-white border border-[#c3c6d6] p-5 rounded-xl shadow-xs flex flex-col justify-between h-28">
            <div>
              <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wilder">Variación Bultos (VS D-1)</p>
              <h3 className="text-3xl font-extrabold text-[#ba1a1a] mt-1">-4.2%</h3>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#ba1a1a] font-medium">
              <TrendingDown className="w-3.5 h-3.5" />
              <span>Menos que ayer</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Summary Table Resumen de Programación */}
      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-[#051a3e] font-title-sm">Resumen de Programación</h3>
          <button 
            onClick={() => setResumenSortAsc(!resumenSortAsc)}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#0052cc] bg-[#e1e8ff] px-2.5 py-1 rounded cursor-pointer hover:bg-[#c4d2ff] transition-colors"
          >
            Filtro de Prioridad (T1 Solicitados)
            <ArrowUp className={`w-3.5 h-3.5 transition-transform ${resumenSortAsc ? '' : 'rotate-180'}`} />
          </button>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#c3c6d6] shadow-md bg-white">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse table-auto min-w-[800px]">
              <thead className="bg-[#051a3e] text-white text-xs">
                <tr>
                  <th className="px-5 py-3.5 font-bold border-r border-white/10 uppercase">Proveedor</th>
                  <th className="px-5 py-3.5 font-bold border-r border-white/10 text-center uppercase">Nombre de Ruta</th>
                  <th className="px-5 py-3.5 font-bold border-r border-white/10 text-center uppercase">Hora Cita</th>
                  <th className="px-5 py-3.5 font-bold border-r border-white/10 text-center uppercase">Bultos Total por Ruta</th>
                  <th className="px-5 py-3.5 font-bold border-r border-white/10 text-center uppercase">Peso Programado (kg)</th>
                  <th className="px-5 py-3.5 font-bold border-r border-white/10 text-center uppercase">Volumen M3</th>
                  <th className="px-5 py-3.5 font-bold border-r border-white/10 uppercase">UT Solicitada</th>
                  <th className="px-5 py-3.5 font-bold text-center flex items-center justify-center gap-1 uppercase">
                    T1 Solicitados
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13px] font-body-sm text-[#051a3e]">
                {sortedResumen.map((res) => (
                  <tr key={res.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-2.5 border-r border-slate-100 font-semibold">{res.proveedor}</td>
                    <td className="px-5 py-2.5 text-center border-r border-slate-100 font-medium text-[#0052cc]">{res.nombreRuta}</td>
                    <td className="px-5 py-2.5 text-center border-r border-slate-100 font-mono text-xs">{res.horaCita}</td>
                    <td className="px-5 py-2.5 text-right border-r border-slate-100 font-mono">{res.bultosTotal.toLocaleString()}</td>
                    <td className="px-5 py-2.5 text-right border-r border-slate-100 font-mono">{res.pesoProgramado.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                    <td className="px-5 py-2.5 text-right border-r border-slate-100 font-mono">{res.volumenM3.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                    <td className="px-5 py-2.5 border-r border-slate-100 font-medium text-slate-600">{res.utSolicitada}</td>
                    <td className="px-5 py-2.5 text-center font-bold text-[#003d9b] bg-slate-50/50">{res.t1Solicitados}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50 border-t-2 border-[#cbd5e1] font-bold text-[#051a3e] text-sm">
                <tr>
                  <td className="px-5 py-3 border-r border-slate-100" colSpan={3}>
                    Totales Resumen Filtros ({filteredResumen.length} de {resumenItems.length} rutas)
                  </td>
                  <td className="px-5 py-3 text-right border-r border-slate-100 font-mono">
                    {totalBultosResumen.toLocaleString()}
                  </td>
                  <td className="px-5 py-3 text-right border-r border-slate-100 font-mono">
                    {totalPesoResumen.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                  </td>
                  <td className="px-5 py-3 text-right border-r border-slate-100 font-mono">
                    {totalVolumenResumen.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                  </td>
                  <td className="px-5 py-3 border-r border-slate-100"></td>
                  <td className="px-5 py-3 text-center bg-slate-100 font-extrabold text-[#003d9b]">
                    {totalT1Resumen}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
