// @ts-nocheck
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, CheckSquare, Square, AlertTriangle, ArrowRight, ArrowLeft, Truck, User, Info, Check, ThumbsDown } from 'lucide-react';
import type { VehicleEntry, StevedoreEntry } from '../types';

interface ValidationModalProps {
  isOpen: boolean;
  onClose: () => void;
  entry: { type: 'vehicle'; item: VehicleEntry } | { type: 'stevedore'; item: StevedoreEntry } | null;
  onAuthorize: (id: string, type: 'vehicle' | 'stevedore') => void;
  onReject: (id: string, type: 'vehicle' | 'stevedore', comments: string) => void;
}

export default function ValidationModal({
  isOpen,
  onClose,
  entry,
  onAuthorize,
  onReject,
}: ValidationModalProps) {
  if (!isOpen || !entry) return null;

  const isVehicle = entry.type === 'vehicle';
  const item = entry.item;

  const mtcCode = isVehicle ? (item as VehicleEntry).mtcCode || '1347384' : '';
  const driverLicense = isVehicle ? (item as VehicleEntry).driverLicense || 'A3 1334422' : '';

  // Single-screen validation checkbox/toggle states
  const [vehicleChecked, setVehicleChecked] = useState(false);
  const [driverChecked, setDriverChecked] = useState(false);

  // Stevedore check states
  const [stvChecked, setStvChecked] = useState(false);

  // Rejection states
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectionComments, setRejectionComments] = useState('');

  // Reset states when a new entry opens
  useEffect(() => {
    setIsRejecting(false);
    setRejectionComments('');
    setVehicleChecked(false);
    setDriverChecked(false);
    setStvChecked(false);
  }, [item?.id]);

  const allComplete = isVehicle
    ? vehicleChecked && driverChecked
    : stvChecked;

  const handleAuthorize = () => {
    if (!allComplete) return;
    onAuthorize(item.id, entry.type);
    onClose();
  };

  const handleRejectInit = () => {
    setIsRejecting(true);
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectionComments.trim()) return;
    onReject(item.id, entry.type, rejectionComments.trim());
    setIsRejecting(false);
    onClose();
  };

  const handleCancelReject = () => {
    setIsRejecting(false);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Section */}
        <div className="px-5 py-4 bg-slate-50 border-b border-slate-200/80 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className={`p-1.5 rounded-lg ${isVehicle ? 'bg-blue-50 text-blue-700' : 'bg-orange-50 text-orange-700'}`}>
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-bold text-slate-900 text-sm leading-tight">
                  {isVehicle ? 'Validación de Acceso' : 'Validación de Estibador'}
                </h3>
                {item.homologationAlert && (
                  <span className="bg-rose-100 text-rose-800 text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded border border-rose-200 flex items-center gap-0.5 animate-pulse">
                    <AlertTriangle className="w-2.5 h-2.5 text-rose-600" />
                    <span>Homologación</span>
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-400 font-medium">
                {isVehicle ? `Empresa: ${(item as VehicleEntry).provider}` : `Empresa: ${(item as StevedoreEntry).provider}`}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200/50 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main interactive validation sections */}
        <div className="p-4">
          {isRejecting ? (
            /* Rejection mode workspace */
            <form onSubmit={handleConfirmReject} className="space-y-4">
              <div className="p-3.5 bg-red-50 text-red-900 border border-red-200 rounded-xl flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-600" />
                <div className="text-xs">
                  <p className="font-bold">Formulario de Rechazo de Ingreso</p>
                  <p className="opacity-80">Por favor, especifique la justificación técnica de la denegación para guardarse en la bitácora de auditoría.</p>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                  Motivo de Rechazo *
                </label>
                <textarea
                  required
                  rows={4}
                  className="w-full text-xs font-medium border border-slate-300 rounded-xl p-3 bg-slate-50 focus:bg-white focus:border-blue-500 focus:outline-hidden"
                  placeholder="Ej: Licencia de conducir AII B se encuentra vencida según padrón ministerial, o falta de renovación de póliza SCTR mensual."
                  value={rejectionComments}
                  onChange={(e) => setRejectionComments(e.target.value)}
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCancelReject}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Volver a Validar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                  <span>Confirmar Rechazo</span>
                </button>
              </div>
            </form>
          ) : (
            /* Active checklists */
            <div className="space-y-4">
              
              {isVehicle ? (
                <div className="space-y-3">
                  
                  {/* Bloque 1: Camión */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                    <div className="flex items-center justify-between border-b border-slate-200/60 pb-1.5">
                      <div className="flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5 text-blue-600" />
                        <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">DATOS DE CAMIÓN</span>
                      </div>
                      <span className="text-[8px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-bold uppercase">Vehículo</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <span className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider block mb-0.5">Placa Registrada</span>
                        <span className="text-xs font-semibold font-mono text-slate-900 bg-white px-2 py-1 rounded border border-slate-200 block shadow-3xs">
                          {(item as VehicleEntry).plate}
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider block mb-0.5">Código MTC</span>
                        <span className="text-xs font-semibold font-mono text-slate-900 bg-white px-2 py-1 rounded border border-slate-200 block shadow-3xs">
                          MTC {mtcCode}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setVehicleChecked(!vehicleChecked)}
                      className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-lg border transition-all cursor-pointer shadow-3xs ${
                        vehicleChecked
                          ? 'bg-blue-50/70 border-blue-400 text-blue-900'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-blue-400 hover:bg-slate-100'
                      }`}
                    >
                      <div className="pt-0.5">
                        {vehicleChecked ? (
                          <CheckSquare className="w-4.5 h-4.5 text-blue-600" />
                        ) : (
                          <Square className="w-4.5 h-4.5 text-slate-300" />
                        )}
                      </div>
                      <div className="text-[11px]">
                        <p className="font-bold text-slate-900 leading-tight">Validar Camión Conforme</p>
                        <p className="text-[10px] text-slate-400 leading-tight mt-0.5">Placa física, SOAT vigente y certificación técnica MTC correctos.</p>
                      </div>
                    </button>
                  </div>

                  {/* Bloque 2: Chofer */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                    <div className="flex items-center justify-between border-b border-slate-200/60 pb-1.5">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">DATOS DE CHOFER</span>
                      </div>
                      <span className="text-[8px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold uppercase">Conductor</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <span className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider block mb-0.5">Chofer</span>
                        <span className="text-xs font-semibold text-slate-900 bg-white px-2 py-1 rounded border border-slate-200 block shadow-3xs truncate" title={(item as VehicleEntry).driverName}>
                          {(item as VehicleEntry).driverName}
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider block mb-0.5">DNI</span>
                        <span className="text-xs font-semibold font-mono text-slate-900 bg-white px-2 py-1 rounded border border-slate-200 block shadow-3xs truncate">
                          {(item as VehicleEntry).driverDni}
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider block mb-0.5">Licencia</span>
                        <span className="text-xs font-semibold font-mono text-slate-900 bg-white px-2 py-1 rounded border border-slate-200 block shadow-3xs truncate" title={driverLicense}>
                          {driverLicense}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setDriverChecked(!driverChecked)}
                      className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-lg border transition-all cursor-pointer shadow-3xs ${
                        driverChecked
                          ? 'bg-blue-50/70 border-blue-400 text-blue-900'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-blue-400 hover:bg-slate-100'
                      }`}
                    >
                      <div className="pt-0.5">
                        {driverChecked ? (
                          <CheckSquare className="w-4.5 h-4.5 text-blue-600" />
                        ) : (
                          <Square className="w-4.5 h-4.5 text-slate-300" />
                        )}
                      </div>
                      <div className="text-[11px]">
                        <p className="font-bold text-slate-900 leading-tight">Validar Chofer Conforme</p>
                        <p className="text-[10px] text-slate-400 leading-tight mt-0.5">DNI oficial, brevete vigente en MTC y póliza SCTR activa.</p>
                      </div>
                    </button>
                  </div>

                </div>
              ) : (
                /* Stevedore checklist logic representation */
                <div className="space-y-3">
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                    <div className="flex items-center justify-between border-b border-slate-200/60 pb-1.5">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-orange-650" />
                        <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">DATOS DE ESTIBADOR</span>
                      </div>
                      <span className="text-[8px] bg-orange-100 text-orange-800 px-1.5 py-0.5 rounded font-bold uppercase">Operador</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <span className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider block mb-0.5">Nombre Completo</span>
                        <span className="text-xs font-semibold text-slate-900 bg-white px-2 py-1 rounded border border-slate-200 block shadow-3xs truncate" title={(item as StevedoreEntry).name}>
                          {(item as StevedoreEntry).name}
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider block mb-0.5">DNI</span>
                        <span className="text-xs font-semibold font-mono text-slate-900 bg-white px-2 py-1 rounded border border-slate-200 block shadow-3xs">
                          {(item as StevedoreEntry).dni}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setStvChecked(!stvChecked)}
                      className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-lg border transition-all cursor-pointer shadow-3xs ${
                        stvChecked
                          ? 'bg-orange-50/70 border-orange-400 text-orange-950'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-orange-400 hover:bg-slate-100'
                      }`}
                    >
                      <div className="pt-0.5">
                        {stvChecked ? (
                          <CheckSquare className="w-4.5 h-4.5 text-orange-600" />
                        ) : (
                          <Square className="w-4.5 h-4.5 text-slate-300" />
                        )}
                      </div>
                      <div className="text-[11px]">
                        <p className="font-bold text-slate-950 leading-tight">Validar Estibador Conforme</p>
                        <p className="text-[10px] text-slate-400 leading-tight mt-0.5">Identidad oficial, inducción IPERC de seguridad y EPP con SCTR activos.</p>
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {/* Validation Status footer */}
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-500 text-[10px]">Resultado:</span>
                {allComplete ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 text-[9px] font-bold uppercase">
                    Disponible
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200 text-[9px] uppercase font-bold">
                    Pendiente
                  </span>
                )}
              </div>

              {/* Dialog Panel Navigation buttons */}
              <div className="pt-3 border-t border-slate-200 flex flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleRejectInit}
                  className="px-3 py-2 border border-red-200 text-red-650 hover:bg-red-50 hover:border-red-300 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer uppercase tracking-wider"
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                  <span>Rechazar</span>
                </button>

                <button
                  type="button"
                  disabled={!allComplete}
                  onClick={handleAuthorize}
                  className={`px-5 py-2 rounded-lg text-[10px] font-bold shadow-xs flex items-center justify-center gap-1 cursor-pointer uppercase tracking-widest transition-all ${
                    allComplete
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white hover:shadow-md'
                      : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                  }`}
                  title={!allComplete ? "Certifique ambos controles primero" : "Ingresar"}
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Ingresar</span>
                </button>
              </div>

            </div>
          )}
        </div>

      </div>
    </div>
  );
}
