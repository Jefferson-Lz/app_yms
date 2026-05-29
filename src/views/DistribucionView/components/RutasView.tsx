// @ts-nocheck
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  MapPin, 
  Navigation, 
  Compass, 
  Activity, 
  ShieldCheck, 
  Clock, 
  AlertTriangle,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import type { RutaItem } from '../types';

interface RutasViewProps {
  rutas: RutaItem[];
}

export default function RutasView({ rutas }: RutasViewProps) {
  const [selectedRuta, setSelectedRuta] = useState<RutaItem | null>(rutas[0]);
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#051a3e] tracking-tight">Geolocalización de Rutas Consolidadas</h2>
        <p className="text-gray-500 text-sm">Monitoreo de andenes secundarios, distancias críticas y unidades en tránsito nacional.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive SVG Routing Map Panel */}
        <div className="lg:col-span-2 bg-slate-900 border border-[#c3c6d6] rounded-xl p-5 text-white flex flex-col justify-between shadow-xs">
          <div className="flex justify-between items-center pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-indigo-400 animate-spin" />
              <span className="font-semibold text-xs uppercase tracking-wider text-slate-400">Patrón de Distribución Nacional (STA Center)</span>
            </div>
            
            <div className="flex gap-2 text-xs">
              <button 
                onClick={() => setZoomLevel(prev => Math.min(prev + 0.2, 1.6))}
                className="p-1 px-2.5 bg-slate-800 rounded border border-slate-700 hover:bg-slate-700 text-slate-300"
                title="Acercar"
              >
                <ZoomIn className="w-4 h-4 inline" />
              </button>
              <button 
                onClick={() => setZoomLevel(prev => Math.max(prev - 0.2, 0.8))}
                className="p-1 px-2.5 bg-slate-800 rounded border border-slate-700 hover:bg-slate-700 text-slate-300"
                title="Alejar"
              >
                <ZoomOut className="w-4 h-4 inline" />
              </button>
              <button 
                onClick={() => setZoomLevel(1)}
                className="p-1 px-2.5 bg-slate-800 rounded border border-slate-700 hover:bg-slate-700 text-slate-300"
              >
                Reset
              </button>
            </div>
          </div>

          {/* SVG Map Container */}
          <div className="relative bg-slate-950 rounded-lg h-[380px] my-4 border border-slate-800 overflow-hidden flex items-center justify-center">
            
            {/* Render Map lines and coordinates dynamically adjusted by zoom Level */}
            <div 
              className="absolute inset-0 transition-transform duration-300 flex items-center justify-center"
              style={{ transform: `scale(${zoomLevel})` }}
            >
              {/* Virtualized SVG Network */}
              <svg className="w-[500px] h-[350px]" viewBox="0 0 500 350" xmlns="http://www.w3.org/2000/svg">
                {/* Grid guidelines */}
                <defs>
                  <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.5" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />

                {/* Draw roads vectors from Santa Anita (Lima Center 150, 200) */}
                {rutas.map((ruta) => {
                  const isHighlighted = selectedRuta?.id === ruta.id;
                  return (
                    <g key={ruta.id}>
                      {/* Interactive Route path line */}
                      <path
                        d={`M 150 200 Q ${ (150 + ruta.coordenadasSvg.x) / 2 } ${ (200 + ruta.coordenadasSvg.y) / 2 - 40 } ${ruta.coordenadasSvg.x} ${ruta.coordenadasSvg.y}`}
                        fill="none"
                        stroke={isHighlighted ? '#6366f1' : '#334155'}
                        strokeWidth={isHighlighted ? 4 : 2}
                        strokeDasharray={ruta.id === 'ruta-4' ? '5,5' : 'none'}
                        className="transition-all duration-300"
                      />
                      
                      {/* Simulated vehicles moving in route */}
                      {ruta.unidadesEnTransito > 0 && (
                        <circle 
                          cx={(150 + (ruta.coordenadasSvg.x - 150) * 0.6)} 
                          cy={(200 + (ruta.coordenadasSvg.y - 200) * 0.6 - 15)} 
                          r="5" 
                          fill={isHighlighted ? '#a5b4fc' : '#475569'}
                          className="animate-pulse"
                        />
                      )}
                    </g>
                  );
                })}

                {/* CD Santa Anita Hub node (Origin Center) */}
                <g transform="translate(150, 200)">
                  <circle r="12" fill="#0052cc" className="animate-ping opacity-25" />
                  <circle r="8" fill="#0052cc" stroke="white" strokeWidth="2" />
                  <text y="-14" textAnchor="middle" fill="#38bdf8" fontSize="10" fontWeight="bold">CD LIMA (STA)</text>
                </g>

                {/* Destiny nodes */}
                {rutas.map((ruta) => {
                  const isCurSelected = selectedRuta?.id === ruta.id;
                  return (
                    <g 
                      key={ruta.id} 
                      transform={`translate(${ruta.coordenadasSvg.x}, ${ruta.coordenadasSvg.y})`}
                      onClick={() => setSelectedRuta(ruta)}
                      className="cursor-pointer group"
                    >
                      <circle r="6" fill={isCurSelected ? '#6366f1' : '#f43f5e'} className="transition-all scale-110" />
                      <circle r="3" fill="white" />
                      <text 
                        y="16" 
                        textAnchor="middle" 
                        fill={isCurSelected ? '#818cf8' : '#cbd5e1'} 
                        fontSize="9" 
                        fontWeight={isCurSelected ? 'bold' : 'normal'}
                      >
                        {ruta.destino.split(' ')[0]}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Float Legend labels */}
            <div className="absolute bottom-3 left-3 bg-slate-900/90 border border-slate-800 p-2.5 rounded text-[10px] space-y-1">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#0052cc]"></span>
                <span className="text-slate-300 font-medium">Centro de Carga Principal (Lima)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                <span className="text-slate-300 font-medium">Sedes Nacionales / Terminales</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-[2px] bg-indigo-500"></span>
                <span className="text-slate-300 font-medium">Ruta Seleccionada Activa</span>
              </div>
            </div>
          </div>
          
          <div className="text-[11px] text-slate-400 text-center text-balance">
            Haga clic en cualquiera de los nodos terminales en el mapa para ver la ficha técnica, tiempo de arribo y andenes secundarios.
          </div>
        </div>

        {/* Detailed Info Card of Selected Route */}
        <div className="bg-white border border-[#c3c6d6] rounded-xl p-5 shadow-xs flex flex-col justify-between">
          {selectedRuta ? (
            <div className="space-y-4">
              <div className="pb-3 border-b border-slate-100 flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-bold text-[#0052cc] bg-[#dae2ff] px-2 py-0.5 rounded-full uppercase">
                    Ruta {selectedRuta.codRuta}
                  </span>
                  <h3 className="text-lg font-bold text-[#051a3e] mt-1">{selectedRuta.destino}</h3>
                </div>
                
                <span className={`text-xs px-2.5 py-1 rounded font-bold ${
                  selectedRuta.gravedadCarga === 'Alta' ? 'bg-red-50 text-red-700 border border-red-200' :
                  selectedRuta.gravedadCarga === 'Media' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                  'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}>
                  Prioridad: {selectedRuta.gravedadCarga}
                </span>
              </div>

              {/* Geo specifications */}
              <div className="space-y-3 py-2 text-sm">
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-gray-400 shrink-0" />
                  <div>
                    <span className="text-xs text-gray-400 block">Origen Central</span>
                    <span className="font-semibold text-[#051a3e]">{selectedRuta.origen}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Navigation className="w-4 h-4 text-gray-400 shrink-0" />
                  <div>
                    <span className="text-xs text-gray-400 block">Distancia Terrestre</span>
                    <span className="font-semibold text-[#051a3e] font-mono">{selectedRuta.distancia}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-gray-400 shrink-0" />
                  <div>
                    <span className="text-xs text-gray-400 block">Tránsito Promedio Estimado</span>
                    <span className="font-semibold text-indigo-900">{selectedRuta.tiempoEstimado}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Activity className="w-4 h-4 text-gray-400 shrink-0" />
                  <div>
                    <span className="text-xs text-gray-400 block">Vehículos en Tránsito</span>
                    <span className="font-bold text-slate-800 text-badge font-mono">{selectedRuta.unidadesEnTransito} camiones</span>
                  </div>
                </div>
              </div>

              {/* Secondary terminal metadata */}
              <div className="bg-[#f1f3ff] p-4 rounded-lg space-y-2.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500 font-semibold uppercase">Andenes Libres en Destino:</span>
                  <span className="font-bold text-[#003d9b] font-mono">{selectedRuta.docksDisponibles} Docks</span>
                </div>
                
                <div className="flex items-center gap-2 text-[10px] text-gray-500">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <p>Autorización de ingreso automatizado vía satélite activa.</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-20 text-gray-400 font-medium">
              Seleccione una ruta en la lista o el mapa para ver la ficha técnica.
            </div>
          )}

          {/* List of alternative routes links */}
          <div className="pt-4 border-t border-slate-100 mt-4 space-y-1.5">
            <h4 className="text-xs font-bold text-gray-500 uppercase">Rutas Registradas en el Sistema:</h4>
            <div className="max-h-[140px] overflow-y-auto custom-scrollbar space-y-1 pr-1">
              {rutas.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setSelectedRuta(r)}
                  className={`w-full text-left text-xs p-2 rounded transition-colors flex justify-between items-center ${
                    selectedRuta?.id === r.id ? 'bg-[#dae2ff] font-bold text-[#003d9b]' : 'hover:bg-slate-50 text-gray-700'
                  }`}
                >
                  <span className="truncate">{r.destino}</span>
                  <span className="font-mono text-[10px] text-gray-400">{r.codRuta}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
