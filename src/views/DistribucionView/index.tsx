// @ts-nocheck
﻿/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  FileText, 
  Plus, 
  Upload, 
  Trash2, 
  FolderOpen, 
  Sparkles, 
  Users, 
  MapPin, 
  X,
  HelpCircle,
  Clock,
  Compass,
  Database
} from 'lucide-react';

import { 
  INITIAL_SCHEDULE_ITEMS, 
  INITIAL_RESUMEN_ITEMS, 
  INITIAL_PROVEEDORES, 
  INITIAL_RUTAS 
} from './mockData';

import type {
  ScheduleItem,
  ResumenItem,
  ProveedorInfo,
  RutaItem,
  ActiveView,
  SubViewFilter
} from './types';

import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardView from './components/DashboardView';
import ProgramacionView from './components/ProgramacionView';
import RutasView from './components/RutasView';
import ProveedoresView from './components/ProveedoresView';
import PersonalView from './components/PersonalView';
import ReportesView from './components/ReportesView';

export default function DistribucionView() {
  // Operational View Switcing states
  const [activeView, setActiveView] = useState<ActiveView>('programacion');
  const [activeSubFilter, setActiveSubFilter] = useState<SubViewFilter>('envios');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Primary reactive operational datasets state
  const [scheduleItems, setScheduleItems] = useState<ScheduleItem[]>(INITIAL_SCHEDULE_ITEMS);
  const [resumenItems, setResumenItems] = useState<ResumenItem[]>(INITIAL_RESUMEN_ITEMS);
  const [proveedores, setProveedores] = useState<ProveedorInfo[]>(INITIAL_PROVEEDORES);
  const [rutas, setRutas] = useState<RutaItem[]>(INITIAL_RUTAS);

  // States for interactive overlay Modals
  const [showNuevaSolicitudModal, setShowNuevaSolicitudModal] = useState<boolean>(false);
  const [showNuevaCargaModal, setShowNuevaCargaModal] = useState<boolean>(false);
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);

  // Setting States for Ajustes
  const [slaLimitInMins, setSlaLimitInMins] = useState<number>(15);
  const [gpsUpdateIntervalSecs, setGpsUpdateIntervalSecs] = useState<number>(5);
  const [yardManagerName, setYardManagerName] = useState<string>('Ivonne Leon');

  // Modal 1 Form state: Nueva Solicitud (Active Request contract creation)
  const [solicitudForm, setSolicitudForm] = useState({
    proveedor: 'RANSA',
    ruta: 'Cusco',
    codRuta: '3001',
    horaCita: '12:00',
    bultos: 1500,
    volumen: '90mÂ³',
    origen: 'STA'
  });

  // Modal 2 Form state: Nueva Carga (Direct shipment layout expansion)
  const [cargaForm, setCargaForm] = useState({
    proveedor: 'Corp. Huayraz',
    ruta: 'Arequipa',
    codRuta: '3005',
    horaCita: '15:30',
    bultos: 2000,
    volumen: '105mÂ³',
    origen: 'PN',
    unidad: '120mÂ³'
  });

  // Drag and drop simulator file uploads
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [simulatedFileName, setSimulatedFileName] = useState<string>('');

  // Business CRUD modifications
  const handleNuevaSolicitudSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newSchedule: ScheduleItem = {
      id: `row-${Date.now()}`,
      proveedor: solicitudForm.proveedor,
      codRuta: solicitudForm.codRuta,
      ruta: solicitudForm.ruta,
      horaCita: solicitudForm.horaCita,
      bultosSimulados: Number(solicitudForm.bultos),
      volumenSimulado: solicitudForm.volumen,
      origen: solicitudForm.origen,
      unidadSolicitada: solicitudForm.volumen,
      confirmacionProveedor: 'Pendiente',
      status: 'Pendiente',
      subrutas: []
    };

    const newResumen: ResumenItem = {
      id: `res-${Date.now()}`,
      proveedor: solicitudForm.proveedor.toUpperCase(),
      nombreRuta: solicitudForm.ruta.toUpperCase(),
      horaCita: solicitudForm.horaCita,
      bultosTotal: Number(solicitudForm.bultos),
      pesoProgramado: Number(solicitudForm.bultos) * 4.5,
      volumenM3: Number(solicitudForm.bultos) * 0.045,
      utSolicitada: `UT ${solicitudForm.volumen}`,
      t1Solicitados: 1
    };

    setScheduleItems([newSchedule, ...scheduleItems]);
    setResumenItems([newResumen, ...resumenItems]);
    setShowNuevaSolicitudModal(false);
    setActiveView('programacion');
    alert(`Contrato de flete creado. Solicitud enviada exitosamente a la cola de ${solicitudForm.proveedor}.`);
  };

  const handleNuevaCargaSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newSchedule: ScheduleItem = {
      id: `row-${Date.now()}`,
      proveedor: cargaForm.proveedor,
      codRuta: cargaForm.codRuta,
      ruta: cargaForm.ruta,
      horaCita: cargaForm.horaCita,
      bultosSimulados: Number(cargaForm.bultos),
      volumenSimulado: cargaForm.volumen,
      origen: cargaForm.origen,
      unidadSolicitada: cargaForm.unidad,
      confirmacionProveedor: `CONF-${Math.floor(100 + Math.random() * 900)}`,
      status: 'Confirmado',
      subrutas: [
        {
          cdCarga: 'CD Santa Anita',
          numCarga: `otm-${Math.floor(100 + Math.random() * 900)}`,
          codRuta: cargaForm.codRuta,
          subruta: cargaForm.ruta,
          bultos: Number(cargaForm.bultos),
          volumen: Number(cargaForm.bultos) * 0.5
        }
      ]
    };

    const newResumen: ResumenItem = {
      id: `res-${Date.now()}`,
      proveedor: cargaForm.proveedor.toUpperCase(),
      nombreRuta: cargaForm.ruta.toUpperCase(),
      horaCita: cargaForm.horaCita,
      bultosTotal: Number(cargaForm.bultos),
      pesoProgramado: Number(cargaForm.bultos) * 4.5,
      volumenM3: Number(cargaForm.bultos) * 0.045,
      utSolicitada: `UT ${cargaForm.unidad}`,
      t1Solicitados: 1
    };

    setScheduleItems([newSchedule, ...scheduleItems]);
    setResumenItems([newResumen, ...resumenItems]);
    setShowNuevaCargaModal(false);
    alert(`Flete e ingreso programados directamente para Cusco/Arequipa.`);
  };

  const handleDeleteScheduleItem = (id: string) => {
    setScheduleItems(scheduleItems.filter(item => item.id !== id));
  };

  const handleToggleProveedorStatus = (id: string) => {
    setProveedores(proveedores.map(p => {
      if (p.id === id) {
        const newStatus = p.status === 'Activo' ? 'Inactivo' : 'Activo';
        return { ...p, status: newStatus as 'Activo' | 'Inactivo' };
      }
      return p;
    }));
  };

  // Drag & drop simulation trigger load
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      setSimulatedFileName(file.name);
      triggerSimulatedBulkParse(file.name);
    }
  };

  const handleManualFileSelect = () => {
    const mockFiles = [
      'Cuadro_Consolidacion_Fletes_Norte.xlsx',
      'STA_Cargas_Diarias_20260524.csv',
      'Despacho_Maestro_Consolidados_Arequipa.json'
    ];
    const picked = mockFiles[Math.floor(Math.random() * mockFiles.length)];
    setSimulatedFileName(picked);
    triggerSimulatedBulkParse(picked);
  };

  const triggerSimulatedBulkParse = (filename: string) => {
    setTimeout(() => {
      // Create 2 simulated items
      const item1: ScheduleItem = {
        id: `row-bulk-1`,
        proveedor: 'INDUAMERICA',
        codRuta: '3200',
        ruta: 'Chimbote',
        horaCita: '10:30',
        bultosSimulados: 1650,
        volumenSimulado: '75mÂ³',
        origen: 'STA',
        unidadSolicitada: '80mÂ³',
        confirmacionProveedor: 'CZF 290',
        status: 'Confirmado',
        subrutas: [
          {
            cdCarga: 'CD Santa Anita',
            numCarga: 'otm108',
            codRuta: '3200',
            subruta: 'Chimbote Centro',
            bultos: 1650,
            volumen: 1210
          }
        ]
      };

      const item2: ScheduleItem = {
        id: `row-bulk-2`,
        proveedor: 'Corp. Lely',
        codRuta: '3077',
        ruta: 'Chincha',
        horaCita: '13:00',
        bultosSimulados: 1952,
        volumenSimulado: '87mÂ³',
        origen: 'PN',
        unidadSolicitada: '100mÂ³',
        confirmacionProveedor: 'AGH 490',
        status: 'Confirmado',
        subrutas: []
      };

      setScheduleItems([item1, item2, ...scheduleItems]);
      setShowUploadModal(false);
      setSimulatedFileName('');
      alert(`Â¡Archivo '${filename}' decodificado con Ã©xito!\nSe han integrado 2 nuevos despachos programados en el grid de la plataforma.`);
    }, 1200);
  };

  return (
    <div className="flex min-h-screen bg-[#f4f5f7]">
      {/* 1. Sidebar Left Control Panel navigation */}
      <Sidebar 
        activeView={activeView} 
        setActiveView={setActiveView} 
      />

      {/* 2. Main content viewport section */}
      <div className="flex-1 ml-64 flex flex-col min-w-0">
        
        {/* Nav header top */}
        <Header 
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          activeSubFilter={activeSubFilter}
          setActiveSubFilter={setActiveSubFilter}
        />

        {/* Dynamic Inner Body workspace depending on view */}
        <main className="flex-1 overflow-y-auto custom-scrollbar p-8">
          
          {activeView === 'dashboard' && (
            <DashboardView 
              scheduleItems={scheduleItems}
              proveedores={proveedores}
              onSwitchToProgramming={() => setActiveView('programacion')}
            />
          )}

          {activeView === 'programacion' && (
            <ProgramacionView 
              scheduleItems={scheduleItems}
              resumenItems={resumenItems}
              onNuevaCargaClick={() => setShowNuevaCargaModal(true)}
              onUploadFileClick={() => setShowUploadModal(true)}
              onDeleteItem={handleDeleteScheduleItem}
              searchQuery={searchQuery}
            />
          )}

          {activeView === 'rutas' && (
            <RutasView rutas={rutas} />
          )}

          {activeView === 'proveedores' && (
            <ProveedoresView 
              proveedores={proveedores}
              onToggleStatus={handleToggleProveedorStatus}
            />
          )}

          {activeView === 'personal' && (
            <PersonalView />
          )}

          {activeView === 'reportes' && (
            <ReportesView resumenItems={resumenItems} />
          )}

          {activeView === 'ajustes' && (
            <div className="max-w-2xl bg-white border border-[#c3c6d6] rounded-xl p-6 shadow-xs space-y-6">
              <div>
                <h3 className="text-xl font-bold text-[#051a3e]">ConfiguraciÃ³n del Patio de Despacho (YMS)</h3>
                <p className="text-gray-500 text-xs">Ajustes operacionales locales para el flujo de CD Santa Anita.</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">Nombre del Operador Autorizado</label>
                  <input 
                    type="text" 
                    value={yardManagerName} 
                    onChange={(e) => setYardManagerName(e.target.value)} 
                    className="w-full bg-[#f1f3ff] border border-[#c3c6d6] rounded-lg px-3 py-2 text-sm outline-none font-medium"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">Margen MÃ¡ximo de Citas SLA (minutos de tolerancia)</label>
                  <input 
                    type="number" 
                    value={slaLimitInMins} 
                    onChange={(e) => setSlaLimitInMins(Number(e.target.value))} 
                    className="w-full bg-[#f1f3ff] border border-[#c3c6d6] rounded-lg px-3 py-2 text-sm outline-none font-medium"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">Frecuencia de ActualizaciÃ³n Satelital GPS (segundos)</label>
                  <select 
                    value={gpsUpdateIntervalSecs} 
                    onChange={(e) => setGpsUpdateIntervalSecs(Number(e.target.value))} 
                    className="w-full bg-[#f1f3ff] border border-[#c3c6d6] rounded-lg px-3 py-2 text-sm outline-none font-medium"
                  >
                    <option value={5}>5 segundos (Tiempo real recomendado)</option>
                    <option value={15}>15 segundos</option>
                    <option value={30}>30 segundos</option>
                    <option value={60}>1 minuto</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2 text-xs">
                <button 
                  onClick={() => {
                    alert('Configuraciones operativas guardadas exitosamente.');
                    setActiveView('programacion');
                  }}
                  className="bg-[#003d9b] hover:bg-[#002e75] text-white px-4 py-2.5 rounded-lg font-bold cursor-pointer"
                >
                  Guardar Cambios
                </button>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* ================= MODAL 1: NUEVA SOLICITUD ================= */}
      {showNuevaSolicitudModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-[#cbd5e1] rounded-xl w-full max-w-md shadow-2xl p-6 relative overflow-hidden animate-zoomIn">
            <button 
              onClick={() => setShowNuevaSolicitudModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="mb-4">
              <h3 className="text-lg font-bold text-[#051a3e] flex items-center gap-1.5">
                <Compass className="w-5 h-5 text-[#003d9b]" />
                Registrar Nueva Solicitud de Flete
              </h3>
              <p className="text-gray-500 text-xs">Crea un contrato tÃ©cnico vinculando transportista y ruta.</p>
            </div>

            <form onSubmit={handleNuevaSolicitudSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-gray-500 block mb-1">Empresa Proveedora Asignada</label>
                <select
                  value={solicitudForm.proveedor}
                  onChange={(e) => setSolicitudForm({...solicitudForm, proveedor: e.target.value})}
                  className="w-full bg-slate-50 border border-[#cbd5e1] rounded-lg px-3 py-2 outline-none focus:border-[#0052cc] focus:ring-1 focus:ring-[#0052cc]"
                >
                  {proveedores.map(prov => (
                    <option key={prov.id} value={prov.nombre}>{prov.nombre}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-gray-500 block mb-1">Ruta de Destino</label>
                  <select
                    value={solicitudForm.ruta}
                    onChange={(e) => {
                      const selected = rutas.find(r => r.destino.includes(e.target.value));
                      setSolicitudForm({
                        ...solicitudForm, 
                        ruta: e.target.value,
                        codRuta: selected ? selected.codRuta : '3001'
                      });
                    }}
                    className="w-full bg-slate-50 border border-[#cbd5e1] rounded-lg px-3 py-2 outline-none focus:border-[#0052cc]"
                  >
                    <option value="Cusco">Cusco</option>
                    <option value="Arequipa">Arequipa</option>
                    <option value="Trujillo">Trujillo</option>
                    <option value="Iquitos">Iquitos</option>
                    <option value="Huancayo">Huancayo</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-gray-500 block mb-1">CÃ³digo de Ruta</label>
                  <input
                    type="text"
                    disabled
                    value={solicitudForm.codRuta}
                    className="w-full bg-slate-100 border border-[#cbd5e1] rounded-lg px-3 py-2 outline-none text-gray-400 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-gray-500 block mb-1">Hora Cita (24h)</label>
                  <input
                    type="text"
                    value={solicitudForm.horaCita}
                    onChange={(e) => setSolicitudForm({...solicitudForm, horaCita: e.target.value})}
                    className="w-full bg-slate-50 border border-[#cbd5e1] rounded-lg px-3 py-2 outline-none font-mono"
                    placeholder="Ej. 14:00"
                    required
                  />
                </div>

                <div>
                  <label className="font-semibold text-gray-500 block mb-1">Bultos Simulados</label>
                  <input
                    type="number"
                    value={solicitudForm.bultos}
                    onChange={(e) => setSolicitudForm({...solicitudForm, bultos: Number(e.target.value)})}
                    className="w-full bg-slate-50 border border-[#cbd5e1] rounded-lg px-3 py-2 outline-none"
                    placeholder="Ej. 1800"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-gray-500 block mb-1">Volumen Solicitado (mÂ³)</label>
                  <input
                    type="text"
                    value={solicitudForm.volumen}
                    onChange={(e) => setSolicitudForm({...solicitudForm, volumen: e.target.value})}
                    className="w-full bg-slate-50 border border-[#cbd5e1] rounded-lg px-3 py-2 outline-none font-mono"
                    placeholder="Ej. 110mÂ³"
                    required
                  />
                </div>

                <div>
                  <label className="font-semibold text-gray-500 block mb-1">Origen de Despacho</label>
                  <select
                    value={solicitudForm.origen}
                    onChange={(e) => setSolicitudForm({...solicitudForm, origen: e.target.value})}
                    className="w-full bg-slate-50 border border-[#cbd5e1] rounded-lg px-3 py-2 outline-none"
                  >
                    <option value="STA">CD Santa Anita (STA)</option>
                    <option value="PN">CD Planta Norte (PN)</option>
                    <option value="HUB LIMA">HUB LIMA</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                <button 
                  type="button" 
                  onClick={() => setShowNuevaSolicitudModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg font-bold text-gray-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-[#003d9b] hover:bg-[#002e75] text-white rounded-lg font-bold cursor-pointer"
                >
                  Registrar Contrato
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL 2: NUEVA CARGA DIRECTA ================= */}
      {showNuevaCargaModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-[#cbd5e1] rounded-xl w-full max-w-md shadow-2xl p-6 relative overflow-hidden animate-zoomIn">
            <button 
              onClick={() => setShowNuevaCargaModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="mb-4">
              <h3 className="text-lg font-bold text-[#051a3e] flex items-center gap-1.5">
                <Plus className="w-5 h-5 text-[#003d9b]" />
                AsignaciÃ³n de Nueva Carga Directa
              </h3>
              <p className="text-gray-500 text-xs">Inserta un despacho directamente en el panel sin sub-rutas.</p>
            </div>

            <form onSubmit={handleNuevaCargaSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-gray-500 block mb-1">Proveedor de Transportes</label>
                <select
                  value={cargaForm.proveedor}
                  onChange={(e) => setCargaForm({...cargaForm, proveedor: e.target.value})}
                  className="w-full bg-slate-50 border border-[#cbd5e1] rounded-lg px-3 py-2 outline-none focus:border-[#0052cc]"
                >
                  {proveedores.map(prov => (
                    <option key={prov.id} value={prov.nombre}>{prov.nombre}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-gray-500 block mb-1">Ruta Destino</label>
                  <select
                    value={cargaForm.ruta}
                    onChange={(e) => {
                      const selected = rutas.find(r => r.destino.includes(e.target.value));
                      setCargaForm({
                        ...cargaForm, 
                        ruta: e.target.value,
                        codRuta: selected ? selected.codRuta : '3005'
                      });
                    }}
                    className="w-full bg-slate-50 border border-[#cbd5e1] rounded-lg px-3 py-2 outline-none focus:border-[#0052cc]"
                  >
                    <option value="Cusco">Cusco</option>
                    <option value="Arequipa">Arequipa</option>
                    <option value="Trujillo">Trujillo</option>
                    <option value="Iquitos">Iquitos</option>
                    <option value="Huancayo">Huancayo</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-gray-500 block mb-1">CÃ³digo Georuta</label>
                  <input
                    type="text"
                    disabled
                    value={cargaForm.codRuta}
                    className="w-full bg-slate-100 border border-[#cbd5e1] rounded-lg px-3 py-2 outline-none text-gray-400 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-gray-500 block mb-1">Hora Cita</label>
                  <input
                    type="text"
                    value={cargaForm.horaCita}
                    onChange={(e) => setCargaForm({...cargaForm, horaCita: e.target.value})}
                    className="w-full bg-slate-50 border border-[#cbd5e1] rounded-lg px-3 py-2 outline-none font-mono"
                    placeholder="Ej. 16:30"
                    required
                  />
                </div>

                <div>
                  <label className="font-semibold text-gray-500 block mb-1">Bultos de Entrada</label>
                  <input
                    type="number"
                    value={cargaForm.bultos}
                    onChange={(e) => setCargaForm({...cargaForm, bultos: Number(e.target.value)})}
                    className="w-full bg-slate-50 border border-[#cbd5e1] rounded-lg px-3 py-2 outline-none"
                    placeholder="Ej. 1200"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-gray-500 block mb-1">Volumen mÂ³</label>
                  <input
                    type="text"
                    value={cargaForm.volumen}
                    onChange={(e) => setCargaForm({...cargaForm, volumen: e.target.value})}
                    className="w-full bg-slate-50 border border-[#cbd5e1] rounded-lg px-3 py-2 outline-none font-mono"
                    placeholder="Ej. 80mÂ³"
                    required
                  />
                </div>

                <div>
                  <label className="font-semibold text-gray-500 block mb-1">Unidad Tipo Requerida</label>
                  <select
                    value={cargaForm.unidad}
                    onChange={(e) => setCargaForm({...cargaForm, unidad: e.target.value})}
                    className="w-full bg-slate-50 border border-[#cbd5e1] rounded-lg px-3 py-2 outline-none"
                  >
                    <option value="50mÂ³">Compacto FurgÃ³n (50mÂ³)</option>
                    <option value="100mÂ³">UT EstÃ¡ndar (100mÂ³)</option>
                    <option value="120mÂ³">Tracto T1 (120mÂ³)</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                <button 
                  type="button" 
                  onClick={() => setShowNuevaCargaModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg font-bold text-gray-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-[#003d9b] hover:bg-[#002e75] text-white rounded-lg font-bold cursor-pointer"
                >
                  Confirmar ProgramaciÃ³n
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL 3: CARGAR ARCHIVO ================= */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-[#cbd5e1] rounded-xl w-full max-w-lg shadow-2xl p-6 relative overflow-hidden animate-zoomIn">
            <button 
              onClick={() => setShowUploadModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="mb-4">
              <h3 className="text-lg font-bold text-[#051a3e] flex items-center gap-1.5">
                <Upload className="w-5 h-5 text-[#003d9b]" />
                SincronizaciÃ³n de Archivos Generados
              </h3>
              <p className="text-gray-500 text-xs">Soporta cargas masivas de fletes en formato CSV, JSON, o XLS de la programaciÃ³n maestra.</p>
            </div>

            {/* Simulated drag drag box */}
            <div 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-3 border-dashed rounded-xl p-8 text-center flex flex-col items-center justify-center gap-3 transition-colors ${
                isDragging 
                  ? 'border-[#0052cc] bg-[#f1f3ff]' 
                  : 'border-[#c3c6d6] hover:border-[#0052cc] bg-slate-50'
              }`}
            >
              <FolderOpen className="w-12 h-12 text-[#737685] animate-bounce" />
              
              {simulatedFileName ? (
                <div className="space-y-1">
                  <p className="text-sm font-bold text-emerald-700">Archivo detectado con Ã©xito</p>
                  <p className="text-xs font-mono text-[#051a3e]">{simulatedFileName}</p>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#051a3e]">Arrastre y suelte su archivo planilla aquÃ­</p>
                  <p className="text-xs text-gray-400">o haga clic para simular una carga manual en el navegador</p>
                </div>
              )}

              <button
                onClick={handleManualFileSelect}
                type="button"
                className="mt-2 bg-[#003d9b] hover:bg-[#002e75] text-white py-2 px-5 rounded-lg text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                Simular SelecciÃ³n de Archivo
              </button>
            </div>

            <div className="mt-4 p-3 bg-[#e1e8ff] border border-[#cbd5e1] rounded-lg text-[11px] text-gray-600 space-y-1">
              <p className="font-bold text-[#003d9b]">Consejo de Operador:</p>
              <p>Puedes simular la carga haciendo clic en el botÃ³n superior. La plataforma aÃ±adirÃ¡ automÃ¡ticamente fletes consolidados en los destinos Trujillo y Chincha.</p>
            </div>
            
            <div className="pt-4 border-t border-slate-100 flex justify-end gap-2 mt-4 text-xs">
              <button 
                onClick={() => setShowUploadModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg font-bold text-gray-700 hover:bg-slate-50 cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

