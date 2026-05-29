// @ts-nocheck
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  PlusCircle, 
  CheckCircle2, 
  XCircle, 
  ChevronDown, 
  ChevronUp, 
  Filter, 
  SlidersHorizontal, 
  ShieldCheck, 
  AlertTriangle,
  UserCheck,
  UserX,
  FileText,
  Trash2,
  Lock,
  Unlock,
  Check,
  X,
  RefreshCw,
  Clock
} from 'lucide-react';

interface PersonalRecord {
  id: string; // e.g. PERS-001
  nombre: string;
  dni: string;
  cargo: 'Chofer' | 'Estiba' | 'Coordinador' | 'Supervisor';
  empresa: string;
  homologado: boolean;
  accesoCD: 'Autorizado' | 'Denegado';
  // Extra detailed items revealed on expand
  sctrVigente: boolean;
  sctrExpira: string;
  induccionSeguridad: 'Aprobado' | 'Vencido' | 'No Realizado';
  contactoEmergencia: string;
  grupoSanguineo: string;
}

export default function PersonalView() {
  // 1. Initial robust list matching the mockup records & image counts
  const [personnel, setPersonnel] = useState<PersonalRecord[]>([
    {
      id: 'PERS-001',
      nombre: 'Juan Carlos Pérez',
      dni: '45678123',
      cargo: 'Chofer',
      empresa: 'RANSA',
      homologado: true,
      accesoCD: 'Autorizado',
      sctrVigente: true,
      sctrExpira: '15/12/2026',
      induccionSeguridad: 'Aprobado',
      contactoEmergencia: 'Nancy Pérez (998-212-322)',
      grupoSanguineo: 'O+'
    },
    {
      id: 'PERS-002',
      nombre: 'Sandro Miguel Torres',
      dni: '70231945',
      cargo: 'Estiba',
      empresa: 'SCHARFF',
      homologado: true,
      accesoCD: 'Autorizado',
      sctrVigente: true,
      sctrExpira: '28/11/2026',
      induccionSeguridad: 'Aprobado',
      contactoEmergencia: 'Rosa Torres (982-111-546)',
      grupoSanguineo: 'A-'
    },
    {
      id: 'PERS-003',
      nombre: 'Ana María Medina',
      dni: '12345678',
      cargo: 'Coordinador',
      empresa: 'DINET',
      homologado: true,
      accesoCD: 'Autorizado',
      sctrVigente: true,
      sctrExpira: '05/10/2026',
      induccionSeguridad: 'Aprobado',
      contactoEmergencia: 'Manuel Medina (955-442-120)',
      grupoSanguineo: 'B+'
    },
    {
      id: 'PERS-004',
      nombre: 'Felipe Augusto Castro',
      dni: '40381274',
      cargo: 'Chofer',
      empresa: 'RANSA',
      homologado: true,
      accesoCD: 'Autorizado',
      sctrVigente: true,
      sctrExpira: '18/08/2026',
      induccionSeguridad: 'Aprobado',
      contactoEmergencia: 'Patricia Castro (941-888-291)',
      grupoSanguineo: 'O+'
    },
    {
      id: 'PERS-005',
      nombre: 'Carlos Daniel Rivas',
      dni: '48229103',
      cargo: 'Estiba',
      empresa: 'SCHARFF',
      homologado: false,
      accesoCD: 'Denegado',
      sctrVigente: false,
      sctrExpira: 'Vencido 01/05/2026',
      induccionSeguridad: 'No Realizado',
      contactoEmergencia: 'Leonor Rivas (912-345-678)',
      grupoSanguineo: 'AB+'
    },
    {
      id: 'PERS-006',
      nombre: 'Humberto Díaz Salas',
      dni: '38190223',
      cargo: 'Chofer',
      empresa: 'DINET',
      homologado: true,
      accesoCD: 'Autorizado',
      sctrVigente: true,
      sctrExpira: '30/09/2026',
      induccionSeguridad: 'Vencido',
      contactoEmergencia: 'Luis Díaz (987-654-321)',
      grupoSanguineo: 'O-'
    },
    {
      id: 'PERS-007',
      nombre: 'Sofía Elena Guerrero',
      dni: '47382910',
      cargo: 'Supervisor',
      empresa: 'RANSA',
      homologado: true,
      accesoCD: 'Autorizado',
      sctrVigente: true,
      sctrExpira: '12/02/2027',
      induccionSeguridad: 'Aprobado',
      contactoEmergencia: 'Jorge Guerrero (999-001-224)',
      grupoSanguineo: 'A+'
    },
    {
      id: 'PERS-008',
      nombre: 'Luis Alberto Mendoza',
      dni: '09873641',
      cargo: 'Estiba',
      empresa: 'SCHARFF',
      homologado: true,
      accesoCD: 'Autorizado',
      sctrVigente: true,
      sctrExpira: '24/11/2026',
      induccionSeguridad: 'Aprobado',
      contactoEmergencia: 'Carmen Mendoza (934-219-001)',
      grupoSanguineo: 'O+'
    }
  ]);

  // 2. Local State Management for the search & filter select dropdowns shown in image
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCargo, setSelectedCargo] = useState<string>('Todos');
  const [selectedAcceso, setSelectedAcceso] = useState<string>('Todos');

  // Multi-row expansibility handler
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});

  // 3. Register Personnel Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [formName, setFormName] = useState('');
  const [formDNI, setFormDNI] = useState('');
  const [formCargo, setFormCargo] = useState<'Chofer' | 'Estiba' | 'Coordinador' | 'Supervisor'>('Chofer');
  const [formEmpresa, setFormEmpresa] = useState('RANSA');
  const [formHomologado, setFormHomologado] = useState(true);
  const [formAcceso, setFormAcceso] = useState<'Autorizado' | 'Denegado'>('Autorizado');

  // Toggle row expander state safely
  const toggleRow = (id: string) => {
    setExpandedRows(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Compute calculated metrics reactive to current visible/overall registers
  const totalRegistrados = personnel.length;
  const totalHomologados = personnel.filter(p => p.homologado).length;
  const totalRestricciones = personnel.filter(p => !p.homologado || p.accesoCD === 'Denegado').length;

  // Toggle Homologation & Acceso CD on list directly
  const handleToggleHomologation = (id: string) => {
    setPersonnel(prev => prev.map(p => {
      if (p.id === id) {
        const nextHomoloState = !p.homologado;
        return {
          ...p,
          homologado: nextHomoloState,
          // If homologacion is false, we restrict access, otherwise authorize it to make sense
          accesoCD: nextHomoloState ? 'Autorizado' : 'Denegado'
        };
      }
      return p;
    }));
  };

  const handleDeleteRecord = (id: string, name: string) => {
    if (confirm(`¿Está seguro de eliminar el registro de ${name}?`)) {
      setPersonnel(prev => prev.filter(p => p.id !== id));
    }
  };

  const handleCreatePersonnel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formDNI.trim()) {
      alert('Por favor complete todos los datos obligatorios.');
      return;
    }

    const nextId = `PERS-0${personnel.length + 1}`;
    const newRecord: PersonalRecord = {
      id: nextId,
      nombre: formName.trim(),
      dni: formDNI.trim(),
      cargo: formCargo,
      empresa: formEmpresa,
      homologado: formHomologado,
      accesoCD: formAcceso,
      sctrVigente: true,
      sctrExpira: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toLocaleDateString('es-PE'),
      induccionSeguridad: 'Aprobado',
      contactoEmergencia: 'Contacto de Emergencia Registrado (999-123-456)',
      grupoSanguineo: 'O+'
    };

    setPersonnel(prev => [newRecord, ...prev]);
    setShowAddModal(false);

    // Reset fields
    setFormName('');
    setFormDNI('');
    setFormCargo('Chofer');
    setFormEmpresa('RANSA');
    setFormHomologado(true);
    setFormAcceso('Autorizado');

    alert(`Se ha registrado con éxito el personal: ${newRecord.nombre}.`);
  };

  // Helper to extract initials 
  const getInitials = (name: string) => {
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  // Perform filtering logic
  const filteredPersonnel = personnel.filter(p => {
    const matchesSearch = 
      p.nombre.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.dni.includes(searchQuery) ||
      p.empresa.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCargo = selectedCargo === 'Todos' || p.cargo === selectedCargo;
    const matchesAcceso = selectedAcceso === 'Todos' || p.accesoCD === selectedAcceso;

    return matchesSearch && matchesCargo && matchesAcceso;
  });

  return (
    <div className="space-y-6">

      {/* 1. View Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 border border-[#c3c6d6] rounded-xl shadow-xs">
        <div>
          <span className="text-[#0052cc] text-xs font-bold uppercase tracking-wider block mb-1">
            YMS Yard Management System • Farmacias Peruanas
          </span>
          <h2 id="view-title" className="text-2xl font-black text-[#051a3e] tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-[#0052cc]" />
            Base de Ingresos de Personal
          </h2>
          <p className="text-gray-500 text-xs mt-0.5">
            Vista única de proveedores y contratistas. Control unificado de personal homologado y autorizado en CD Lurín.
          </p>
        </div>

        {/* Action Button matching the "+ Agregar Registro" visually */}
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-5 py-3 bg-[#0344b1] hover:bg-[#003184] text-white text-xs font-extrabold rounded-lg transition-all shadow-md hover:shadow-lg cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          + Agregar Registro
        </button>
      </div>

      {/* 2. Interactive KPI Section matching the visual layouts in mockups exactly */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: Total Registrados */}
        <div className="bg-white border-l-4 border-slate-400 p-5 rounded-r-xl border-y border-r border-[#c3c6d6] shadow-2xs flex justify-between items-start transition-all hover:translate-y-[-2px]">
          <div className="space-y-2">
            <span className="text-[10px] font-black tracking-widest text-[#737685] uppercase block">
              TOTAL REGISTRADOS
            </span>
            <div className="text-5xl font-black text-[#051a3e] font-sans tracking-tight">
              {totalRegistrados < 10 ? `0${totalRegistrados}` : totalRegistrados}
            </div>
            <span className="text-gray-400 text-[10px] block font-semibold leading-none">
              Registros activos en la base de datos
            </span>
          </div>
          <div className="p-2.5 bg-slate-100 rounded-lg text-slate-500">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* Card 2: Personal Homologado */}
        <div className="bg-white border-l-4 border-emerald-500 p-5 rounded-r-xl border-y border-r border-[#c3c6d6] shadow-2xs flex justify-between items-start transition-all hover:translate-y-[-2px]">
          <div className="space-y-2">
            <span className="text-[10px] font-black tracking-widest text-emerald-700 uppercase block">
              PERSONAL HOMOLOGADO
            </span>
            <div className="text-5xl font-black text-emerald-600 font-sans tracking-tight">
              {totalHomologados < 10 ? `0${totalHomologados}` : totalHomologados}
            </div>
            <span className="text-gray-400 text-[10px] block font-semibold leading-none">
              Acceso total autorizado y habilitado
            </span>
          </div>
          <div className="p-2.5 bg-emerald-50 rounded-lg text-emerald-600">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        {/* Card 3: Restrictores (No Homologados) */}
        <div className="bg-white border-l-4 border-red-500 p-5 rounded-r-xl border-y border-r border-[#c3c6d6] shadow-2xs flex justify-between items-start transition-all hover:translate-y-[-2px]">
          <div className="space-y-2">
            <span className="text-[10px] font-black tracking-widest text-red-700 uppercase block">
              RESTRICCIONES (NO HOMOLOGADOS)
            </span>
            <div className="text-5xl font-black text-red-600 font-sans tracking-tight">
              {totalRestricciones < 10 ? `0${totalRestricciones}` : totalRestricciones}
            </div>
            <span className="text-gray-400 text-[10px] block font-semibold leading-none">
              Denegados por falta de homologación o documentos
            </span>
          </div>
          <div className="p-2.5 bg-red-50 rounded-lg text-red-500">
            <AlertTriangle className="w-5 h-5 animate-pulse" />
          </div>
        </div>

      </div>

      {/* 3. Table list block with filters */}
      <div className="bg-white border border-[#c3c6d6] rounded-xl shadow-xs overflow-hidden">
        
        {/* Table Title and Advanced Layout Filters mirroring the mockup */}
        <div className="p-5 border-b border-slate-100 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-[#051a3e] text-sm uppercase tracking-wider block">
              REGISTROS GENERALES DE PERSONAL
            </h3>
            <p className="text-gray-400 text-xs">Monitoreo de vigencia de inducciones, SCTR, y hombologación de choferes y operarios estiba.</p>
          </div>

          {/* Interactive filter widgets */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative w-full sm:w-60">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por DNI, Nombre, Empresa..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-100/80 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs outline-none focus:border-[#0052cc] focus:bg-white text-[#051a3e] font-semibold"
              />
            </div>

            {/* Selector 1: Cargo */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-gray-400 font-bold uppercase text-[9px]">Cargo:</span>
              <select
                value={selectedCargo}
                onChange={(e) => setSelectedCargo(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-bold outline-none text-[#051a3e] focus:border-[#0052cc]"
              >
                <option value="Todos">Todos</option>
                <option value="Chofer">Chofer</option>
                <option value="Estiba">Estiba</option>
                <option value="Coordinador">Coordinador</option>
                <option value="Supervisor">Supervisor</option>
              </select>
            </div>

            {/* Selector 2: Acceso CD */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-gray-400 font-bold uppercase text-[9px]">Acceso:</span>
              <select
                value={selectedAcceso}
                onChange={(e) => setSelectedAcceso(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-bold outline-none text-[#051a3e] focus:border-[#0052cc]"
              >
                <option value="Todos">Todos</option>
                <option value="Autorizado">Autorizado</option>
                <option value="Denegado">Denegado</option>
              </select>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#fcfdfe] border-b border-slate-100 text-[10px] text-[#737685] font-extrabold uppercase tracking-widest">
                <th className="py-4 px-5 w-10"></th>
                <th className="py-4 px-4">PERSONAL</th>
                <th className="py-4 px-4">DOCUMENTO (DNI)</th>
                <th className="py-4 px-4">CARGO</th>
                <th className="py-4 px-4">EMPRESA</th>
                <th className="py-4 px-4 text-center">HOMOLOGACIÓN</th>
                <th className="py-4 px-4 text-center">ACCESO CD</th>
                <th className="py-4 px-4 text-right">GESTIONAR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-[#051a3e]">
              {filteredPersonnel.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-gray-400 font-semibold md:text-sm">
                    No se encontraron registros de personal con los criterios seleccionados.
                  </td>
                </tr>
              ) : (
                filteredPersonnel.map(person => {
                  const isExpanded = !!expandedRows[person.id];
                  const initials = getInitials(person.nombre);

                  return (
                    <React.Fragment key={person.id}>
                      <tr className={`hover:bg-[#f8faff]/80 transition-colors ${isExpanded ? 'bg-[#f1f3ff]/40' : ''}`}>
                        {/* Expanded details click button */}
                        <td className="py-4 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => toggleRow(person.id)}
                            className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-700 transition-all cursor-pointer"
                          >
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                        </td>

                        {/* Personal info layout matching the mockup */}
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            {/* Initials badge in blue / grey circles */}
                            <div className="w-9 h-9 rounded-full bg-[#f1f3ff] text-[#0052cc] border border-[#d2dbff] font-extrabold flex items-center justify-center text-xs tracking-wider shrink-0 shadow-3xs">
                              {initials}
                            </div>
                            <div>
                              <strong className="block text-slate-900 font-black tracking-wide text-xs md:text-sm">
                                {person.nombre}
                              </strong>
                              <span className="text-[10px] text-gray-400 font-mono block">
                                {person.id}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Document (DNI) */}
                        <td className="py-4 px-4 font-mono font-bold text-slate-800 text-xs md:text-sm">
                          {person.dni}
                        </td>

                        {/* Cargo with customized colors */}
                        <td className="py-4 px-4">
                          <span className={`inline-block px-2.5 py-1 text-[10px] font-extrabold rounded-md shadow-3xs ${
                            person.cargo === 'Chofer' ? 'bg-[#e0f2fe] text-[#0369a1]' :
                            person.cargo === 'Estiba' ? 'bg-[#f3e8ff] text-[#6b21a8]' :
                            person.cargo === 'Coordinador' ? 'bg-[#e1e7ff] text-[#3730a3]' :
                            'bg-[#fef3c7] text-[#92400e]'
                          }`}>
                            {person.cargo}
                          </span>
                        </td>

                        {/* Empresa value */}
                        <td className="py-4 px-4 font-black tracking-wide uppercase text-slate-600 text-[11px]">
                          {person.empresa}
                        </td>

                        {/* Homologacion checkbox badge matching visually */}
                        <td className="py-4 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleHomologation(person.id)}
                            title="Haz clic para alternar homologación de seguridad"
                            className={`inline-flex items-center gap-1.5 py-1 px-3 border rounded-lg text-[10px] font-extrabold cursor-pointer transition-all ${
                              person.homologado 
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100' 
                                : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                            }`}
                          >
                            {person.homologado ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                <span>Homologado</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                                <span>No Homologado</span>
                              </>
                            )}
                          </button>
                        </td>

                        {/* Acceso CD Bullet status badge */}
                        <td className="py-4 px-4 text-center">
                          <span className={`inline-flex items-center gap-2 py-1 px-3 border rounded-full text-[10px] font-extrabold ${
                            person.accesoCD === 'Autorizado' 
                              ? 'bg-[#f0fdf4] text-emerald-700 border-emerald-200' 
                              : 'bg-[#fef2f2] text-red-700 border-red-200'
                          }`}>
                            <span className={`w-2 h-2 rounded-full ${person.accesoCD === 'Autorizado' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></span>
                            {person.accesoCD}
                          </span>
                        </td>

                        {/* Actions column */}
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setPersonnel(prev => prev.map(p => {
                                  if (p.id === person.id) {
                                    const nextAcc = p.accesoCD === 'Autorizado' ? 'Denegado' : 'Autorizado';
                                    return { ...p, accesoCD: nextAcc };
                                  }
                                  return p;
                                }));
                              }}
                              className={`p-1.5 rounded-lg border transition-all text-gray-500 ${
                                person.accesoCD === 'Autorizado' 
                                  ? 'hover:text-red-600 hover:bg-red-50 hover:border-red-200' 
                                  : 'hover:text-emerald-600 hover:bg-emerald-50 hover:border-emerald-200'
                              }`}
                              title={person.accesoCD === 'Autorizado' ? "Denegar Acceso" : "Autorizar Acceso"}
                            >
                              {person.accesoCD === 'Autorizado' ? (
                                <Lock className="w-3.5 h-3.5" />
                              ) : (
                                <Unlock className="w-3.5 h-3.5" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteRecord(person.id, person.nombre)}
                              className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 rounded-lg transition-all cursor-pointer"
                              title="Eliminar Registro"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expander compliance pane */}
                      {isExpanded && (
                        <tr>
                          <td colSpan={8} className="bg-slate-50/70 p-5 border-l-4 border-l-[#0052cc]">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                              
                              <div className="space-y-1 bg-white p-3 border border-slate-200 rounded-lg shadow-3xs">
                                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Homologación SCTR:</span>
                                <div className="flex items-center gap-1.5">
                                  {person.sctrVigente ? (
                                    <span className="text-emerald-700 font-extrabold flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded text-[10px]">
                                      ✓ ACTIVO Y VIGENTE
                                    </span>
                                  ) : (
                                    <span className="text-red-700 font-extrabold flex items-center gap-1 bg-red-50 px-2 py-0.5 rounded text-[10px]">
                                      ⚠️ EXPENDIDO O INEXISTENTE
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-gray-500 mt-0.5 font-medium">SCTR EXPIRA: <strong className="text-slate-700 font-mono">{person.sctrExpira}</strong></p>
                              </div>

                              <div className="space-y-1 bg-white p-3 border border-slate-200 rounded-lg shadow-3xs">
                                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Inducción de Seguridad CD:</span>
                                <div className="flex items-center gap-1">
                                  {person.induccionSeguridad === 'Aprobado' ? (
                                    <span className="text-emerald-600 font-extrabold text-[10px] bg-emerald-50 px-2 py-0.5 rounded">APROBADO ✓</span>
                                  ) : person.induccionSeguridad === 'Vencido' ? (
                                    <span className="text-amber-700 font-extrabold text-[10px] bg-amber-50 px-2 py-0.5 rounded">VENCIDO ⚠️ (Re-evaluar)</span>
                                  ) : (
                                    <span className="text-rose-700 font-extrabold text-[10px] bg-rose-50 px-2 py-0.5 rounded">NO REALIZADO ✗</span>
                                  )}
                                </div>
                                <p className="text-[10px] text-gray-400 leading-normal">Examen de inducción de salud ocupacional obligatorio de Farmacias Peruanas.</p>
                              </div>

                              <div className="space-y-1 bg-white p-3 border border-slate-200 rounded-lg shadow-3xs">
                                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Contacto de Emergencias:</span>
                                <p className="font-extrabold text-[#051a3e]">{person.contactoEmergencia}</p>
                                <p className="text-[10px] text-slate-400">Grupo Sanguíneo: <strong className="font-mono text-slate-600">{person.grupoSanguineo}</strong></p>
                              </div>

                              <div className="space-y-1 bg-white p-3 border border-slate-200 rounded-lg shadow-3xs flex flex-col justify-between">
                                <div>
                                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Ficha YMS CD Santa Anita:</span>
                                  <p className="text-[9px] text-gray-400 font-semibold leading-normal">Permisos de acceso sincronizados con los sistemas CD Lurín y CD Santa Anita en tiempo real.</p>
                                </div>
                                <div className="text-[9px] text-emerald-600 font-bold bg-emerald-50/65 py-0.5 px-2 rounded-md self-start border border-emerald-100">
                                  Sincronización: Completada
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

        {/* Footer info block */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 text-[10px] text-gray-400 font-semibold flex justify-between">
          <span>Habilitación remota de choferes bajo lineamiento YMS</span>
          <span>Operador activo de YMS: Ivonne Leon</span>
        </div>
      </div>

      {/* 4. Elegant Add Personnel Modal overlay */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-[#0f172a]/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden animate-scaleIn">
            
            {/* Modal Header */}
            <div className="bg-slate-50 p-5 border-b border-slate-200 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#0052cc]" />
                <h3 className="font-extrabold text-[#051a3e] text-base">
                  Registrar Personal Contratista
                </h3>
              </div>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-slate-600 rounded-lg p-1 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Content */}
            <form onSubmit={handleCreatePersonnel} className="p-6 space-y-4 text-xs font-semibold text-slate-700">
              
              <div>
                <label className="font-black text-[#737685] block mb-1 uppercase text-[9px] tracking-wider">Nombre Completo *</label>
                <input
                  type="text"
                  placeholder="Ej: José Luis Arana Prado"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-bold text-[#051a3e] outline-none focus:border-[#0052cc] focus:bg-white"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-black text-[#737685] block mb-1 uppercase text-[9px] tracking-wider">Documento (DNI) *</label>
                  <input
                    type="text"
                    placeholder="Ej: 45678123"
                    value={formDNI}
                    onChange={(e) => setFormDNI(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-bold font-mono tracking-wide text-[#051a3e] outline-none focus:border-[#0052cc] focus:bg-white"
                    maxLength={8}
                    required
                  />
                </div>

                <div>
                  <label className="font-black text-[#737685] block mb-1 uppercase text-[9px] tracking-wider">Cargo *</label>
                  <select
                    value={formCargo}
                    onChange={(e) => setFormCargo(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-2 font-bold text-[#051a3e] outline-none focus:border-[#0052cc] focus:bg-white"
                  >
                    <option value="Chofer">Chofer</option>
                    <option value="Estiba">Estiba</option>
                    <option value="Coordinador">Coordinador</option>
                    <option value="Supervisor">Supervisor</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-black text-[#737685] block mb-1 uppercase text-[9px] tracking-wider">Empresa Contratista / Transportista</label>
                <select
                  value={formEmpresa}
                  onChange={(e) => setFormEmpresa(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-bold text-[#051a3e] outline-none focus:border-[#0052cc]"
                >
                  <option value="RANSA">RANSA</option>
                  <option value="DINET">DINET</option>
                  <option value="SCHARFF">SCHARFF</option>
                  <option value="EXPRESO TRUJILLO">EXPRESO TRUJILLO</option>
                </select>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-lg space-y-3">
                <span className="font-black text-[#051a3e] text-[9px] uppercase tracking-wider block border-b border-slate-200 pb-1">
                  Estatus de Homologación e Ingreso CD
                </span>

                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-500">¿Cuenta con Homologación?</span>
                  <button
                    type="button"
                    onClick={() => {
                      const nextState = !formHomologado;
                      setFormHomologado(nextState);
                      // Auto configure authorization according to verification
                      setFormAcceso(nextState ? 'Autorizado' : 'Denegado');
                    }}
                    className={`px-3 py-1 text-[10px] uppercase font-extrabold rounded ${
                      formHomologado ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {formHomologado ? 'Sí (Homologado)' : 'No (Incompleto)'}
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-500">Permiso de Acceso YMS CD</span>
                  <select
                    value={formAcceso}
                    onChange={(e) => setFormAcceso(e.target.value as any)}
                    className="bg-white border border-slate-200 rounded px-2 py-0.5 text-[10px] font-bold text-[#051a3e]"
                  >
                    <option value="Autorizado">Autorizado</option>
                    <option value="Denegado">Denegado</option>
                  </select>
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-200 hover:border-slate-300 rounded-lg text-slate-700 font-bold text-xs transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0052cc] hover:bg-[#003d9b] text-white font-extrabold text-xs rounded-lg shadow-sm transition-colors"
                >
                  Confirmar Registro
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
