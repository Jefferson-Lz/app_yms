// @ts-nocheck
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  FileText, 
  Scale, 
  CheckCircle2, 
  Calendar,
  AlertCircle,
  Sparkles,
  Calculator,
  ArrowRight
} from 'lucide-react';
import type { ResumenItem } from '../types';

interface ReportesViewProps {
  resumenItems: ResumenItem[];
}

export default function ReportesView({ resumenItems }: ReportesViewProps) {
  const [selectedMetric, setSelectedMetric] = useState<'bultos' | 'peso' | 'volumen'>('volumen');
  
  // Interactive Cargo Optimizer state
  const [bulkWeight, setBulkWeight] = useState<number>(12000);
  const [bulkVolume, setBulkVolume] = useState<number>(75);
  const [optimizedResult, setOptimizedResult] = useState<{
    truckType: string;
    efficiency: number;
    surplusVol: number;
    costEstimate: string;
  } | null>(null);

  // SVG Chart historical data
  const CHARTS_DATA = [
    { name: 'Ene', bultos: 18400, peso: 94000, volumen: 840 },
    { name: 'Feb', bultos: 21100, peso: 110000, volumen: 920 },
    { name: 'Mar', bultos: 23600, peso: 125000, volumen: 1080 },
    { name: 'Abr', bultos: 26000, peso: 139000, volumen: 1150 },
    { name: 'May', bultos: 29303, peso: 154210, volumen: 1296.2 },
    { name: 'Jun', bultos: 32000, peso: 168000, volumen: 1410 }
  ];

  const currentValues = CHARTS_DATA[4]; // Mayo

  // Max bounds for SVG charts scaling
  const maxBultos = Math.max(...CHARTS_DATA.map(d => d.bultos));
  const maxPeso = Math.max(...CHARTS_DATA.map(d => d.peso));
  const maxVolumen = Math.max(...CHARTS_DATA.map(d => d.volumen));

  const handleOptimization = () => {
    // Basic logical mapping of ideal truck structures depending on input:
    // T1 holds up to 150m3 or 25,000kg
    // UT 100 holds up to 100m3 or 18,000kg
    // UT 80 holds up to 80m3 or 14,000kg
    // UT 70 holds up to 70m3 or 10,000kg
    
    let idealTruck = '';
    let maxVol = 0;
    let cost = '';

    if (bulkVolume > 100 || bulkWeight > 18000) {
      idealTruck = 'T1 Solicitado (150 m³ - Alta Capacidad)';
      maxVol = 150;
      cost = 'S/. 1,850.00 PEN';
    } else if (bulkVolume > 80 || bulkWeight > 14000) {
      idealTruck = 'UT 100 m³ (Unidad de Tránsito Mediana)';
      maxVol = 100;
      cost = 'S/. 1,300.00 PEN';
    } else if (bulkVolume > 70 || bulkWeight > 10000) {
      idealTruck = 'UT 80 m³ (Transporte de Línea Regular)';
      maxVol = 80;
      cost = 'S/. 1,110.00 PEN';
    } else {
      idealTruck = 'UT 70 m³ (Compacto Urbano)';
      maxVol = 70;
      cost = 'S/. 850.00 PEN';
    }

    const surplus = maxVol - bulkVolume;
    const effPercent = Math.min(Math.round((bulkVolume / maxVol) * 100), 100);

    setOptimizedResult({
      truckType: idealTruck,
      efficiency: effPercent,
      surplusVol: surplus,
      costEstimate: cost
    });
  };

  const handleDownloadReport = () => {
    alert('Preparando descarga en lote: Reporte_Consolidacion_Fletes_Mayo_YMS.pdf\nGenerando firmas electrónicas...');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#051a3e] tracking-tight">Estadísticas e Informes Operativos</h2>
          <p className="text-gray-500 text-sm">Cruce analítico de fletes validados para la optimización de bodega (Mayo 2026).</p>
        </div>

        <button 
          onClick={handleDownloadReport}
          className="flex items-center gap-2 bg-[#003d9b] hover:bg-[#002e75] text-white px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer shadow-sm transition-all text-center self-start sm:self-auto"
        >
          <FileText className="w-4 h-4" />
          Exportar PDF Consolidado
        </button>
      </div>

      {/* Analytical KPI variance blocks */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-[#c3c6d6] rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-gray-400 font-bold text-[10px] uppercase">Bultos Consolidados (Mayo)</span>
            <div className="text-2xl font-bold text-slate-800 font-mono">29,303</div>
            <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-semibold">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+18.4% vs Mes Anterior</span>
            </div>
          </div>
          <div className="w-10 h-10 bg-[#e9edff] text-[#0052cc] rounded-lg flex items-center justify-center">
            <BarChart3 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-[#c3c6d6] rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-gray-400 font-bold text-[10px] uppercase">Cubicación Despachada (M3)</span>
            <div className="text-2xl font-bold text-indigo-955 font-mono">1,296.20 m³</div>
            <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-semibold">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+11.2% Ocupación Óptima</span>
            </div>
          </div>
          <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center">
            <Scale className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-[#c3c6d6] rounded-xl p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-gray-400 font-bold text-[10px] uppercase">Efectividad de Costos de Bodega</span>
            <div className="text-2xl font-bold text-emerald-700 font-mono">98.2%</div>
            <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Dentro del Presupuesto</span>
            </div>
          </div>
          <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main analytical visual panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* SVG Analytics Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#c3c6d6] p-5 shadow-xs flex flex-col justify-between">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-4">
            <h3 className="font-bold text-[#051a3e] text-sm uppercase tracking-wide">Tendencial Históricas de Carga por Mes</h3>
            
            <div className="flex bg-[#f1f3ff] rounded-md p-0.5 text-xs">
              <button 
                onClick={() => setSelectedMetric('volumen')}
                className={`px-3 py-1 rounded cursor-pointer ${selectedMetric === 'volumen' ? 'bg-white text-[#003d9b] font-bold shadow-2xs' : 'text-[#737685]'}`}
              >
                Volumen m³
              </button>
              <button 
                onClick={() => setSelectedMetric('bultos')}
                className={`px-3 py-1 rounded cursor-pointer ${selectedMetric === 'bultos' ? 'bg-white text-[#003d9b] font-bold shadow-2xs' : 'text-[#737685]'}`}
              >
                Bultos
              </button>
              <button 
                onClick={() => setSelectedMetric('peso')}
                className={`px-3 py-1 rounded cursor-pointer ${selectedMetric === 'peso' ? 'bg-white text-[#003d9b] font-bold shadow-2xs' : 'text-[#737685]'}`}
              >
                Peso (kg)
              </button>
            </div>
          </div>

          {/* Render Vectorial SVG Line chart */}
          <div className="relative h-[240px] w-full flex items-center justify-center">
            
            {/* SVG graph */}
            <svg className="w-full h-full" viewBox="0 0 500 200" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              {/* Guidelines Grid */}
              <line x1="0" y1="20" x2="500" y2="20" stroke="#f1f3ff" strokeWidth="1" />
              <line x1="0" y1="60" x2="500" y2="60" stroke="#f1f3ff" strokeWidth="1" />
              <line x1="0" y1="100" x2="500" y2="100" stroke="#f1f3ff" strokeWidth="1" />
              <line x1="0" y1="140" x2="500" y2="140" stroke="#f1f3ff" strokeWidth="1" />
              <line x1="0" y1="180" x2="500" y2="180" stroke="#cbd5e1" strokeWidth="1.5" />

              {/* Coordinates and curve drawing dynamically calculated */}
              {(() => {
                const points = CHARTS_DATA.map((d, index) => {
                  const x = (index * 500) / (CHARTS_DATA.length - 1);
                  let val = 0;
                  if (selectedMetric === 'volumen') val = (d.volumen / maxVolumen) * 120;
                  else if (selectedMetric === 'bultos') val = (d.bultos / maxBultos) * 120;
                  else val = (d.peso / maxPeso) * 120;
                  
                  // Inverting y axis for SVG coordinates height 180 to 20
                  const y = 170 - val;
                  return { x, y, name: d.name, value: selectedMetric === 'volumen' ? d.volumen : selectedMetric === 'bultos' ? d.bultos : d.peso };
                });

                // Path string
                const dPath = points.reduce((acc, p, idx) => {
                  return acc + `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`;
                }, '');

                return (
                  <g>
                    {/* Fill Area gradient simulation */}
                    <path
                      d={dPath + ` L 500 180 L 0 180 Z`}
                      fill="none"
                      className="text-[#e1e8ff]/30"
                      style={{ fill: 'currentColor' }}
                    />

                    {/* Stroke line */}
                    <path
                      d={dPath}
                      fill="none"
                      stroke="#0052cc"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />

                    {/* Nodes of interaction */}
                    {points.map((p, pidx) => (
                      <g key={pidx} className="group">
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r="5.5"
                          fill="#002e75"
                          stroke="white"
                          strokeWidth="2"
                        />
                        {/* Text values hover display */}
                        <text
                          x={p.x}
                          y={p.y - 12}
                          textAnchor="middle"
                          fill="#0f172a"
                          fontSize="9.5"
                          fontWeight="bold"
                          className="opacity-90 font-mono"
                        >
                          {p.value.toLocaleString(undefined, {maximumFractionDigits: 1})}
                        </text>
                      </g>
                    ))}
                  </g>
                );
              })()}
            </svg>
          </div>

          {/* Month titles */}
          <div className="flex justify-between text-xs text-gray-400 font-semibold px-2 pt-2 border-t border-slate-100">
            {CHARTS_DATA.map((d, index) => (
              <span key={index}>{d.name}</span>
            ))}
          </div>
        </div>

        {/* Interactive cubic loader calculator */}
        <div className="bg-slate-50 border border-[#c3c6d6] rounded-xl p-5 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
              <Calculator className="w-5 h-5 text-[#003d9b]" />
              <h3 className="font-bold text-[#051a3e] text-sm uppercase">Caudal & Cubicación de Bodega</h3>
            </div>
            
            <p className="text-xs text-gray-500">
              Introduzca los parámetros de bultos totales para calcular el camión idóneo del inventario de fletes.
            </p>

            <div className="space-y-3.5">
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                  Peso Estimado Total de la Carga (kg)
                </label>
                <input
                  type="number"
                  value={bulkWeight}
                  onChange={(e) => setBulkWeight(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-white border border-[#c3c6d6] rounded-lg px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-[#c4d2ff]"
                  placeholder="Ej. 12000"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                  Volumen Consolidado (m³)
                </label>
                <input
                  type="number"
                  value={bulkVolume}
                  onChange={(e) => setBulkVolume(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-white border border-[#c3c6d6] rounded-lg px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-[#c4d2ff]"
                  placeholder="Ej. 75"
                />
              </div>

              <button
                onClick={handleOptimization}
                className="w-full mt-2 bg-[#051a3e] hover:bg-slate-900 text-white rounded-lg py-2 text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                Sugerir Unidad Óptima (SLA)
              </button>
            </div>

            {/* Simulated AI suggestion Result drawer */}
            {optimizedResult && (
              <div className="bg-white border border-[#cbd5e1] rounded-lg p-3.5 space-y-2 animate-fadeIn">
                <div className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Resultado de Cubicado Optimizado:</div>
                <div className="text-xs font-bold text-[#051a3e]">{optimizedResult.truckType}</div>
                
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-gray-400">
                    <span>Ocupabilidad Téorica:</span>
                    <span className="font-bold text-gray-600">{optimizedResult.efficiency}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-600 h-full" style={{ width: `${optimizedResult.efficiency}%` }}></div>
                  </div>
                </div>

                <div className="flex justify-between pt-1 border-t border-dashed border-slate-100 text-[10px] text-gray-500">
                  <span>Espacio excedente:</span>
                  <span className="font-semibold">{optimizedResult.surplusVol} m³</span>
                </div>
                <div className="flex justify-between text-[10px] text-gray-500">
                  <span>Presupuesto Estimado:</span>
                  <span className="font-bold text-[#003d9b]">{optimizedResult.costEstimate}</span>
                </div>
              </div>
            )}
          </div>
          
          <div className="text-[11px] text-slate-400 text-center mt-3 flex items-center gap-1 justify-center border-t border-slate-200/50 pt-2.5">
            <Calendar className="w-3.5 h-3.5" />
            <span>Año fiscal actual: 2026 - Concesionaria Santa Anita</span>
          </div>
        </div>
      </div>
    </div>
  );
}
