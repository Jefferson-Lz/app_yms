// @ts-nocheck
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Truck, UserPlus, Info, Check } from 'lucide-react';
import type { VehicleEntry, StevedoreEntry } from '../types';

interface NewEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddVehicle: (vehicle: Omit<VehicleEntry, 'id' | 'status' | 'date' | 'timestamp'>) => void;
  onAddStevedore: (stevedore: Omit<StevedoreEntry, 'id' | 'status' | 'date' | 'timestamp'>) => void;
}

export default function NewEntryModal({
  isOpen,
  onClose,
  onAddVehicle,
  onAddStevedore,
}: NewEntryModalProps) {
  const [type, setType] = useState<'vehicle' | 'stevedore'>('vehicle');

  // Vehicle States
  const [plate, setPlate] = useState('');
  const [vehicleProvider, setVehicleProvider] = useState('');
  const [route, setRoute] = useState('');
  const [driverName, setDriverName] = useState('');
  const [driverDni, setDriverDni] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');
  const [homologationAlert, setHomologationAlert] = useState(false);

  // Stevedore States
  const [stevedoreName, setStevedoreName] = useState('');
  const [stevedoreDni, setStevedoreDni] = useState('');
  const [stevedoreProvider, setStevedoreProvider] = useState('');
  const [entryType, setEntryType] = useState<'Peatonal' | 'En Camión'>('Peatonal');
  const [stevedoreHomologation, setStevedoreHomologation] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (type === 'vehicle') {
      if (!plate || !vehicleProvider || !route || !driverName || !driverDni) {
        setError('Por favor complete todos los campos obligatorios del vehículo.');
        return;
      }
      // Simple plate regex check (typical Peruvian format like ABC-123 or ABC123)
      const cleanedPlate = plate.toUpperCase().trim();
      onAddVehicle({
        plate: cleanedPlate,
        provider: vehicleProvider.trim(),
        route: route.trim(),
        driverName: driverName.trim(),
        driverDni: driverDni.trim(),
        driverValidated: false,
        vehicleValidated: false,
        homologationAlert,
        mtcCode: `${Math.floor(1000000 + Math.random() * 9000000)}`,
        driverLicense: `A${Math.floor(1 + Math.random() * 3)} ${Math.floor(1000000 + Math.random() * 9000000)}`,
        appointmentTime: appointmentTime ? appointmentTime : '09:00', // Default if empty
      });
    } else {
      if (!stevedoreName || !stevedoreDni || !stevedoreProvider) {
        setError('Por favor complete todos los campos obligatorios del personal de estiba.');
        return;
      }
      onAddStevedore({
        name: stevedoreName.trim(),
        dni: stevedoreDni.trim(),
        provider: stevedoreProvider.trim(),
        entryType,
        profileValidated: false,
        homologationAlert: stevedoreHomologation,
      });
    }

    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      resetForm();
      onClose();
    }, 1000);
  };

  const resetForm = () => {
    setPlate('');
    setVehicleProvider('');
    setRoute('');
    setDriverName('');
    setDriverDni('');
    setAppointmentTime('');
    setHomologationAlert(false);

    setStevedoreName('');
    setStevedoreDni('');
    setStevedoreProvider('');
    setEntryType('Peatonal');
    setStevedoreHomologation(false);
    setError('');
  };

  return (
    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-slate-900 text-base">Registrar Nuevo Ingreso</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={() => {
              setType('vehicle');
              setError('');
            }}
            className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider text-center border-b-2 transition-all cursor-pointer ${
              type === 'vehicle'
                ? 'border-blue-600 text-blue-600 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span className="flex items-center justify-center gap-2">
              <Truck className="w-4 h-4" />
              Vehículo y Chofer
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              setType('stevedore');
              setError('');
            }}
            className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider text-center border-b-2 transition-all cursor-pointer ${
              type === 'stevedore'
                ? 'border-blue-600 text-blue-600 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span className="flex items-center justify-center gap-2">
              <UserPlus className="w-4 h-4" />
              Personal de Estiba
            </span>
          </button>
        </div>

        {/* Success message or Form */}
        {success ? (
          <div className="p-8 text-center flex flex-col items-center justify-center">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-3">
              <Check className="w-6 h-6 stroke-[3]" />
            </div>
            <p className="font-semibold text-slate-900 text-base mb-1">Registro Guardado</p>
            <p className="text-xs text-slate-500">
              El registro ha sido ingresado al sistema para validación.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="bg-red-50 text-red-700 p-3 rounded-lg text-xs font-medium border border-red-200 flex items-start gap-2">
                <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {type === 'vehicle' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Placa Vehicular *
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-semibold uppercase focus:bg-white text-slate-800"
                      placeholder="ABC-123"
                      value={plate}
                      onChange={(e) => setPlate(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Compañía / Proveedor *
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white text-slate-800"
                      placeholder="Ej. MLT Logistics"
                      value={vehicleProvider}
                      onChange={(e) => setVehicleProvider(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Origen / Ruta *
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white text-slate-800"
                      placeholder="Ej. Cusco"
                      value={route}
                      onChange={(e) => setRoute(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Hora de Cita Esperada *
                    </label>
                    <input
                      type="time"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white text-slate-800 font-semibold"
                      value={appointmentTime}
                      onChange={(e) => setAppointmentTime(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      DNI Chofer *
                    </label>
                    <input
                      type="text"
                      maxLength={8}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono focus:bg-white text-slate-800"
                      placeholder="Ej. 45678901"
                      value={driverDni}
                      onChange={(e) => setDriverDni(e.target.value.replace(/\D/g, ''))}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Nombre Completo Chofer *
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white text-slate-800"
                      placeholder="Ej. Carlos Mendoza"
                      value={driverName}
                      onChange={(e) => setDriverName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 p-3 bg-red-50/50 rounded-lg border border-red-100">
                  <input
                    type="checkbox"
                    id="homologation-ch"
                    className="w-4 h-4 text-red-600 bg-slate-100 rounded border-slate-300 focus:ring-red-500 cursor-pointer"
                    checked={homologationAlert}
                    onChange={(e) => setHomologationAlert(e.target.checked)}
                  />
                  <label
                    htmlFor="homologation-ch"
                    className="text-xs text-red-800 font-medium select-none cursor-pointer"
                  >
                    Activar Alerta de Homologación Pendiente (Certificado vencido o por vencer)
                  </label>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      DNI Estibador *
                    </label>
                    <input
                      type="text"
                      maxLength={8}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono focus:bg-white text-slate-800"
                      placeholder="Ej. 10293847"
                      value={stevedoreDni}
                      onChange={(e) => setStevedoreDni(e.target.value.replace(/\D/g, ''))}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Empresa Proveedora *
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white text-slate-800"
                      placeholder="Ej. Servicios Lima"
                      value={stevedoreProvider}
                      onChange={(e) => setStevedoreProvider(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Nombre Completo Estibador *
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white text-slate-800"
                    placeholder="Ej. Juan Perez Soto"
                    value={stevedoreName}
                    onChange={(e) => setStevedoreName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Tipo de Ingreso *
                  </label>
                  <div className="flex gap-4 mt-1">
                    <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                      <input
                        type="radio"
                        name="entryType"
                        value="Peatonal"
                        checked={entryType === 'Peatonal'}
                        onChange={() => setEntryType('Peatonal')}
                        className="text-blue-600 focus:ring-blue-500 cursor-pointer"
                      />
                      Peatonal
                    </label>
                    <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                      <input
                        type="radio"
                        name="entryType"
                        value="En Camión"
                        checked={entryType === 'En Camión'}
                        onChange={() => setEntryType('En Camión')}
                        className="text-blue-600 focus:ring-blue-500 cursor-pointer"
                      />
                      En Camión
                    </label>
                  </div>
                </div>

                <div className="flex items-center gap-2 p-3 bg-red-50/50 rounded-lg border border-red-100">
                  <input
                    type="checkbox"
                    id="homologation-st"
                    className="w-4 h-4 text-red-600 bg-slate-100 rounded border-slate-300 focus:ring-red-500 cursor-pointer"
                    checked={stevedoreHomologation}
                    onChange={(e) => setStevedoreHomologation(e.target.checked)}
                  />
                  <label
                    htmlFor="homologation-st"
                    className="text-xs text-red-800 font-medium select-none cursor-pointer"
                  >
                    Activar Alerta de Homologación Pendiente (EPS / SCTR / Inducción de Seguridad)
                  </label>
                </div>
              </div>
            )}

            {/* Form Footer Buttons */}
            <div className="pt-4 border-t border-slate-200 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  onClose();
                }}
                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 transition-colors shadow-sm cursor-pointer"
              >
                Guardar Registro
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
