// @ts-nocheck
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Truck, 
  Search, 
  ChevronRight, 
  Layers, 
  Upload, 
  FileSpreadsheet, 
  X, 
  Check, 
  AlertCircle,
  HelpCircle,
  Hash,
  Info
} from 'lucide-react';
import type { ProveedorInfo } from '../types';

interface PlacaRequest {
  id: string;
  transportista: string;
  placa: string;
  mtc: string;
  largo: string; // m
  alto: string;  // m
  longitud: string; // m
  tipoCamion?: string; // Classified Type e.g., "120", "130"
  estado: 'PENDIENTE' | 'CONFIRMADO';
  fechaSolicitud: string;
  operadorResponsable?: string;
}

interface ProveedoresViewProps {
  proveedores: ProveedorInfo[];
  onToggleStatus: (id: string) => void;
}

export default function ProveedoresView({ proveedores }: ProveedoresViewProps) {
  // 1. Initial requests state
  const [requests, setRequests] = useState<PlacaRequest[]>([
    {
      id: 'req-1',
      transportista: 'RANSA',
      placa: 'F3A-891',
      mtc: 'MTC-998811A',
      largo: '12.50',
      alto: '4.10',
      longitud: '13.20',
      estado: 'PENDIENTE',
      fechaSolicitud: '24/05/2026 14:30'
    },
    {
      id: 'req-2',
      transportista: 'DINET',
      placa: 'C6T-452',
      mtc: 'MTC-453210X',
      largo: '16.40',
      alto: '4.30',
      longitud: '17.00',
      tipoCamion: '130',
      estado: 'CONFIRMADO',
      fechaSolicitud: '24/05/2026 11:15',
      operadorResponsable: 'Ivonne Leon'
    },
    {
      id: 'req-3',
      transportista: 'SCHARFF',
      placa: 'A9B-736',
      mtc: 'MTC-887722P',
      largo: '10.20',
      alto: '3.80',
      longitud: '11.00',
      estado: 'PENDIENTE',
      fechaSolicitud: '25/05/2026 08:45'
    },
    {
      id: 'req-4',
      transportista: 'TRANSMERIDIAN',
      placa: 'D5K-210',
      mtc: 'MTC-112233R',
      largo: '14.10',
      alto: '4.20',
      longitud: '15.00',
      tipoCamion: '120',
      estado: 'CONFIRMADO',
      fechaSolicitud: '25/05/2026 09:30',
      operadorResponsable: 'Ivonne Leon'
    }
  ]);

  // 2. Classifications draft state (local selector overrides per request ID)
  const [classifications, setClassifications] = useState<Record<string, { tipoCamion: string, editManual: boolean }>>({
    'req-1': { tipoCamion: '120', editManual: false },
    'req-3': { tipoCamion: '130', editManual: false }
  });

  // 3. Search and filtering tabs state
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'TODOS' | 'PENDIENTES' | 'CONFIRMADOS'>('TODOS');

  // 4. "Carga Masiva" (Bulk Upload) Modal state
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [excelRows, setExcelRows] = useState([
    { transportista: 'INDUAMERICA', placa: 'Y1B-872', mtc: 'MTC-123445H', largo: '15.20', alto: '4.20', longitud: '16.00' },
    { transportista: 'RANSA', placa: 'A2P-943', mtc: 'MTC-776251M', largo: '12.00', alto: '4.00', longitud: '12.50' },
    { transportista: 'EXPRESO TRUJILLO', placa: 'T8X-112', mtc: 'MTC-998822B', largo: '16.50', alto: '4.35', longitud: '17.20' }
  ]);

  // Handle classification change per row
  const handleClassificationChange = (reqId: string, value: string) => {
    setClassifications(prev => ({
      ...prev,
      [reqId]: { 
        tipoCamion: value, 
        editManual: value === 'OTRO' ? true : prev[reqId]?.editManual || false 
      }
    }));
  };

  // Confirm and set "CONFIRMADO" classification type for the row
  const handleConfirmClassification = (reqId: string, customVal?: string) => {
    const req = requests.find(r => r.id === reqId);
    if (!req) return;

    let finalType = classifications[reqId]?.tipoCamion || '120';
    if (finalType === 'OTRO' && customVal) {
      finalType = customVal;
    }

    if (!finalType.trim()) {
      alert('Debe especificar un Tipo de Camión de clasificación.');
      return;
    }

    // Set confirmed status
    setRequests(prev => prev.map(r => {
      if (r.id === reqId) {
        return {
          ...r,
          estado: 'CONFIRMADO',
          tipoCamion: finalType,
          operadorResponsable: 'Ivonne Leon'
        };
      }
      return r;
    }));

    alert(`Confirmación exitosa: La unidad con placa ${req.placa} ha sido homologada con tipo de camión ${finalType}. El transportista ha recibido el estatus actualizado.`);
  };

  // Process the Bulk load template data
  const handleProcessBulkUpload = () => {
    const nowStr = new Date().toLocaleDateString('es-PE') + ' ' + new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: false });
    
    const newRequests: PlacaRequest[] = excelRows.map((row, idx) => ({
      id: `bulk-${Date.now()}-${idx}`,
      transportista: row.transportista,
      placa: row.placa.toUpperCase().trim(),
      mtc: row.mtc.toUpperCase().trim(),
      largo: row.largo,
      alto: row.alto,
      longitud: row.longitud,
      estado: 'PENDIENTE',
      fechaSolicitud: nowStr
    }));

    // Insert new pending rows to state
    setRequests(prev => [...newRequests, ...prev]);

    // Initialize drop classifications
    newRequests.forEach(req => {
      setClassifications(prev => ({
        ...prev,
        [req.id]: { tipoCamion: '120', editManual: false }
      }));
    });

    setShowBulkModal(false);
    alert(`Carga Masiva completada: Se han importado ${newRequests.length} nuevas solicitudes de placas de forma exitosa.`);
  };

  // Filters requests based on criteria
  const filteredRequests = requests.filter(req => {
    const matchesSearch = 
      req.placa.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.transportista.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.mtc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (req.tipoCamion && req.tipoCamion.toLowerCase().includes(searchQuery.toLowerCase()));

    if (activeTab === 'PENDIENTES') {
      return matchesSearch && req.estado === 'PENDIENTE';
    }
    if (activeTab === 'CONFIRMADOS') {
      return matchesSearch && req.estado === 'CONFIRMADO';
    }
    return matchesSearch;
  });

  // Beautiful render of a Peruvian license plate
  const renderPeruvianLicensePlate = (plate: string) => {
    return (
      <div className="inline-flex flex-col border-2 border-slate-700 bg-amber-400 text-slate-900 rounded-md py-1 px-3 w-28 text-center shadow-xs select-none">
        <div className="text-[7.5px] font-black tracking-widest leading-none border-b border-slate-700/60 pb-0.5 text-center text-slate-800">
          PERU
        </div>
        <div className="text-sm font-extrabold font-mono tracking-wider pt-0.5">
          {plate}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Header with Title and Carga Masiva action trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 border border-[#c3c6d6] rounded-xl shadow-xs">
        <div>
          <span className="text-[#0052cc] text-xs font-bold uppercase tracking-wider block mb-1">
            Módulo de Flota Yard Management • Farmacias Peruanas
          </span>
          <h2 id="view-title" className="text-2xl font-black text-[#051a3e] tracking-tight flex items-center gap-2">
            <Layers className="w-6 h-6 text-[#0052cc]" />
            Gestión de Placas
          </h2>
          <p className="text-gray-500 text-xs mt-0.5">
            Homologación y clasificación técnica de cubicidad (MTC, largo, alto, longitud) enviadas por el transportista.
          </p>
        </div>

        <button 
          onClick={() => setShowBulkModal(true)}
          className="flex items-center gap-2 self-start px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold rounded-lg transition-all shadow-sm cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          Carga Masiva de Placas (.xlsx)
        </button>
      </div>

      {/* Main Board full screen width */}
      <div className="bg-white border border-[#c3c6d6] rounded-xl shadow-xs overflow-hidden">
        
        {/* Table title and search */}
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-[#051a3e] text-sm uppercase tracking-wider">
              Bandeja de Homologación de Unidades Ingresadas
            </h3>
            <p className="text-gray-400 text-xs">
              Muestra las solicitudes enviadas por los transportistas para aprobación y asignación del tipo de camión.
            </p>
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por placa, transportista, MTC..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs outline-none focus:border-[#0052cc] focus:bg-white text-[#051a3e] font-bold"
            />
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex bg-[#fafbfe] px-5 py-3 border-b border-slate-100 gap-1.5">
          {[
            { id: 'TODOS', label: `Todos (${requests.length})` },
            { id: 'PENDIENTES', label: `Pendientes (${requests.filter(r => r.estado === 'PENDIENTE').length})` },
            { id: 'CONFIRMADOS', label: `Confirmados (${requests.filter(r => r.estado === 'CONFIRMADO').length})` }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === tab.id 
                  ? 'bg-[#0052cc] text-white shadow-xs'
                  : 'text-slate-500 hover:text-[#0052cc] hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] text-[#737685] font-extrabold uppercase tracking-widest">
                <th className="py-4 px-5">VEHÍCULO (PLACA)</th>
                <th className="py-4 px-5">TRANSPORTISTA</th>
                <th className="py-4 px-5">REGISTRO MTC</th>
                <th className="py-4 px-5">CUBICIDAD DE LA UNIDAD</th>
                <th className="py-4 px-5 text-center">TIPO DE CAMIÓN ASIGNADO</th>
                <th className="py-4 px-5 text-center">ESTADO</th>
                <th className="py-4 px-5 text-right">ACCIONES</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-[#051a3e]">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-gray-400 font-semibold">
                    No hay registros que coincidan con los filtros aplicados.
                  </td>
                </tr>
              ) : (
                filteredRequests.map(req => {
                  const isPending = req.estado === 'PENDIENTE';
                  const inputState = classifications[req.id] || { tipoCamion: '120', editManual: false };

                  return (
                    <tr key={req.id} className="hover:bg-[#fcfdfe] transition-all">
                      {/* Plate visualizer */}
                      <td className="py-4 px-5">
                        {renderPeruvianLicensePlate(req.placa)}
                        <span className="block text-[10px] text-gray-400 mt-1 font-mono">Solicitado: {req.fechaSolicitud}</span>
                      </td>

                      {/* Transporter */}
                      <td className="py-4 px-5 font-black tracking-wide uppercase">
                        {req.transportista}
                      </td>

                      {/* MTC code with design */}
                      <td className="py-4 px-5">
                        <span className="font-mono bg-slate-100 text-slate-700 py-1 px-2.5 rounded text-xs border border-slate-200">
                          {req.mtc}
                        </span>
                      </td>

                      {/* Measures dimensions */}
                      <td className="py-4 px-5">
                        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/60 font-semibold space-y-1 text-slate-600 leading-tight">
                          <div><span className="text-gray-400">Largo:</span> <strong className="text-slate-800">{req.largo} m</strong></div>
                          <div><span className="text-gray-400">Alto:</span> <strong className="text-slate-800">{req.alto} m</strong></div>
                          <div><span className="text-gray-400">Longitud/Ancho:</span> <strong className="text-slate-800">{req.longitud} m</strong></div>
                        </div>
                      </td>

                      {/* Classified Type Camion Picker / View */}
                      <td className="py-4 px-5 text-center">
                        {isPending ? (
                          <div className="inline-flex flex-col items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg p-2 shadow-2xs">
                            <span className="text-[9px] font-extrabold text-[#737685] uppercase tracking-wider block">Establecer Clasificación:</span>
                            {!inputState.editManual ? (
                              <select
                                value={inputState.tipoCamion}
                                onChange={(e) => handleClassificationChange(req.id, e.target.value)}
                                className="bg-white border border-slate-300 rounded px-2.5 py-1 text-xs font-bold text-[#051a3e] outline-none focus:border-[#0052cc]"
                              >
                                <option value="120">120 (Liviano)</option>
                                <option value="130">130 (Mediano)</option>
                                <option value="140">140 (Semipesado)</option>
                                <option value="150">150 (Tracto pesado)</option>
                                <option value="C3">C3 (Rígido)</option>
                                <option value="T3S3">T3S3 (Semirremolque)</option>
                                <option value="OTRO">Manual...</option>
                              </select>
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  placeholder="Ej: 160"
                                  className="bg-white border border-[#0052cc] rounded px-2 py-0.5 text-center w-16 text-xs font-bold outline-none font-mono"
                                  onChange={(e) => handleClassificationChange(req.id, e.target.value)}
                                />
                                <button 
                                  type="button" 
                                  onClick={() => setClassifications(prev => ({
                                    ...prev,
                                    [req.id]: { tipoCamion: '120', editManual: false }
                                  }))}
                                  className="text-gray-400 hover:text-red-500 font-bold text-sm"
                                  title="Volver"
                                >
                                  ×
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="inline-block px-4 py-1.5 bg-slate-900 border border-slate-700 text-[#38bdf8] font-black text-xs rounded-lg font-mono tracking-widest shadow-2xs">
                            TIPO {req.tipoCamion}
                          </span>
                        )}
                      </td>

                      {/* State Status column */}
                      <td className="py-4 px-5 text-center">
                        {isPending ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-50 text-amber-700 font-extrabold text-[10px] rounded-full border border-amber-200">
                            <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping"></span>
                            PENDIENTE
                          </span>
                        ) : (
                          <div className="flex flex-col items-center justify-center gap-0.5">
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-700 font-extrabold text-[10px] rounded-full border border-emerald-200">
                              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                              CONFIRMADO
                            </span>
                            <span className="text-[9px] text-gray-400 font-semibold italic">Enviado al proveedor</span>
                          </div>
                        )}
                      </td>

                      {/* Confirming actions */}
                      <td className="py-4 px-5 text-right">
                        {isPending ? (
                          <button
                            type="button"
                            onClick={() => handleConfirmClassification(req.id)}
                            className="bg-[#0052cc] hover:bg-[#003d9b] text-white font-extrabold py-2 px-3.5 rounded-lg flex items-center gap-1 ml-auto cursor-pointer shadow-xs transition-colors"
                          >
                            <span>Confirmar Clasificación</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        ) : (
                          <div className="text-gray-400 font-semibold text-[11px] block pr-3">
                            Homologado por <span className="text-slate-600 block">{req.operadorResponsable}</span> ✓
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info banner */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 text-[10px] text-gray-400 font-semibold flex justify-between">
          <span>Bandeja del sistema sincronizada localmente</span>
          <span>Operador activo: Ivonne Leon</span>
        </div>
      </div>

      {/* 5. Elegant "Carga Masiva" (Bulk Excel) Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 bg-[#0f172a]/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-2xl w-full overflow-hidden animate-scaleIn">
            
            {/* Modal Header */}
            <div className="bg-slate-50 p-5 border-b border-slate-200 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                <h3 className="font-extrabold text-[#051a3e] text-base">
                  Carga Masiva de Solicitudes Placas (.xlsx / .csv)
                </h3>
              </div>
              <button 
                onClick={() => setShowBulkModal(false)}
                className="text-gray-400 hover:text-slate-600 rounded-lg p-1 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4">
              <p className="text-xs text-slate-500 leading-relaxed">
                Este panel simula la interfaz de importación por lote. A continuación se presenta la lectura simulada de 3 patentes enviadas por transportistas. Al hacer clic en <strong>Procesar Importación</strong> se agregarán a su bandeja de pendientes.
              </p>

              {/* Template Spreadsheet Preview Container */}
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="bg-[#f1f5f9] p-3 text-[10px] font-black uppercase text-slate-500 tracking-wider flex justify-between">
                  <span>Previsualización de Excel Cargado</span>
                  <span className="text-emerald-700 font-extrabold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                    Excel validado con éxito
                  </span>
                </div>

                <div className="overflow-x-auto text-[11px] font-mono">
                  <table className="w-full text-left bg-white">
                    <thead className="bg-slate-50 text-slate-400 text-[9px] border-b border-slate-200">
                      <tr>
                        <th className="p-2.5">TRANSPORTISTA</th>
                        <th className="p-2.5">PLACA</th>
                        <th className="p-2.5">REGISTRO MTC</th>
                        <th className="p-2.5 text-center">LARGO (m)</th>
                        <th className="p-2.5 text-center">ALTO (m)</th>
                        <th className="p-2.5 text-center">ANCHO / LONG (m)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {excelRows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50">
                          <td className="p-2.5 font-bold text-slate-900">{row.transportista}</td>
                          <td className="p-2.5 font-bold text-slate-900">{row.placa}</td>
                          <td className="p-2.5">{row.mtc}</td>
                          <td className="p-2.5 text-center">{row.largo}</td>
                          <td className="p-2.5 text-center">{row.alto}</td>
                          <td className="p-2.5 text-center">{row.longitud}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Guide box */}
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800 flex gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <p className="leading-normal">
                  Los registros entrantes se guardarán automáticamente en estado <strong className="underline">PENDIENTE</strong>. Usted como supervisor de Farmacias Peruanas podrá asignarles los tipos de camión correspondientes (120, 130, etc.) en la bandeja principal de control.
                </p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowBulkModal(false)}
                className="px-4 py-2 border border-slate-200 hover:border-slate-300 rounded-lg text-slate-700 font-bold text-xs transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleProcessBulkUpload}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                Procesar Importación
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
