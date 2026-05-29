// @ts-nocheck
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  AlertTriangle, 
  Check, 
  Clock, 
  Search,
  CheckCircle2,
  HelpCircle,
  Truck,
  Plus,
  RefreshCw,
  FileDown,
  Calendar,
  Layers,
  ArrowUpRight,
  TrendingUp,
  SlidersHorizontal,
  X,
  Play,
  RotateCcw
} from 'lucide-react';
import type { ScheduleItem, ProveedorInfo } from '../types';

interface DashboardViewProps {
  scheduleItems: ScheduleItem[];
  proveedores: ProveedorInfo[];
  onSwitchToProgramming: () => void;
}

interface UnitLifecycleRow {
  id: string;
  transportista: string; // Nombre del transportista
  placa: string; // e.g. "ABC-1234"
  ruta: string; // "AREQUIPA", "CHICLAYO", etc.
  horaCita: string; // "08:30"
  ingreso: string; // "08:15:32"
  ingresoStatus: 'on_time' | 'late';
  inicioCarga: string; // "08:45:10" or "Pendiente"
  finCarga: string; // "09:30:05", "--:--:--" or "Detenido"
  salidaCD: string; // "09:45:12", "--:--:--", "Pendiente" or "Alerta"
  tiempoCicloTotal: string; // "01:30 h", "00:45 h", "Pending", "03:15 h"
  estado: 'COMPLETADO' | 'INICIADO' | 'TARDE' | 'EXCESO TIEMPO';
  progressPercent: number; // 100%, 66%, 10%, 15%
  bultosLoaded: number;
  bultosTotal: number;
  terminalLog?: string[];
}

export default function DashboardView({ scheduleItems, proveedores, onSwitchToProgramming }: DashboardViewProps) {
  // 1. Core Reactive State modeled on the precise mockup uploaded
  const [units, setUnits] = useState<UnitLifecycleRow[]>([
    {
      id: 'ul-1',
      transportista: 'RANSA',
      placa: 'ABC-1234',
      ruta: 'AREQUIPA',
      horaCita: '08:30',
      ingreso: '08:15:32',
      ingresoStatus: 'on_time',
      inicioCarga: '08:45:10',
      finCarga: '09:30:05',
      salidaCD: '09:45:12',
      tiempoCicloTotal: '01:30 h',
      estado: 'COMPLETADO',
      progressPercent: 100,
      bultosLoaded: 450,
      bultosTotal: 450,
      terminalLog: [
        '08:15:32 - Portón Principal: Arribo de unidad e ingreso autorizado.',
        '08:25:00 - Área de Espera: Vehículo verificado SAT y asignado a rampa 4.',
        '08:45:10 - Rampa de Carga: Inicio de estibación física de mercadería.',
        '09:30:05 - Inspección: Conclusión de carga, bultos y precintos validados.',
        '09:45:12 - Gate Out: Sello de seguridad electrónico activado. Unidad despachada.'
      ]
    },
    {
      id: 'ul-2',
      transportista: 'DINET',
      placa: 'XYZ-7890',
      ruta: 'CHICLAYO',
      horaCita: '09:15',
      ingreso: '09:10:45',
      ingresoStatus: 'on_time',
      inicioCarga: '09:25:00',
      finCarga: '--:--:--',
      salidaCD: '--:--:--',
      tiempoCicloTotal: '00:45 h',
      estado: 'INICIADO',
      progressPercent: 66,
      bultosLoaded: 145,
      bultosTotal: 220,
      terminalLog: [
        '09:10:45 - Portón Principal: Check-In aprobado.',
        '09:18:12 - Asignación: Unidad direccionada a rampa 12.',
        '09:25:00 - Rampa: Inicio de carga activa para el proveedor Chiclayo Consolidados.'
      ]
    },
    {
      id: 'ul-3',
      transportista: 'SCHARFF',
      placa: 'H1K-5542',
      ruta: 'CAJAMARCA',
      horaCita: '09:30',
      ingreso: '09:40:12',
      ingresoStatus: 'late',
      inicioCarga: 'Pendiente',
      finCarga: '--:--:--',
      salidaCD: 'Pendiente',
      tiempoCicloTotal: 'Pending',
      estado: 'TARDE',
      progressPercent: 10,
      bultosLoaded: 89,
      bultosTotal: 890,
      terminalLog: [
        '09:40:12 - Portón Principal: Arribo demorado (SLA excedido).',
        '09:45:00 - Alerta: Notificación de penalidad emitida formalmente al transportista.'
      ]
    },
    {
      id: 'ul-4',
      transportista: 'TRANSMERIDIAN',
      placa: 'LOM-0021',
      ruta: 'CUSCO',
      horaCita: '07:45',
      ingreso: '07:50:00',
      ingresoStatus: 'late',
      inicioCarga: '08:10:00',
      finCarga: 'Detenido',
      salidaCD: 'Alerta',
      tiempoCicloTotal: '03:15 h',
      estado: 'EXCESO TIEMPO',
      progressPercent: 15,
      bultosLoaded: 22,
      bultosTotal: 150,
      terminalLog: [
        '07:50:00 - Portón Principal: Ingreso de unidad.',
        '08:10:00 - Rampa 7: Inicio de carga.',
        '08:35:40 - Detención: Chofer reporta discrepancia crítica en planilla de bultos físicos.',
        '08:50:00 - Auditoría: Supervisor detiene el muelle por revisión de seguridad y cruce de inventario.'
      ]
    }
  ]);

  // 2. Control Layout/Filter states
  const [filterTab, setFilterTab] = useState<'Todos' | 'En Carga' | 'Completados'>('Todos');
  const [searchQuery, setSearchQuery] = useState('');

  // 3. New Record Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newRecord, setNewRecord] = useState({
    transportista: '',
    placa: '',
    ruta: 'TRUJILLO',
    horaCita: '10:00',
    ingreso: '10:05:00',
    ingresoStatus: 'on_time' as 'on_time' | 'late',
    inicioCarga: '10:15:00',
    finCarga: '--:--:--',
    salidaCD: '--:--:--',
    tiempoCicloTotal: '00:10 h',
    estado: 'INICIADO' as const,
    progressPercent: 30,
    bultosLoaded: 120,
    bultosTotal: 400
  });

  // 4. Manual cycle modifier inline states
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [editedTimes, setEditedTimes] = useState({
    ingreso: '',
    inicioCarga: '',
    finCarga: '',
    salidaCD: '',
    tiempoCicloTotal: '',
    progressPercent: 0
  });

  // Switch filter tabs
  const handleTabChange = (tab: 'Todos' | 'En Carga' | 'Completados') => {
    setFilterTab(tab);
  };

  // Dynamic Metrics linked with the actual reactive list!
  const totalVehiculosPatio = units.filter(u => u.estado !== 'COMPLETADO').length + 7; // base benchmark scale
  const vehiculosEnCarga = units.filter(u => u.estado === 'INICIADO' || u.estado === 'EXCESO TIEMPO').length;
  
  // Calculate average time dynamically or display target metadata
  const onAddTimeLog = (id: string, logMsg: string) => {
    setUnits(prev => prev.map(u => {
      if (u.id === id) {
        return {
          ...u,
          terminalLog: [...(u.terminalLog || []), logMsg]
        };
      }
      return u;
    }));
  };

  // Cycle updater manually (allows fully interactive simulation!)
  const handleAdvanceState = (id: string, newState: 'COMPLETADO' | 'INICIADO' | 'TARDE' | 'EXCESO TIEMPO') => {
    const timestamp = new Date().toLocaleTimeString('es-PE', { hour12: false });
    setUnits(prev => prev.map(u => {
      if (u.id !== id) return u;
      let update: Partial<UnitLifecycleRow> = { estado: newState };
      let log = '';

      if (newState === 'INICIADO') {
        update.inicioCarga = timestamp;
        update.progressPercent = 30;
        update.bultosLoaded = Math.floor(u.bultosTotal * 0.3);
        log = `${timestamp} - Operador: Inicio de carga forzado manualmente en panel.`;
      } else if (newState === 'COMPLETADO') {
        update.finCarga = timestamp;
        update.salidaCD = new Date(Date.now() + 15 * 60 * 1000).toLocaleTimeString('es-PE', { hour12: false }); // + 15m
        update.tiempoCicloTotal = '01:15 h';
        update.progressPercent = 100;
        update.bultosLoaded = u.bultosTotal;
        log = `${timestamp} - Operador: Cierre de ciclo de carga registrado de manera exitosa.`;
      } else if (newState === 'EXCESO TIEMPO') {
        update.finCarga = 'Detenido';
        update.salidaCD = 'Alerta';
        log = `${timestamp} - Alerta: Se levanta bandera por retraso de carga crítica en muelle del patio.`;
      } else if (newState === 'TARDE') {
        update.finCarga = '--:--:--';
        log = `${timestamp} - Restablecimiento: Vehículo marcado con estado tardío por llegada desfasada.`;
      }

      const updatedLogs = u.terminalLog ? [...u.terminalLog, log] : [log];

      return {
        ...u,
        ...update,
        terminalLog: updatedLogs
      } as UnitLifecycleRow;
    }));
  };

  // Increment bultos simulated for higher interactivity!
  const handleBultosPulse = (id: string) => {
    const timestamp = new Date().toLocaleTimeString('es-PE', { hour12: false });
    setUnits(prev => prev.map(u => {
      if (u.id !== id) return u;
      const nextBultos = Math.min(u.bultosTotal, u.bultosLoaded + Math.floor(u.bultosTotal * 0.15));
      const nextPercent = Math.round((nextBultos / u.bultosTotal) * 100);
      const isDone = nextBultos === u.bultosTotal;
      const nextEstado = isDone ? 'COMPLETADO' : u.estado;

      return {
        ...u,
        bultosLoaded: nextBultos,
        progressPercent: nextPercent,
        estado: nextEstado as any,
        finCarga: isDone ? timestamp : u.finCarga,
        salidaCD: isDone ? new Date(Date.now() + 10 * 60 * 1000).toLocaleTimeString('es-PE', { hour12: false }) : u.salidaCD,
        tiempoCicloTotal: isDone ? '01:22 h' : u.tiempoCicloTotal,
        terminalLog: u.terminalLog 
          ? [...u.terminalLog, `${timestamp} - Escáner IoT: Lectura de bultos actualizada (+15%). (${nextBultos}/${u.bultosTotal} bultos cargados)`]
          : [`${timestamp} - Escáner: Lectura inicial de bultos registrada (${nextBultos}/${u.bultosTotal})`]
      };
    }));
  };

  // Delete/Reset function
  const handleResetRowCycle = (id: string) => {
    if (confirm('¿Está seguro de reiniciar los hitos cronológicos de este vehículo a su estado planificado inicial?')) {
      setUnits(prev => prev.map(u => {
        if (u.id !== id) return u;
        return {
          ...u,
          ingreso: '09:00:00',
          inicioCarga: 'Pendiente',
          finCarga: '--:--:--',
          salidaCD: 'Pendiente',
          tiempoCicloTotal: 'Pending',
          estado: 'TARDE',
          progressPercent: 0,
          bultosLoaded: 0,
          terminalLog: ['Reinicio operado desde el portal: Historial de hilos logísticos blanqueado por usuario.']
        };
      }));
    }
  };

  // Form submit for new custom record
  const handleAddRecordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRecord.placa.trim()) {
      alert('Por favor ingrese una placa de vehículo válida.');
      return;
    }

    const formattedPlaca = newRecord.placa.toUpperCase().trim();
    const formattedTrans = newRecord.transportista.toUpperCase().trim() || 'DESCONOCIDO';

    const created: UnitLifecycleRow = {
      id: `ul-added-${Date.now()}`,
      transportista: formattedTrans,
      placa: formattedPlaca,
      ruta: newRecord.ruta.toUpperCase(),
      horaCita: newRecord.horaCita,
      ingreso: newRecord.ingreso || '--:--:--',
      ingresoStatus: newRecord.ingresoStatus,
      inicioCarga: newRecord.inicioCarga || 'Pendiente',
      finCarga: newRecord.finCarga || '--:--:--',
      salidaCD: newRecord.salidaCD || '--:--:--',
      tiempoCicloTotal: newRecord.tiempoCicloTotal || 'Pending',
      estado: newRecord.estado,
      progressPercent: newRecord.progressPercent,
      bultosLoaded: newRecord.bultosLoaded,
      bultosTotal: newRecord.bultosTotal,
      terminalLog: [
        `Registro Creado: Unidad ${formattedPlaca} de ${formattedTrans} asignada a ruta ${newRecord.ruta} a las ${newRecord.horaCita}.`
      ]
    };

    setUnits([created, ...units]);
    setShowAddModal(false);
    // Reset state inputs
    setNewRecord({
      transportista: '',
      placa: '',
      ruta: 'TRUJILLO',
      horaCita: '10:00',
      ingreso: '10:05:00',
      ingresoStatus: 'on_time',
      inicioCarga: '10:15:00',
      finCarga: '--:--:--',
      salidaCD: '--:--:--',
      tiempoCicloTotal: '00:10 h',
      estado: 'INICIADO',
      progressPercent: 30,
      bultosLoaded: 120,
      bultosTotal: 400
    });
  };

  // Export current simulated state to CSV
  const handleExportDataCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Transportista,Placa,Ruta,Hora Cita,Ingreso,Inicio Carga,Fin Carga,Salida CD,Tiempo Ciclo,Estado,Progreso (%)\r\n";
    
    units.forEach(u => {
      csvContent += `${u.transportista},${u.placa},${u.ruta},${u.horaCita},${u.ingreso},${u.inicioCarga},${u.finCarga},${u.salidaCD},${u.tiempoCicloTotal},${u.estado},${u.progressPercent}%\r\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Ciclo_De_Vida_CD_SantaAnita_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Formatting Placa like the license plate shown in the user's mockup:
  // e.g., "ABC-1234" is displayed with "ABC-" top and "1234" bottom.
  const formatMockupPlate = (placaStr: string) => {
    const parts = placaStr.split('-');
    if (parts.length === 2) {
      return (
        <div className="flex flex-col items-center justify-center bg-[#f0f4ff] border border-blue-200 rounded-md px-2 py-1 h-12 w-20 shadow-xs select-none hover:border-blue-400 hover:bg-blue-50/50 transition-all">
          <span className="text-[10px] font-bold text-blue-500 font-sans tracking-wide leading-none">{parts[0]}-</span>
          <span className="text-xs font-mono font-extrabold text-[#0052cc] tracking-widest leading-none mt-1">{parts[1]}</span>
        </div>
      );
    }
    // Fallback for custom or weird plates
    return (
      <div className="flex flex-col items-center justify-center bg-[#f0f4ff] border border-blue-200 rounded-md px-2 py-1 h-12 w-20 shadow-xs">
        <span className="text-xs font-mono font-extrabold text-[#0052cc] tracking-wider uppercase leading-none">{placaStr}</span>
      </div>
    );
  };

  // Multi-Filter Logic
  const filteredUnits = units.filter(unit => {
    // 1. Tab filtering
    if (filterTab === 'En Carga' && unit.estado === 'COMPLETADO') return false;
    if (filterTab === 'Completados' && unit.estado !== 'COMPLETADO') return false;
    
    // 2. Search query filtering
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        unit.transportista.toLowerCase().includes(q) ||
        unit.placa.toLowerCase().includes(q) ||
        unit.ruta.toLowerCase().includes(q) ||
        unit.estado.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6 animate-fadeIn text-[#051a3e]">
      
      {/* 1. Header with exact matching style & action controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <div>
          <h2 className="text-4xl font-extrabold text-[#051a3e] tracking-tight leading-none mb-1.5 flex items-center gap-2">
            <span className="bg-[#0052cc] w-2.5 h-10 rounded-sm inline-block shrink-0" />
            Seguimiento de Ciclo de Vida (CD)
          </h2>
          <p className="text-gray-500 font-semibold text-sm">
            Monitoreo en tiempo real de vehículos y procesos de carga.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Export button */}
          <button
            type="button"
            onClick={handleExportDataCSV}
            className="bg-white border border-[#c3c6d6] hover:bg-slate-50 text-[#051a3e] px-4 py-2.5 rounded-lg font-bold text-xs flex items-center gap-2 cursor-pointer shadow-xs transition-colors"
          >
            <FileDown className="w-4 h-4 text-[#0052cc]" />
            <span>Exportar</span>
          </button>

          {/* New Record Action Button */}
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="bg-[#003d9b] text-white hover:bg-[#002e75] px-5 py-2.5 rounded-lg font-bold text-xs flex items-center gap-2 shadow-sm transition-all active:scale-[0.98] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ Nuevo Registro</span>
          </button>
        </div>
      </div>

      {/* 2. Top KPI Boxes precisely reproducing colors & values from image */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* KPI 1: VEHÍCULOS EN PATIO */}
        <div className="bg-white border border-[#c3c6d6] rounded-xl p-6 shadow-xs relative overflow-hidden flex flex-col justify-between transition-all hover:shadow-sm">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-[12px] font-extrabold text-[#737685] tracking-wider uppercase block">
                VEHÍCULOS EN PATIO
              </span>
              <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center">
                <Truck className="w-4 h-4 text-[#0052cc]" />
              </div>
            </div>
            
            <div className="flex items-baseline gap-2 pt-1 font-sans">
              <span className="text-5xl font-extrabold text-[#051a3e] tracking-tighter">
                {String(totalVehiculosPatio).padStart(2, '0')}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-4 text-xs">
            <span className="text-emerald-600 font-extrabold flex items-center gap-0.5">
              <TrendingUp className="w-3.5 h-3.5" />
              12%
            </span>
            <span className="text-gray-400 font-bold uppercase text-[10px]">vs ayer</span>
          </div>
        </div>

        {/* KPI 2: EN PROCESO DE CARGA */}
        <div className="bg-white border border-[#c3c6d6] rounded-xl p-6 shadow-xs relative overflow-hidden flex flex-col justify-between transition-all hover:shadow-sm">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-[12px] font-extrabold text-[#737685] tracking-wider uppercase block">
                EN PROCESO DE CARGA
              </span>
              <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center">
                <Layers className="w-4 h-4 text-[#0052cc]" />
              </div>
            </div>

            <div className="flex items-baseline gap-2 pt-1 font-sans">
              <span className="text-5xl font-extrabold text-[#051a3e] tracking-tighter">
                {String(vehiculosEnCarga).padStart(2, '0')}
              </span>
            </div>
          </div>
          <div className="mt-4 text-[11px] text-[#434654] font-bold">
            4 muelles disponibles en patio
          </div>
        </div>

        {/* KPI 3: TIEMPO PROMEDIO CD WITH AMBER BADGE */}
        <div className="bg-white border border-[#c3c6d6] rounded-xl p-6 shadow-xs relative overflow-hidden flex flex-col justify-between transition-all hover:shadow-sm">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-[12px] font-extrabold text-[#737685] tracking-wider uppercase block">
                TIEMPO PROMEDIO CD
              </span>
              <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center">
                <Clock className="w-4 h-4 text-[#0052cc]" />
              </div>
            </div>

            <div className="flex items-baseline gap-2 pt-1 font-sans">
              <span className="text-5xl font-extrabold text-[#003d9b] tracking-tighter">
                01:42 h
              </span>
            </div>
          </div>
          
          <div className="flex items-center justify-between gap-2 mt-4">
            <span className="text-xs text-slate-500 font-bold">Meta: 01:30h</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-[#fef3c7] text-amber-700 border border-[#fde68a] uppercase animate-pulse">
              Exceso actual: +12m
            </span>
          </div>
        </div>

      </div>

      {/* 3. Filter Controls & Detailed Table Container */}
      <div className="bg-white border border-[#c3c6d6] rounded-xl shadow-xs overflow-hidden">
        
        {/* Table Header Section with Pill Controls */}
        <div className="px-6 py-5 border-b border-slate-100 bg-[#fafbfe] flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <h3 className="text-md font-extrabold uppercase tracking-wider text-[#051a3e]">
              Ciclo Detallado de Unidades
            </h3>
            <span className="text-[9px] font-extrabold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full uppercase tracking-widest animate-pulse">
              En Vivo
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative w-48">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar placa/ruta..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-[#c3c6d6] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#051a3e] outline-none font-medium focus:border-blue-500 focus:ring-1 focus:ring-blue-200 transition-all"
              />
            </div>

            {/* Selector Pills exactly matching layout of the screenshot */}
            <div className="bg-[#f1f3f9] p-1 rounded-lg flex items-center border border-[#e2e8f0]">
              {(['Todos', 'En Carga', 'Completados'] as const).map((tab) => {
                const isActive = filterTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => handleTabChange(tab)}
                    className={`px-3 py-1.5 rounded-md text-xs font-extrabold uppercase tracking-wide cursor-pointer transition-all ${
                      isActive 
                        ? 'bg-white text-[#0052cc] shadow-xs border border-transparent' 
                        : 'text-[#5e6378] hover:text-[#0052cc]'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Real Dynamic Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#fafbfe] text-[10px] font-extrabold text-[#737685] uppercase tracking-widest border-b border-slate-100">
                <th className="py-4 px-4 font-extrabold">TRANSPORTISTA</th>
                <th className="py-4 px-4 font-extrabold">PLACA</th>
                <th className="py-4 px-4 font-extrabold">RUTA</th>
                <th className="py-4 px-4 font-extrabold text-center">HORA CITA</th>
                <th className="py-4 px-4 font-extrabold text-center">INGRESO</th>
                <th className="py-4 px-4 font-extrabold text-center">INICIO CARGA</th>
                <th className="py-4 px-4 font-extrabold text-center">FIN CARGA</th>
                <th className="py-4 px-4 font-extrabold text-center">SALIDA CD</th>
                <th className="py-4 px-4 font-extrabold text-center">TIEMPO CICLO TOTAL</th>
                <th className="py-4 px-4 font-extrabold text-center">ESTADO</th>
                <th className="py-4 px-6 font-extrabold text-center">BULTOS (C/T)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[#051a3e]">
              {filteredUnits.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-gray-400 font-bold">
                    No se encontraron registros de vehículos correspondientes al filtro activo.
                  </td>
                </tr>
              ) : (
                filteredUnits.map((item) => {
                  // Color codes for Arrival (Ingreso)
                  let ingresoBadgeStyle = "text-emerald-700 bg-emerald-50 border border-emerald-100";
                  if (item.ingresoStatus === 'late') {
                    ingresoBadgeStyle = "text-rose-700 bg-rose-50 border border-rose-100 font-extrabold";
                  }

                  // Fin Carga style
                  let finCargaText = item.finCarga;
                  let finCargaStyle = "text-xs font-mono text-[#434654] text-center";
                  if (item.finCarga === 'Detenido') {
                    finCargaStyle = "text-xs font-extrabold italic text-rose-600 text-center uppercase";
                  } else if (item.finCarga.includes('--')) {
                    finCargaStyle = "text-xs italic text-gray-300 text-center";
                  }

                  // Salida CD style
                  let salidaCDComponent = <span className="text-xs font-mono text-[#434654] font-medium">{item.salidaCD}</span>;
                  if (item.salidaCD === 'Alerta') {
                    salidaCDComponent = (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-rose-100 text-rose-700 border border-rose-200 uppercase animate-pulse">
                        Alerta
                      </span>
                    );
                  } else if (item.salidaCD === 'Pendiente') {
                    salidaCDComponent = <span className="text-xs italic text-gray-400">Pendiente</span>;
                  } else if (item.salidaCD.includes('--')) {
                    salidaCDComponent = <span className="text-xs font-mono text-gray-300">--:--:--</span>;
                  }

                  // Tiempo ciclo style
                  let tiempoCicloText = item.tiempoCicloTotal;
                  let tiempoCicloStyle = "text-xs font-mono font-bold text-slate-800 text-center";
                  if (item.tiempoCicloTotal === 'Pending') {
                    tiempoCicloStyle = "text-xs italic text-gray-400 text-center";
                  }

                  // State pills custom color classes precisely matching screenshot
                  let estadoPill = null;
                  if (item.estado === 'COMPLETADO') {
                    estadoPill = (
                      <span className="inline-flex items-center justify-center px-3 py-1 bg-emerald-50 border border-emerald-250 text-emerald-700 text-[10px] font-extrabold rounded-md uppercase tracking-wide">
                        COMPLETADO
                      </span>
                    );
                  } else if (item.estado === 'INICIADO') {
                    estadoPill = (
                      <span className="inline-flex items-center justify-center px-3 py-1 bg-blue-50 border border-blue-200 text-[#0052cc] text-[10px] font-extrabold rounded-md uppercase">
                        INICIADO
                      </span>
                    );
                  } else if (item.estado === 'TARDE') {
                    estadoPill = (
                      <span className="inline-flex items-center justify-center px-3 py-1 bg-amber-50 border border-amber-200 text-amber-600 text-[10px] font-extrabold rounded-md uppercase">
                        TARDE
                      </span>
                    );
                  } else if (item.estado === 'EXCESO TIEMPO') {
                    estadoPill = (
                      <span className="inline-flex items-center justify-center px-3 py-1 bg-rose-50 border border-rose-250 text-rose-700 text-[10px] font-extrabold rounded-md uppercase tracking-normal animate-pulse">
                        EXCESO TIEMPO
                      </span>
                    );
                  }

                  return (
                    <tr key={item.id} className="hover:bg-[#fcfdfe] transition-all">
                      
                      {/* 1. Transportista */}
                      <td className="py-4 px-4 font-bold text-xs text-[#0F172A] tracking-wide uppercase">
                        {item.transportista}
                      </td>

                      {/* 2. Placa */}
                      <td className="py-3 px-4 font-medium">
                        {formatMockupPlate(item.placa)}
                      </td>

                      {/* 3. Ruta */}
                      <td className="py-4 px-4 font-black text-sm text-[#051a3e] tracking-wide">
                        {item.ruta}
                      </td>

                      {/* 4. Hora Cita */}
                      <td className="py-4 px-4 text-center text-xs font-bold text-slate-500 font-mono">
                        {item.horaCita}
                      </td>

                      {/* 5. Ingreso */}
                      <td className="py-4 px-4 text-center">
                        <span className={`inline-block py-1 px-2.5 rounded-lg text-xs font-mono font-bold leading-none ${ingresoBadgeStyle}`}>
                          {item.ingreso}
                        </span>
                      </td>

                      {/* 6. Inicio Carga */}
                      <td className="py-4 px-4 text-center text-xs font-bold text-slate-700 font-mono">
                        {item.inicioCarga === 'Pendiente' ? (
                          <span className="text-gray-400 font-normal italic">Pendiente</span>
                        ) : (
                          item.inicioCarga
                        )}
                      </td>

                      {/* 7. Fin Carga */}
                      <td className="py-4 px-4 text-center">
                        <span className={finCargaStyle}>
                          {finCargaText}
                        </span>
                      </td>

                      {/* 8. Salida CD */}
                      <td className="py-4 px-4 text-center">
                        {salidaCDComponent}
                      </td>

                      {/* 9. Tiempo Ciclo Total */}
                      <td className="py-4 px-4 text-center">
                        <span className={tiempoCicloStyle}>
                          {tiempoCicloText}
                        </span>
                      </td>

                      {/* 10. Estado */}
                      <td className="py-4 px-4 text-center">
                        {estadoPill}
                      </td>

                      {/* 11. Bultos (C/T) Progress bar */}
                      <td className="py-4 px-6 w-36">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex justify-between items-center text-[10px] font-extrabold text-[#051a3e] font-sans">
                            <span>{item.progressPercent}%</span>
                            <span className="text-gray-400 font-semibold">{item.bultosLoaded}/{item.bultosTotal} bultos</span>
                          </div>
                          <div className="w-full bg-[#e2e8f0] h-2 rounded overflow-hidden relative">
                            {/* If warning or tande, progress bar indicator can change color */}
                            <div 
                              className={`h-full opacity-90 rounded-r transition-all duration-500 ${
                                item.estado === 'EXCESO TIEMPO' 
                                  ? 'bg-rose-500' 
                                  : item.estado === 'TARDE'
                                  ? 'bg-amber-400'
                                  : 'bg-[#0052cc]'
                              }`}
                              style={{ width: `${item.progressPercent}%` }}
                            />
                            {/* Simple overlay warn dot for exactly matching 10% Cajamarca indicator */}
                            {item.id === 'ul-3' && (
                              <div className="absolute left-[10%] top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping" />
                            )}
                          </div>
                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Console status footer */}
        <div className="px-6 py-4 bg-[#fafbfe] border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-2 text-[11px] text-slate-500 font-bold font-mono">
          <span className="tracking-wide">HUB CENTRAL LOGÍSTICO SANTA ANITA - SISTEMA CORE DE CICLO DE VIDA</span>
          <span className="text-emerald-600 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
            CONECTADO A SENSORES IoT DE RAMPA & PESAJE
          </span>
        </div>

      </div>

      {/* 4. Bottom Grid summarizing operational standards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* CD Standards helper guide */}
        <div className="bg-white border border-[#c3c6d6] rounded-xl p-5 space-y-3 shadow-xs">
          <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-500 border-b border-slate-150 pb-2 flex items-center gap-2">
            <span>📊</span> CÓDIGOS DE ALERTA CD SANTA ANITA
          </h4>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg border border-slate-200">
              <span className="font-bold text-rose-700 uppercase">[Detenido]</span>
              <p className="text-gray-500 text-[11px] text-right">Muelle de carga trabado por recuento dispar de inventario.</p>
            </div>
            <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg border border-slate-200">
              <span className="font-bold text-amber-600 uppercase">[Tarde / SLA Out]</span>
              <p className="text-gray-500 text-[11px] text-right">Unidad cruzó el pórtico principal después del límite contractual.</p>
            </div>
          </div>
        </div>

        {/* Operational Statistics */}
        <div className="bg-white border border-[#c3c6d6] rounded-xl p-5 space-y-3 shadow-xs">
          <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-500 border-b border-slate-150 pb-2">
            📊 EFICACIA GLOBAL DEL PORTÓN
          </h4>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 bg-blue-50/50 rounded-lg border border-blue-100">
              <span className="text-2xl font-black text-[#0052cc]">94%</span>
              <span className="text-[10px] text-gray-500 font-bold block uppercase mt-1">Cumplimiento Cita</span>
            </div>
            <div className="p-3 bg-emerald-50/50 rounded-lg border border-emerald-100">
              <span className="text-2xl font-black text-emerald-700">12 min</span>
              <span className="text-[10px] text-gray-500 font-bold block uppercase mt-1">T. Medio Escala</span>
            </div>
            <div className="p-3 bg-rose-50/50 rounded-lg border border-rose-100">
              <span className="text-2xl font-black text-rose-700">2 uni</span>
              <span className="text-[10px] text-gray-500 font-bold block uppercase mt-1">SLA Demorado</span>
            </div>
          </div>
        </div>

      </div>

      {/* 5. Add Record modal - beautifully responsive and full-featured */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-[#cbd5e1] rounded-xl w-full max-w-md shadow-2xl p-6 relative overflow-hidden animate-zoomIn text-xs">
            <button 
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="mb-4">
              <h3 className="text-base font-extrabold text-[#051a3e] flex items-center gap-1.5 uppercase tracking-wide">
                <span>🚛</span> Registrar Nuevo Ciclo de Vida CD
              </h3>
              <p className="text-gray-400 text-[11px] font-medium leading-normal">
                Inserta un registro de arribo de transporte en el portal operativo.
              </p>
            </div>

            <form onSubmit={handleAddRecordSubmit} className="space-y-4">
              
              <div>
                <label className="font-extrabold text-gray-500 block mb-1 uppercase text-[10px]">Nombre del Transportista</label>
                <input
                  type="text"
                  placeholder="Ej: RANSA, DINET, SCHARFF"
                  value={newRecord.transportista}
                  onChange={(e) => setNewRecord({...newRecord, transportista: e.target.value})}
                  className="w-full bg-slate-50 border border-[#cbd5e1] rounded-lg px-3 py-2 font-medium outline-none focus:border-[#0052cc] focus:ring-1 focus:ring-[#0052cc]"
                  required
                />
              </div>

              <div>
                <label className="font-extrabold text-gray-500 block mb-1 uppercase text-[10px]">Placa del Camión</label>
                <input
                  type="text"
                  placeholder="Ej: ABC-1234 or H1K-5542"
                  value={newRecord.placa}
                  onChange={(e) => setNewRecord({...newRecord, placa: e.target.value})}
                  className="w-full bg-slate-50 border border-[#cbd5e1] rounded-lg px-3 py-2 font-mono font-bold uppercase outline-none focus:border-[#0052cc] focus:ring-1 focus:ring-[#0052cc]"
                  maxLength={9}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-extrabold text-gray-500 block mb-1 uppercase text-[10px]">Ruta de Destino</label>
                  <select
                    value={newRecord.ruta}
                    onChange={(e) => setNewRecord({...newRecord, ruta: e.target.value})}
                    className="w-full bg-slate-50 border border-[#cbd5e1] rounded-lg px-3 py-2 font-bold outline-none"
                  >
                    <option value="AREQUIPA">AREQUIPA</option>
                    <option value="CHICLAYO">CHICLAYO</option>
                    <option value="CAJAMARCA">CAJAMARCA</option>
                    <option value="CUSCO">CUSCO</option>
                    <option value="TRUJILLO">TRUJILLO</option>
                    <option value="IQUITOS">IQUITOS</option>
                    <option value="HUANCAYO">HUANCAYO</option>
                  </select>
                </div>

                <div>
                  <label className="font-extrabold text-gray-500 block mb-1 uppercase text-[10px]">Hora programada Cita</label>
                  <input
                    type="text"
                    value={newRecord.horaCita}
                    onChange={(e) => setNewRecord({...newRecord, horaCita: e.target.value})}
                    className="w-full bg-slate-50 border border-[#cbd5e1] rounded-lg px-3 py-2 font-mono font-bold outline-none"
                    placeholder="Ej. 08:30"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-extrabold text-gray-500 block mb-1 uppercase text-[10px]">Bultos Total Carga</label>
                  <input
                    type="number"
                    value={newRecord.bultosTotal}
                    onChange={(e) => setNewRecord({...newRecord, bultosTotal: Number(e.target.value)})}
                    className="w-full bg-slate-50 border border-[#cbd5e1] rounded-lg px-3 py-2 font-bold outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="font-extrabold text-gray-500 block mb-1 uppercase text-[10px]">Estado Inicial</label>
                  <select
                    value={newRecord.estado}
                    onChange={(e) => {
                      const stateVal = e.target.value as any;
                      setNewRecord({
                        ...newRecord, 
                        estado: stateVal,
                        progressPercent: stateVal === 'COMPLETADO' ? 100 : stateVal === 'INICIADO' ? 30 : 0,
                        bultosLoaded: stateVal === 'COMPLETADO' ? newRecord.bultosTotal : 0
                      });
                    }}
                    className="w-full bg-slate-50 border border-[#cbd5e1] rounded-lg px-3 py-2 font-bold outline-none text-[#0052cc]"
                  >
                    <option value="INICIADO">INICIADO</option>
                    <option value="COMPLETADO">COMPLETADO</option>
                    <option value="TARDE">TARDE</option>
                    <option value="EXCESO TIEMPO">EXCESO TIEMPO</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pb-2">
                <div>
                  <label className="font-extrabold text-gray-500 block mb-1 uppercase text-[10px]">Registro de Ingreso</label>
                  <input
                    type="text"
                    value={newRecord.ingreso}
                    onChange={(e) => setNewRecord({...newRecord, ingreso: e.target.value})}
                    className="w-full bg-slate-50 border border-[#cbd5e1] rounded-lg px-3 py-2 font-mono outline-none"
                    placeholder="Ej. 08:15:20"
                  />
                </div>

                <div>
                  <label className="font-extrabold text-gray-500 block mb-1 uppercase text-[10px]">SLA Ingreso</label>
                  <select
                    value={newRecord.ingresoStatus}
                    onChange={(e) => setNewRecord({...newRecord, ingresoStatus: e.target.value as any})}
                    className="w-full bg-slate-50 border border-[#cbd5e1] rounded-lg px-3 py-2 font-bold outline-none text-[#dc2626]"
                  >
                    <option value="on_time">A Tiempo</option>
                    <option value="late">Tarde / Retrasado</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg font-bold text-gray-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-[#003d9b] hover:bg-[#002e75] text-white rounded-lg font-bold cursor-pointer"
                >
                  Registrar Unidad
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
