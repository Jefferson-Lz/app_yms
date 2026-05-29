// @ts-nocheck
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  UserCheck,
  Play,
  CheckCircle2,
  Clock,
  Search,
  RefreshCw,
  Users,
  User,
  Truck,
  HelpCircle,
} from 'lucide-react';
import type { VehicleEntry, StevedoreEntry } from '../types';

interface PersonnelRow {
  id: string;
  type: 'chofer' | 'estiba';
  name: string;
  dni: string;
  plate: string;
  provider: string;
  route?: string;
  estibaStatus?: 'pendiente_estiba' | 'en_estiba' | 'completado_estiba';
  estibaStartTime?: string;
  estibaEndTime?: string;
  accessTime?: string;
}

interface EstibasViewProps {
  vehicles: VehicleEntry[];
  stevedores: StevedoreEntry[];
  onStartPersonal: (id: string, type: 'chofer' | 'estiba') => void;
  onEndPersonal: (id: string, type: 'chofer' | 'estiba') => void;
  onResetPersonal: (id: string, type: 'chofer' | 'estiba') => void;
}

export default function EstibasView({
  vehicles,
  stevedores,
  onStartPersonal,
  onEndPersonal,
  onResetPersonal,
}: EstibasViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | 'esperando' | 'proceso' | 'completado'>('todos');
  const [typeFilter, setTypeFilter] = useState<'todos' | 'chofer' | 'estiba'>('todos');

  // 1. Replicated drivers check-in from access control (v.status === 'autorizado')
  const authorizedVehicles = vehicles.filter((v) => v.status === 'autorizado');

  // 2. Replicated stevedores check-in from access control (s.status === 'autorizado')
  const authorizedStevedores = stevedores.filter((s) => s.status === 'autorizado');

  // Unified Personnel Map
  const personnelList: PersonnelRow[] = [
    ...authorizedVehicles.map((v) => ({
      id: v.id,
      type: 'chofer' as const,
      name: v.driverName,
      dni: v.driverDni,
      plate: v.plate,
      provider: v.provider,
      route: v.route,
      estibaStatus: v.estibaStatus,
      estibaStartTime: v.estibaStartTime,
      estibaEndTime: v.estibaEndTime,
      accessTime: v.authorizedTime || v.timestamp,
    })),
    ...authorizedStevedores.map((s) => ({
      id: s.id,
      type: 'estiba' as const,
      name: s.name,
      dni: s.dni,
      plate: '——', // Pedestrians do not drive a vehicle
      provider: s.provider,
      route: 'Peatonal',
      estibaStatus: s.estibaStatus,
      estibaStartTime: s.estibaStartTime,
      estibaEndTime: s.estibaEndTime,
      accessTime: s.authorizedTime || s.timestamp,
    })),
  ];

  // Map state helper
  const getPersonalStatus = (p: PersonnelRow): 'esperando' | 'proceso' | 'completado' => {
    if (p.estibaStatus === 'en_estiba') return 'proceso';
    if (p.estibaStatus === 'completado_estiba') return 'completado';
    return 'esperando';
  };

  // Filter list
  const filteredList = personnelList.filter((p) => {
    const q = searchQuery.toLowerCase().trim();
    const searchMatch =
      p.name.toLowerCase().includes(q) ||
      p.dni.includes(q) ||
      p.plate.toLowerCase().includes(q) ||
      p.provider.toLowerCase().includes(q);

    const statusMatch =
      statusFilter === 'todos'
        ? true
        : getPersonalStatus(p) === statusFilter;

    const typeMatch =
      typeFilter === 'todos'
        ? true
        : p.type === typeFilter;

    return searchMatch && statusMatch && typeMatch;
  });

  // KPI Calculations
  const waitingCount = personnelList.filter(p => getPersonalStatus(p) === 'esperando').length;
  const inProcessCount = personnelList.filter(p => getPersonalStatus(p) === 'proceso').length;
  const completedCount = personnelList.filter(p => getPersonalStatus(p) === 'completado').length;

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div>
        <h2 className="font-semibold text-2xl text-slate-900 tracking-tight flex items-center gap-2">
          <Users className="w-6 h-6 text-blue-600" />
          Ingreso de Personal (Choferes y Estibas)
        </h2>
        <p className="text-xs text-slate-500 font-medium">
          Confirme el ingreso y salida del personal (choferes y estibadores) previamente validados en el Control de Accesos.
        </p>
      </div>

      {/* KPI Stats Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Replicado</p>
          <p className="text-2xl font-extrabold text-slate-800 mt-1">{personnelList.length}</p>
          <div className="text-[10px] text-slate-500 font-medium mt-1">Validados en Acceso General</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs border-l-4 border-l-amber-500">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider text-amber-600">En Espera de Ingreso</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1">{waitingCount}</p>
          <div className="text-[10px] text-slate-500 font-medium mt-1">Pendiente dar ingreso físico</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs border-l-4 border-l-blue-600">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider text-blue-600">Adentro / En Operaciones</p>
          <p className="text-2xl font-extrabold text-blue-600 mt-1">{inProcessCount}</p>
          <div className="text-[10px] text-slate-500 font-medium mt-1">Trabajando en terminal</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs border-l-4 border-l-emerald-500">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider text-emerald-600 font-semibold">Salidas Registradas</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">{completedCount}</p>
          <div className="text-[10px] text-slate-500 font-medium mt-1">Turno/servicio finalizado</div>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-slate-200 bg-white flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Status Tabs */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit">
              <button
                onClick={() => setStatusFilter('todos')}
                className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                  statusFilter === 'todos'
                    ? 'bg-white text-slate-800 shadow-xs ring-1 ring-slate-155'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Todos ({personnelList.length})
              </button>
              <button
                onClick={() => setStatusFilter('esperando')}
                className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                  statusFilter === 'esperando'
                    ? 'bg-white text-amber-700 shadow-xs ring-1 ring-slate-155'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Espera ({waitingCount})
              </button>
              <button
                onClick={() => setStatusFilter('proceso')}
                className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                  statusFilter === 'proceso'
                    ? 'bg-white text-blue-700 shadow-xs ring-1 ring-slate-155'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Adentro ({inProcessCount})
              </button>
              <button
                onClick={() => setStatusFilter('completado')}
                className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                  statusFilter === 'completado'
                    ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-slate-155'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Salieron ({completedCount})
              </button>
            </div>

            {/* Type Definition drop-filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Filtrar por:</span>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as any)}
                className="bg-slate-50 border border-slate-200 px-2 py-1.5 rounded-lg text-[11px] font-bold text-slate-600 focus:outline-none"
              >
                <option value="todos">PERSONAL COMPLETO</option>
                <option value="chofer">SOLO CHOFERES</option>
                <option value="estiba">SOLO ESTIBADORES</option>
              </select>
            </div>
          </div>

          {/* Inline Search */}
          <div className="relative w-full max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por placa, nombre o DNI..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 border border-slate-200 rounded-lg text-xs placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50/50"
            />
          </div>
        </div>

        {/* Table representation */}
        <div className="overflow-x-auto custom-scrollbar">
          {filteredList.length === 0 ? (
            <div className="p-16 text-center text-slate-400 bg-white space-y-2">
              <Users className="w-12 h-12 stroke-[1.2] text-slate-300 mx-auto" />
              <p className="font-semibold text-slate-900 text-sm">No se encontró personal coincidente</p>
              <p className="text-xs text-slate-500">
                Asegúrese de haber ingresado (autorizado) visitas válidas en "Control de Accesos" primero.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse bg-white">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-widest leading-none">
                  <th className="px-6 py-4">Personal / Documento</th>
                  <th className="px-6 py-4">Definición</th>
                  <th className="px-6 py-4">Placa de Vehículo</th>
                  <th className="px-6 py-4">Proveedor / Empresa</th>
                  <th className="px-6 py-4">Hora Ingreso</th>
                  <th className="px-6 py-4">Hora Salida</th>
                  <th className="px-6 py-4">Estado Interno</th>
                  <th className="px-6 py-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredList.map((p) => {
                  const currentStatus = getPersonalStatus(p);

                  return (
                    <tr key={`${p.type}-${p.id}`} className="hover:bg-slate-50/50 transition-colors text-xs">
                      {/* Name & DNI */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-extrabold text-slate-950 text-[13px]">{p.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono">DNI {p.dni}</span>
                        </div>
                      </td>

                      {/* Definición (Chofer o Estiba) */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        {p.type === 'chofer' ? (
                          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-150 rounded text-[10px] font-bold uppercase tracking-wider">
                            <Truck className="w-3 h-3" />
                            <span>Chofer</span>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-purple-50 text-purple-700 border border-purple-150 rounded text-[10px] font-bold uppercase tracking-wider">
                            <User className="w-3 h-3" />
                            <span>Estiba</span>
                          </div>
                        )}
                      </td>

                      {/* Placa Colocada como columna */}
                      <td className="px-6 py-4 whitespace-nowrap font-mono">
                        {p.plate !== '——' ? (
                          <span className="bg-slate-100 text-slate-800 border border-slate-200 font-mono font-bold px-2 py-1 rounded text-xs select-all">
                            {p.plate}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic font-medium">Peatonal / S.P.</span>
                        )}
                      </td>

                      {/* Provider */}
                      <td className="px-6 py-4 whitespace-nowrap text-slate-700 font-semibold">
                        {p.provider}
                      </td>

                      {/* Hora Ingreso Column */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        {p.estibaStartTime ? (
                          <span className="text-blue-700 font-mono font-bold bg-blue-50 px-2.5 py-1 rounded border border-blue-100">
                            {p.estibaStartTime} hs
                          </span>
                        ) : (
                          <span className="text-slate-400 font-mono italic">Sin ingresar</span>
                        )}
                      </td>

                      {/* Hora Salida Column */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        {p.estibaEndTime ? (
                          <span className="text-rose-600 font-mono font-bold bg-rose-50 px-2.5 py-1 rounded border border-rose-100">
                            {p.estibaEndTime} hs
                          </span>
                        ) : currentStatus === 'proceso' ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600 font-bold bg-emerald-50/50 px-2 py-0.5 rounded border border-emerald-100 text-[10px] uppercase">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                            Adentro
                          </span>
                        ) : (
                          <span className="text-slate-400 font-mono italic">—</span>
                        )}
                      </td>

                      {/* Status badge representation */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        {currentStatus === 'esperando' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 text-[9px] font-black uppercase rounded">
                            Espera
                          </span>
                        ) : currentStatus === 'proceso' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 text-[9px] font-black uppercase rounded animate-pulse">
                            En Planta
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-slate-600 border border-slate-200 text-[9px] font-black uppercase rounded">
                            Terminado
                          </span>
                        )}
                      </td>

                      {/* Confirmación ingreso buttons */}
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex justify-end gap-2">
                          {currentStatus === 'esperando' ? (
                            <button
                              onClick={() => onStartPersonal(p.id, p.type)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg font-bold uppercase text-[10px] flex items-center gap-1 cursor-pointer transition-colors shadow-3xs"
                            >
                              <Play className="w-3 h-3 stroke-[3]" />
                              <span>Confirmar Ingreso</span>
                            </button>
                          ) : currentStatus === 'proceso' ? (
                            <button
                              onClick={() => {
                                if (window.confirm(`¿Confirmar salida para ${p.name}?`)) {
                                  onEndPersonal(p.id, p.type);
                                }
                              }}
                              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg font-bold uppercase text-[10px] flex items-center gap-1 cursor-pointer transition-colors shadow-3xs"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Dar Salida</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => onResetPersonal(p.id, p.type)}
                              className="text-slate-400 hover:text-blue-600 px-2 py-1 hover:bg-slate-100 rounded text-[10px] font-bold uppercase flex items-center gap-1 transition-all cursor-pointer"
                              title="Restablecer o reiniciar turno"
                            >
                              <RefreshCw className="w-3 h-3" />
                              <span>Reiniciar</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Guide Card */}
      <div className="bg-slate-100/70 border border-slate-200 p-5 rounded-2xl flex items-start gap-3">
        <div className="bg-blue-50 text-blue-600 p-2 rounded-xl mt-0.5">
          <HelpCircle className="w-4 h-4" />
        </div>
        <div className="space-y-1 text-xs text-slate-600 leading-relaxed">
          <p className="font-bold text-slate-800">Control de Registros y Estadías en Planta</p>
          <p>
            Esta vista consolida todo el personal que ingresó por la garita principal tras pasar las validaciones de seguridad básicas. 
            Su deber es registrar el inicio oficial de labores físicas intramuros ("<b>Confirmar Ingreso</b>") y marcar el fin de su actividad ("<b>Dar Salida</b>") para fines de auditoría y reportes del centro logístico.
          </p>
        </div>
      </div>
    </div>
  );
}
