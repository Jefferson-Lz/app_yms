// @ts-nocheck
﻿/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Bell, 
  Settings, 
  Calendar, 
  RefreshCw, 
  Truck, 
  FileText, 
  Plus, 
  Download, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp, 
  ChevronDown, 
  ChevronUp, 
  Sliders, 
  X, 
  MapPin, 
  Info, 
  Play, 
  Pause,
  Filter,
  Check,
  Building,
  ArrowRight,
  Users,
  Activity,
  UserPlus,
  ShieldCheck,
  Thermometer,
  ClipboardCheck,
  UserCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { Carga, CargaEstado, UnidadCiclo, UnidadEstado, OperacionLog, RegistroPersonal, PersonalRol, PersonalEstado, RegistroVehiculo, VehiculoTipo, VehiculoEstado } from './types';
import { INITIAL_CARGAS, INITIAL_UNIDADES, INITIAL_LOGS, INITIAL_PERSONAL, INITIAL_VEHICULOS } from './initialData';

export default function TransportistaView() {
  // Navigation active tab
  // 'programacion' corresponds to Screen 1, 'ciclo-cd' corresponds to Screen 2, 'ingreso-personal' corresponds to Screen 3, 'vehiculos' to Vehicles section
  const [activeTab, setActiveTab] = useState<'programacion' | 'ciclo-cd' | 'ingreso-personal' | 'vehiculos'>('programacion');
  
  // Data States
  const [cargas, setCargas] = useState<Carga[]>(INITIAL_CARGAS);
  const [unidades, setUnidades] = useState<UnidadCiclo[]>(INITIAL_UNIDADES);
  const [logs, setLogs] = useState<OperacionLog[]>(INITIAL_LOGS);
  
  // Personnel Access Registry State
  const [personales, setPersonales] = useState<RegistroPersonal[]>(INITIAL_PERSONAL);
  const [personalRoleFilter, setPersonalRoleFilter] = useState<string>('Todos');
  const [personalStatusFilter, setPersonalStatusFilter] = useState<string>('Todos');
  const [personalesPage, setPersonalesPage] = useState<number>(1);
  const [expandedPersonalId, setExpandedPersonalId] = useState<string | null>(null);

  // Vehicles (Plates) database registry state
  const [vehiculos, setVehiculos] = useState<RegistroVehiculo[]>(INITIAL_VEHICULOS);
  const [vehiculoTypeFilter, setVehiculoTypeFilter] = useState<string>('Todos');
  const [vehiculoStatusFilter, setVehiculoStatusFilter] = useState<string>('Todos');
  const [vehiculosPage, setVehiculosPage] = useState<number>(1);
  const [expandedVehiculoId, setExpandedVehiculoId] = useState<string | null>(null);

  // New Vehicle intake modal states
  const [isNewVehiculoModalOpen, setIsNewVehiculoModalOpen] = useState<boolean>(false);
  const [newVehiculoPlaca, setNewVehiculoPlaca] = useState<string>('');
  const [newVehiculoTipo, setNewVehiculoTipo] = useState<VehiculoTipo>('FurgÃ³n');
  const [newVehiculoCapacidadM3, setNewVehiculoCapacidadM3] = useState<string>('');
  const [newVehiculoCapacidadTn, setNewVehiculoCapacidadTn] = useState<string>('');
  const [newVehiculoConductor, setNewVehiculoConductor] = useState<string>('');
  const [newVehiculoHomologado, setNewVehiculoHomologado] = useState<boolean>(true);
  const [newVehiculoObs, setNewVehiculoObs] = useState<string>('');

  // New Personnel Intake Modal States
  const [isNewPersonalModalOpen, setIsNewPersonalModalOpen] = useState<boolean>(false);
  const [newDni, setNewDni] = useState<string>('');
  const [newNombre, setNewNombre] = useState<string>('');
  const [newRolPersonal, setNewRolPersonal] = useState<PersonalRol>('Chofer');
  const [newEmpresaPersonal, setNewEmpresaPersonal] = useState<string>('MLT Logistics');
  const [newEppAprobado, setNewEppAprobado] = useState<boolean>(true);
  const [newInduccionAprobada, setNewInduccionAprobada] = useState<boolean>(true);
  const [newHomologado, setNewHomologado] = useState<boolean>(true);
  const [newTemperatura, setNewTemperatura] = useState<string>('36.5');
  const [newObsPersonal, setNewObsPersonal] = useState<string>('');
  const [newLicencia, setNewLicencia] = useState<string>('');
  const [newMtc, setNewMtc] = useState<string>('');

  // Interactive Slider: CD Capacity State (represented as bottom left sidebar component)
  const [cdCapacity, setCdCapacity] = useState<number>(84);

  // Search filter
  const [globalSearch, setGlobalSearch] = useState<string>('');
  
  // Table 1 Filter State (ProgramaciÃ³n de Cargas)
  const [cargaStatusFilter, setCargaStatusFilter] = useState<string>('Todos los Estados');

  // Table 2 Filter State (Ciclo de Vida CD)
  const [unidadStatusFilter, setUnidadStatusFilter] = useState<'Todos' | 'En Carga' | 'Completados'>('Todos');

  // Pagination states
  const [cargasPage, setCargasPage] = useState<number>(1);
  const [unidadesPage, setUnidadesPage] = useState<number>(1);
  const rowsPerPage = 4; // Mockup shows 4-5 rows, let's keep it clean
  const rowsPerPageCD = 4;

  // Expandable Rows trackers
  const [expandedCargaId, setExpandedCargaId] = useState<string | null>(null);
  const [expandedUnidadId, setExpandedUnidadId] = useState<string | null>(null);

  // System Simulator State
  const [isSimulating, setIsSimulating] = useState<boolean>(true);
  const [simulationLogs, setSimulationLogs] = useState<string[]>([]);
  
  // "Nuevo Registro del Ciclo de Vida CD" Modal State
  const [isNewRecordModalOpen, setIsNewRecordModalOpen] = useState<boolean>(false);
  const [newPlaca, setNewPlaca] = useState<string>('');
  const [newRuta, setNewRuta] = useState<string>('AREQUIPA');
  const [newHoraCita, setNewHoraCita] = useState<string>('12:30');
  const [newConductor, setNewConductor] = useState<string>('');
  const [newAgencia, setNewAgencia] = useState<string>('MLT Logistics Int');

  // "Placa Assign" mini modal state within row details
  const [assignPlateInput, setAssignPlateInput] = useState<string>('');

  // States for confirmation popups (P, C, E)
  const [selectedCargaForConfirm, setSelectedCargaForConfirm] = useState<Carga | null>(null);
  const [confirmModalType, setConfirmModalType] = useState<'P' | 'C' | 'E' | null>(null);
  
  // Temporary inputs inside confirmation modals
  const [confirmPlacaVal, setConfirmPlacaVal] = useState<string>('');
  const [confirmChoferVal, setConfirmChoferVal] = useState<string>('');
  const [confirmChoferDniVal, setConfirmChoferDniVal] = useState<string>('');
  const [confirmChoferLicenciaVal, setConfirmChoferLicenciaVal] = useState<string>('');
  const [confirmChoferMtcVal, setConfirmChoferMtcVal] = useState<string>('');
  const [confirmEstibasVal, setConfirmEstibasVal] = useState<number>(2);
  const [confirmObservacionesVal, setConfirmObservacionesVal] = useState<string>('');
  
  // Toasts / Floating notifications state to make interactions live
  const [toasts, setToasts] = useState<{ id: string; text: string; type: 'success' | 'info' | 'error' | 'warning' }[]>([]);

  // Search trigger helper
  const addToast = (text: string, type: 'success' | 'info' | 'error' | 'warning' = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Header quick details
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState<boolean>(false);
  const [showSettingsDropdown, setShowSettingsDropdown] = useState<boolean>(false);

  // Stats Counters computed dynamically from states
  const pendingConfirmCount = useMemo(() => {
    return cargas.filter(c => c.estado === 'Pendiente' || c.estado === 'Pendiente Placa').length;
  }, [cargas]);

  const totalVolumenCargas = useMemo(() => {
    return cargas.reduce((sum, c) => sum + c.volumen, 0);
  }, [cargas]);

  const totalBultosCargas = useMemo(() => {
    return cargas.reduce((sum, c) => sum + c.bultos, 0);
  }, [cargas]);

  // Live simulation ticks
  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      // Randomly update progress of initialized units
      setUnidades((prev) => {
        let updated = false;
        const next = prev.map((u) => {
          if (u.estado === 'INICIADO' && u.progresoBultos < 100) {
            updated = true;
            const newProg = Math.min(100, u.progresoBultos + Math.floor(Math.random() * 8) + 2);
            const isCompleted = newProg === 100;
            
            if (isCompleted) {
              // Push log when completed
              const now = new Date();
              const timeStr = now.toTimeString().split(' ')[0];
              const newLog: OperacionLog = {
                id: `log-${Date.now()}`,
                timestamp: timeStr,
                unidad: u.placa,
                mensaje: `FinalizÃ³ la carga de bultos al 100%. Listo para emisiÃ³n de salida CD.`,
                tipo: 'success'
              };
              setLogs(l => [newLog, ...l]);
              addToast(`Unidad ${u.placa} completÃ³ proceso de carga`, 'success');

              return {
                ...u,
                progresoBultos: 100,
                estado: 'COMPLETADO' as UnidadEstado,
                finCarga: timeStr,
                salidaCD: new Date(Date.now() + 15 * 60000).toTimeString().split(' ')[0], // simulates 15 mins later exit
                tiempoCicloTotal: '01:15 h'
              };
            }
            return { ...u, progresoBultos: newProg };
          }
          return u;
        });
        return next;
      });

      // Occasional random log generator
      if (Math.random() < 0.15) {
        const routes = ['AREQUIPA', 'CHICLAYO', 'CUSCO', 'TRUJILLO', 'PIURA'];
        const randomRoute = routes[Math.floor(Math.random() * routes.length)];
        const placaSuf = Math.floor(100 + Math.random() * 900);
        const randomPlaca = `ABC-${placaSuf}`;
        const now = new Date();
        const timeStr = now.toTimeString().split(' ')[0];
        
        const newLog: OperacionLog = {
          id: `log-${Date.now()}`,
          timestamp: timeStr,
          unidad: randomPlaca,
          mensaje: `Se actualizÃ³ el plan de ruta para ${randomRoute} por mayor demanda de bultos.`,
          tipo: 'info'
        };
        setLogs(l => [newLog, ...l]);
      }
    }, 5500);

    return () => clearInterval(interval);
  }, [isSimulating]);

  // Filter & Search logics
  const filteredCargas = useMemo(() => {
    return cargas.filter((c) => {
      const matchSearch = 
        c.ruta.toLowerCase().includes(globalSearch.toLowerCase()) ||
        c.id.toLowerCase().includes(globalSearch.toLowerCase()) ||
        (c.placaConf && c.placaConf.toLowerCase().includes(globalSearch.toLowerCase()));

      if (cargaStatusFilter === 'Todos los Estados') return matchSearch;
      return matchSearch && c.estado === cargaStatusFilter;
    });
  }, [cargas, globalSearch, cargaStatusFilter]);

  const filteredUnidades = useMemo(() => {
    return unidades.filter((u) => {
      const matchSearch =
        u.placa.toLowerCase().includes(globalSearch.toLowerCase()) ||
        u.ruta.toLowerCase().includes(globalSearch.toLowerCase()) ||
        (u.conductor && u.conductor.toLowerCase().includes(globalSearch.toLowerCase()));

      if (unidadStatusFilter === 'Todos') return matchSearch;
      if (unidadStatusFilter === 'En Carga') return matchSearch && (u.estado === 'INICIADO' || u.estado === 'TARDE');
      if (unidadStatusFilter === 'Completados') return matchSearch && u.estado === 'COMPLETADO';
      return matchSearch;
    });
  }, [unidades, globalSearch, unidadStatusFilter]);

  // Paginated elements
  const paginatedCargas = useMemo(() => {
    const startIndex = (cargasPage - 1) * rowsPerPage;
    return filteredCargas.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredCargas, cargasPage]);

  const paginatedUnidades = useMemo(() => {
    const startIndex = (unidadesPage - 1) * rowsPerPageCD;
    return filteredUnidades.slice(startIndex, startIndex + rowsPerPageCD);
  }, [filteredUnidades, unidadesPage]);

  // Filter & Paginate Personal
  const filteredPersonales = useMemo(() => {
    return personales.filter((p) => {
      const matchSearch =
        p.nombre.toLowerCase().includes(globalSearch.toLowerCase()) ||
        p.dni.includes(globalSearch) ||
        p.empresa.toLowerCase().includes(globalSearch.toLowerCase());

      const matchRole = personalRoleFilter === 'Todos' ? true : p.rol === personalRoleFilter;
      const matchStatus = personalStatusFilter === 'Todos' ? true : p.estado === personalStatusFilter;

      return matchSearch && matchRole && matchStatus;
    });
  }, [personales, globalSearch, personalRoleFilter, personalStatusFilter]);

  const paginatedPersonales = useMemo(() => {
    const startIndex = (personalesPage - 1) * rowsPerPage;
    return filteredPersonales.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredPersonales, personalesPage]);

  // Filter & Paginate Vehiculos
  const filteredVehiculos = useMemo(() => {
    return vehiculos.filter((v) => {
      const matchSearch =
        v.placa.toLowerCase().includes(globalSearch.toLowerCase()) ||
        v.empresa.toLowerCase().includes(globalSearch.toLowerCase()) ||
        !!(v.conductorAsignado && v.conductorAsignado.toLowerCase().includes(globalSearch.toLowerCase()));

      const matchType = vehiculoTypeFilter === 'Todos' ? true : v.tipo === vehiculoTypeFilter;
      const matchStatus = vehiculoStatusFilter === 'Todos' ? true : v.estado === vehiculoStatusFilter;

      return matchSearch && matchType && matchStatus;
    });
  }, [vehiculos, globalSearch, vehiculoTypeFilter, vehiculoStatusFilter]);

  const paginatedVehiculos = useMemo(() => {
    const startIndex = (vehiculosPage - 1) * rowsPerPage;
    return filteredVehiculos.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredVehiculos, vehiculosPage]);

  // Total pages
  const totalCargasPages = Math.max(1, Math.ceil(filteredCargas.length / rowsPerPage));
  const totalUnidadesPages = Math.max(1, Math.ceil(filteredUnidades.length / rowsPerPageCD));
  const totalPersonalesPages = Math.max(1, Math.ceil(filteredPersonales.length / rowsPerPage));
  const totalVehiculosPages = Math.max(1, Math.ceil(filteredVehiculos.length / rowsPerPage));

  // Handle load scheduling confirmation action inputs
  const handleCargaAction = (id: string, actionType: 'P' | 'C' | 'E') => {
    const targetCarga = cargas.find(c => c.id === id);
    if (!targetCarga) return;

    setSelectedCargaForConfirm(targetCarga);
    setConfirmModalType(actionType);

    // Bootstrap initial values
    setConfirmPlacaVal(targetCarga.placaConf || '');
    setConfirmChoferVal(targetCarga.chofer || '');
    setConfirmChoferDniVal(targetCarga.choferDni || '');
    setConfirmChoferLicenciaVal(targetCarga.choferLicencia || '');
    setConfirmChoferMtcVal(targetCarga.choferMtc || '');
    setConfirmEstibasVal(targetCarga.estibas || 2);
    setConfirmObservacionesVal('');
  };

  const handleConfirmActionSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCargaForConfirm || !confirmModalType) return;

    const id = selectedCargaForConfirm.id;
    let successMessage = '';
    let updatedFields: Partial<Carga> = {};

    if (confirmModalType === 'P') {
      if (!confirmPlacaVal.trim()) {
        addToast('Por favor, ingrese una placa vÃ¡lida.', 'error');
        return;
      }
      updatedFields = {
        placaConf: confirmPlacaVal.toUpperCase().trim(),
        estado: 'En Proceso' as CargaEstado
      };
      successMessage = `Placa ${confirmPlacaVal.toUpperCase()} confirmada para ruta ${selectedCargaForConfirm.ruta}. Estado: En Proceso.`;
    } else if (confirmModalType === 'C') {
      if (!confirmChoferVal.trim()) {
        addToast('Por favor, ingrese o seleccione un chofer.', 'error');
        return;
      }
      updatedFields = {
        chofer: confirmChoferVal.trim(),
        choferDni: confirmChoferDniVal.trim() || null,
        choferLicencia: confirmChoferLicenciaVal.trim() || null,
        choferMtc: confirmChoferMtcVal.trim() || null,
        estado: 'Asignado' as CargaEstado
      };
      successMessage = `Chofer ${confirmChoferVal} asignado y confirmado. Estado: Asignado.`;
    } else if (confirmModalType === 'E') {
      if (!confirmEstibasVal || confirmEstibasVal < 1) {
        addToast('Por favor, ingrese una cantidad vÃ¡lida de estibas.', 'error');
        return;
      }
      updatedFields = {
        estibas: confirmEstibasVal,
        estado: 'Asignado' as CargaEstado
      };
      successMessage = `AsignaciÃ³n de ${confirmEstibasVal} estibas para la carga de ${selectedCargaForConfirm.ruta} guardada.`;
    }

    setCargas(prev => prev.map(c => {
      if (c.id === id) {
        return {
          ...c,
          ...updatedFields
        };
      }
      return c;
    }));

    // Register log line to system logger
    const currentHourString = new Date().toTimeString().split(' ')[0];
    const userLabel = confirmModalType === 'P' ? 'PLACA' : confirmModalType === 'C' ? 'CHOFER' : 'ESTIBAS';
    const detailValue = confirmModalType === 'P' ? confirmPlacaVal.toUpperCase() : confirmModalType === 'C' ? `${confirmChoferVal} (DNI ${confirmChoferDniVal})` : `${confirmEstibasVal} operarios`;

    const newLog: OperacionLog = {
      id: `log-${Date.now()}`,
      timestamp: currentHourString,
      unidad: confirmPlacaVal.toUpperCase() || 'CD-01',
      mensaje: `ConfirmaciÃ³n de ${userLabel}: ${detailValue} para el envÃ­o a ${selectedCargaForConfirm.ruta}.`,
      tipo: 'success'
    };
    setLogs(prev => [newLog, ...prev]);

    // Cleanup and complete operations
    addToast(successMessage, 'success');
    setConfirmModalType(null);
    setSelectedCargaForConfirm(null);
  };

  const handleResetCarga = (id: string) => {
    setCargas(prev => prev.map(c => {
      if (c.id === id) {
        addToast(`AsignaciÃ³n para la ruta ${c.ruta} reiniciada a pendiente.`, 'warning');
        return {
          ...c,
          estado: 'Pendiente' as CargaEstado,
          placaConf: null,
          chofer: null,
          choferDni: null,
          choferLicencia: null,
          choferMtc: null,
          estibas: null
        };
      }
      return c;
    }));
  };

  const handleUpdatePlaca = (id: string, plate: string) => {
    if (!plate || plate.trim() === '') {
      addToast('Ingrese una placa vÃ¡lida', 'error');
      return;
    }
    setCargas(prev => {
      return prev.map(c => {
        if (c.id === id) {
          addToast(`Placa ${plate.toUpperCase()} asignada para la carga en ${c.ruta}`, 'success');
          return { 
            ...c, 
            placaConf: plate.toUpperCase(), 
            estado: c.estado === 'Pendiente Placa' ? 'En Proceso' : c.estado 
          };
        }
        return c;
      });
    });
    setExpandedCargaId(null);
    setAssignPlateInput('');
  };

  // Add new lifecycle record
  const handleCreateNewRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaca.trim()) {
      addToast('Por favor ingrese una placa.', 'error');
      return;
    }

    const currentHourString = new Date().toTimeString().split(' ')[0];
    
    const newUnit: UnidadCiclo = {
      id: `U-${Date.now()}`,
      placa: newPlaca.toUpperCase(),
      ruta: newRuta,
      horaCita: newHoraCita,
      ingreso: currentHourString,
      inicioCarga: 'Pendiente',
      finCarga: '--:--:--',
      salidaCD: 'Pendiente',
      tiempoCicloTotal: 'Pending',
      estado: 'INICIADO',
      progresoBultos: 5,
      muelle: 'Muelle ' + String(Math.floor(Math.random() * 11) + 1).padStart(2, '0'),
      conductor: newConductor || 'Conductor No Asignado',
      agenciaTransp: newAgencia
    };

    setUnidades(prev => [newUnit, ...prev]);
    setIsNewRecordModalOpen(false);

    // Add corresponding operation log
    const newLog: OperacionLog = {
      id: `log-${Date.now()}`,
      timestamp: currentHourString,
      unidad: newUnit.placa,
      mensaje: `Nueva unidad registrada e ingresada a patio para la ruta ${newRuta}.`,
      tipo: 'success'
    };
    setLogs(prev => [newLog, ...prev]);
    
    // Reset form states
    setNewPlaca('');
    setNewConductor('');
    addToast(`Unidad ${newUnit.placa} registrada correctamente en CD.`, 'success');
  };

  // Manual interactive trigger to cycle through unit status
  const handleCycleUnitStatus = (id: string) => {
    setUnidades(prev => {
      return prev.map(u => {
        if (u.id === id) {
          const timestamp = new Date().toTimeString().split(' ')[0];
          if (u.estado === 'TARDE') {
            addToast(`Unidad ${u.placa} ingresÃ³ a carga y pasÃ³ a estado INICIADO.`, 'info');
            return {
              ...u,
              estado: 'INICIADO',
              inicioCarga: timestamp,
              progresoBultos: 20
            };
          } else if (u.estado === 'INICIADO') {
            addToast(`Unidad ${u.placa} completÃ³ la carga y pasÃ³ a COMPLETADO.`, 'success');
            return {
              ...u,
              estado: 'COMPLETADO',
              finCarga: timestamp,
              salidaCD: new Date(Date.now() + 10 * 60000).toTimeString().split(' ')[0],
              tiempoCicloTotal: '01:10 h',
              progresoBultos: 100
            };
          } else if (u.estado === 'EXCESO TIEMPO') {
            addToast(`Unidad ${u.placa} liberada de alerta de exceso. Proceso concluido.`, 'info');
            return {
              ...u,
              estado: 'COMPLETADO',
              salidaCD: timestamp,
              tiempoCicloTotal: '02:45 h',
              progresoBultos: 100
            };
          }
        }
        return u;
      });
    });
  };

  // Personnel registry control actions
  const handleToggleHomologado = (id: string) => {
    setPersonales(prev => prev.map(p => {
      if (p.id === id) {
        const nextVal = p.homologado === undefined ? false : !p.homologado;
        const newEstado = nextVal ? 'Activo' as PersonalEstado : 'Acceso Restringido' as PersonalEstado;
        addToast(`${p.nombre} marcado como ${nextVal ? 'HOMOLOGADO' : 'NO HOMOLOGADO'}.`, nextVal ? 'success' : 'warning');
        return { 
          ...p, 
          homologado: nextVal,
          estado: newEstado 
        };
      }
      return p;
    }));
  };

  const handleCreateNewPersonal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDni.trim() || newDni.length < 8) {
      addToast('Por favor ingrese un DNI vÃ¡lido (8 dÃ­gitos).', 'error');
      return;
    }
    if (!newNombre.trim()) {
      addToast('Por favor ingrese el nombre del personal.', 'error');
      return;
    }

    const currentHourString = new Date().toTimeString().split(' ')[0];
    const currentDateString = new Date().toISOString().slice(0, 10);

    const initialEstado: PersonalEstado = newHomologado ? 'Activo' : 'Acceso Restringido';

    const newPers: RegistroPersonal = {
      id: `PERS-${Date.now()}`,
      dni: newDni,
      nombre: newNombre.trim(),
      rol: newRolPersonal,
      empresa: 'MLT Logistics',
      fechaIngreso: currentDateString,
      horaIngreso: currentHourString,
      eppAprobado: true,
      induccionAprobada: true,
      estado: initialEstado,
      observaciones: newObsPersonal.trim() || 'Ingreso exitoso a Base de Datos - MLT',
      licenciaConducir: newRolPersonal === 'Chofer' ? (newLicencia.toUpperCase().trim() || `Q${newDni}`) : undefined,
      codigoMTC: newRolPersonal === 'Chofer' ? (newMtc.toUpperCase().trim() || `MTC-${newDni}`) : undefined,
      homologado: newHomologado,
    };

    setPersonales(prev => [newPers, ...prev]);
    setIsNewPersonalModalOpen(false);

    // Register log line to system logger!
    const newLog: OperacionLog = {
      id: `log-${Date.now()}`,
      timestamp: currentHourString,
      unidad: `DNI-${newDni.substring(4)}`,
      mensaje: `Ingreso registrado para personal MLT ${newNombre} (${newRolPersonal}). Estado homologaciÃ³n: ${newHomologado ? 'Homologado' : 'No Homologado'}.`,
      tipo: newHomologado ? 'success' : 'warning'
    };
    setLogs(prev => [newLog, ...prev]);

    // Reset fields
    setNewDni('');
    setNewNombre('');
    setNewObsPersonal('');
    setNewTemperatura('36.5');
    setNewLicencia('');
    setNewMtc('');
    setNewHomologado(true);
    addToast(`Ingreso registrado para ${newPers.nombre}`, 'success');
  };

  // Vehicle registry control actions
  const handleToggleVehiculoHomologado = (id: string) => {
    setVehiculos(prev => prev.map(v => {
      if (v.id === id) {
        const nextVal = !v.homologado;
        const newEstado = nextVal ? 'Activo' as VehiculoEstado : 'Acceso Restringido' as VehiculoEstado;
        addToast(`Placa ${v.placa} marcada como ${nextVal ? 'HOMOLOGADA' : 'NO HOMOLOGADA'}.`, nextVal ? 'success' : 'warning');
        return { 
          ...v, 
          homologado: nextVal,
          estado: newEstado 
        };
      }
      return v;
    }));
  };

  const handleCreateNewVehiculo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPlaca = newVehiculoPlaca.trim().toUpperCase();
    if (!cleanPlaca) {
      addToast('Por favor ingrese una placa vÃ¡lida.', 'error');
      return;
    }

    const currentHourString = new Date().toTimeString().split(' ')[0];
    const currentDateString = new Date().toISOString().slice(0, 10);

    const isAuthorized = newVehiculoHomologado;
    const initialEstado: VehiculoEstado = isAuthorized ? 'Activo' : 'Acceso Restringido';

    const newVeh: RegistroVehiculo = {
      id: `VEH-${Date.now()}`,
      placa: cleanPlaca,
      tipo: newVehiculoTipo,
      capacidadM3: Number(newVehiculoCapacidadM3) || 45,
      capacidadTn: Number(newVehiculoCapacidadTn) || 12,
      empresa: 'MLT Logistics',
      conductorAsignado: newVehiculoConductor.trim() || undefined,
      homologado: newVehiculoHomologado,
      estado: initialEstado,
      fechaIngreso: currentDateString,
      observaciones: newVehiculoObs.trim() || 'Unidad ingresada con Ã©xito.'
    };

    setVehiculos(prev => [newVeh, ...prev]);
    setIsNewVehiculoModalOpen(false);

    // Register log line to system logger!
    const newLog: OperacionLog = {
      id: `log-${Date.now()}`,
      timestamp: currentHourString,
      unidad: cleanPlaca,
      mensaje: `VehÃ­culo registrado: Placa ${cleanPlaca} (${newVehiculoTipo}). Cap.: ${newVeh.capacidadM3}mÂ³ / ${newVeh.capacidadTn} TN.`,
      tipo: isAuthorized ? 'success' : 'warning'
    };
    setLogs(prev => [newLog, ...prev]);

    // Reset fields
    setNewVehiculoPlaca('');
    setNewVehiculoTipo('FurgÃ³n');
    setNewVehiculoCapacidadM3('');
    setNewVehiculoCapacidadTn('');
    setNewVehiculoConductor('');
    setNewVehiculoHomologado(true);
    setNewVehiculoObs('');
    addToast(`VehÃ­culo ${cleanPlaca} registrado correctamente`, 'success');
  };

  // Reset demo back to state
  const resetDemoState = () => {
    setCargas(INITIAL_CARGAS);
    setUnidades(INITIAL_UNIDADES);
    setLogs(INITIAL_LOGS);
    setPersonales(INITIAL_PERSONAL);
    setVehiculos(INITIAL_VEHICULOS);
    setGlobalSearch('');
    setCargaStatusFilter('Todos los Estados');
    setUnidadStatusFilter('Todos');
    setPersonalRoleFilter('Todos');
    setPersonalStatusFilter('Todos');
    setVehiculoTypeFilter('Todos');
    setVehiculoStatusFilter('Todos');
    setCdCapacity(84);
    addToast('Sistema restablecido a los valores originales de diseÃ±o.', 'info');
  };

  return (
    <div className="min-h-screen bg-[#faf9ff] text-[#051a3e] font-sans antialiased flex flex-col md:flex-row relative">
      
      {/* Toast notifications container */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              className={`p-3.5 rounded-lg shadow-lg border text-sm flex items-start gap-2.5 bg-white ${
                toast.type === 'success' ? 'border-emerald-250 border-l-4 border-l-emerald-500 text-slate-800' :
                toast.type === 'warning' ? 'border-amber-250 border-l-4 border-l-amber-500 text-slate-800' :
                toast.type === 'error' ? 'border-red-250 border-l-4 border-l-red-500 text-slate-800' :
                'border-sky-250 border-l-4 border-l-sky-500 text-slate-800'
              }`}
            >
              {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />}
              {toast.type === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />}
              {toast.type === 'error' && <X className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />}
              {toast.type === 'info' && <Info className="w-5 h-5 text-sky-500 shrink-0 mt-0.5" />}
              <div className="flex-1 text-xs font-medium leading-relaxed">{toast.text}</div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* SIDEBAR */}
      <aside className="w-full md:w-64 bg-white border-r border-[#e1e2ec] flex flex-col shrink-0">
        
        {/* Logistics Hub Header */}
        <div className="p-5 border-b border-[#e1e2ec] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-[#003d9b] flex items-center justify-center text-white font-bold">
              LH
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#003c96] tracking-tight">Logistics Hub</h1>
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest leading-none mt-0.5">Enterprise Suite</p>
            </div>
          </div>
        </div>

        {/* Transportation Agency Branding Section */}
        <div className="p-4 bg-[#f1f3ff] mx-4 my-4 rounded">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white rounded shadow-sm text-[#003d9b]">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase text-[#051a3e] tracking-tight">TRANSPORTE MLT</h3>
              <p className="text-[11px] text-slate-500 font-medium leading-tight mt-0.5">Logistics Management</p>
            </div>
          </div>
        </div>

        {/* Main Side Navigation Menu */}
        <nav className="flex-1 px-3 space-y-1">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 py-2">
            Operaciones Centrales
          </div>
          
          <button
            id="tab-btn-programacion"
            onClick={() => {
              setActiveTab('programacion');
              addToast('Pantalla: ProgramaciÃ³n de Cargas seleccionada', 'info');
            }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded text-sm font-medium transition-all ${
              activeTab === 'programacion'
                ? 'bg-[#003d9b]/10 text-[#003d9b]'
                : 'text-[#4f5f7b] hover:bg-[#faf9ff] hover:text-[#003d9b]'
            }`}
          >
            <Calendar className={`w-4 h-4 shrink-0 ${activeTab === 'programacion' ? 'text-[#003d9b]' : 'text-slate-400'}`} />
            <span>ProgramaciÃ³n</span>
          </button>

          <button
            id="tab-btn-ciclocd"
            onClick={() => {
              setActiveTab('ciclo-cd');
              addToast('Pantalla: Seguimiento de CD seleccionada', 'info');
            }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded text-sm font-medium transition-all ${
              activeTab === 'ciclo-cd'
                ? 'bg-[#003d9b]/10 text-[#003d9b]'
                : 'text-[#4f5f7b] hover:bg-[#faf9ff] hover:text-[#003d9b]'
            }`}
          >
            <RefreshCw className={`w-4 h-4 shrink-0 ${activeTab === 'ciclo-cd' ? 'text-[#003d9b]' : 'text-slate-400'}`} />
            <span>Ciclo de Vida CD</span>
          </button>

          <div className="pt-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 py-2">
            Recursos
          </div>

          {/* Interactive additional tabs under RECURSOS */}
          <button
            id="sub-btn-vehiculos"
            onClick={() => {
              setActiveTab('vehiculos');
              addToast('Pantalla: Base de VehÃ­culos seleccionada', 'info');
            }}
            className={`w-full flex items-center justify-between px-4 py-2.5 rounded text-sm font-medium transition-all ${
              activeTab === 'vehiculos'
                ? 'bg-[#003d9b]/10 text-[#003d9b]'
                : 'text-[#4f5f7b] hover:bg-[#faf9ff] hover:text-[#003d9b]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Truck className={`w-4 h-4 ${activeTab === 'vehiculos' ? 'text-[#003d9b]' : 'text-slate-400'}`} />
              <span>Mis VehÃ­culos</span>
            </div>
            <span className="bg-[#f1f3ff] text-[#003d9b] font-bold text-[10px] px-1.5 py-0.5 rounded-full">
              {vehiculos.filter(v => v.estado === 'Activo').length} Activos
            </span>
          </button>

          <button
            id="sub-btn-documentacion"
            onClick={() => {
              addToast('Abriendo biblioteca de guÃ­as y manifiestos de despacho.', 'info');
            }}
            className="w-full flex items-center justify-between px-4 py-2 text-sm font-medium text-slate-600 hover:bg-[#faf9ff] hover:text-[#003d9b] rounded transition-all"
          >
            <div className="flex items-center gap-3">
              <FileText className="w-4 h-4 text-slate-400" />
              <span>DocumentaciÃ³n</span>
            </div>
            <span className="bg-amber-50 text-amber-700 font-bold text-[10px] px-1.5 py-0.5 rounded-full">
              GuÃ­as
            </span>
          </button>

          <button
            id="sub-btn-ingreso-personal"
            onClick={() => {
              setActiveTab('ingreso-personal');
              addToast('Pantalla: Ingreso de Personal seleccionada', 'info');
            }}
            className={`w-full flex items-center justify-between px-4 py-2.5 rounded text-sm font-medium transition-all ${
              activeTab === 'ingreso-personal'
                ? 'bg-[#003d9b]/10 text-[#003d9b]'
                : 'text-[#4f5f7b] hover:bg-[#faf9ff] hover:text-[#003d9b]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Users className={`w-4 h-4 ${activeTab === 'ingreso-personal' ? 'text-[#003d9b]' : 'text-slate-400'}`} />
              <span>Ingreso de Personal</span>
            </div>
            <span className="bg-emerald-55 text-emerald-800 font-bold text-[10px] px-1.5 py-0.5 rounded-full">
              {personales.filter(p => p.estado === 'Activo').length} Activos
            </span>
          </button>
        </nav>

        {/* BOTTOM WIDGET: Interactive Capacity Sliders and state simulation toggle */}
        <div className="p-4 border-t border-[#e1e2ec] bg-slate-50">
          
          <div className="mb-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold text-slate-500">Estado del CD</span>
              <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded ${
                cdCapacity > 90 ? 'bg-red-50 text-red-700' :
                cdCapacity > 75 ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'
              }`}>
                {cdCapacity}% Capacidad
              </span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-300 ${
                  cdCapacity > 90 ? 'bg-red-500' : 
                  cdCapacity > 75 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${cdCapacity}%` }}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="text-[10px] text-slate-400">Regular capacidad:</span>
              <input 
                type="range" 
                min="30" 
                max="100" 
                value={cdCapacity} 
                onChange={(e) => setCdCapacity(Number(e.target.value))}
                className="w-20 accent-[#003d9b] h-1"
                title="Simular saturaciÃ³n de terminal"
              />
            </div>
          </div>

          {/* SIMULATION CONTROLLERS AND LOG OUTPUTS */}
          <div className="border-t border-slate-200 pt-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${isSimulating ? 'bg-emerald-500 animate-ping' : 'bg-slate-400'}`}></span>
                <span className="text-[10px] font-bold text-slate-500">SimulaciÃ³n en Vivo</span>
              </div>
              <button 
                onClick={() => {
                  setIsSimulating(!isSimulating);
                  addToast(isSimulating ? 'SimulaciÃ³n en tiempo real pausada' : 'SimulaciÃ³n en tiempo real reactivada', isSimulating ? 'warning' : 'success');
                }}
                className={`p-1 rounded text-xs transition-colors ${
                  isSimulating ? 'bg-amber-100 hover:bg-amber-200 text-amber-800' : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800'
                }`}
                title={isSimulating ? "Pausar actualizaciÃ³n en tiempo real" : "Reactivar actualizaciÃ³n en tiempo real"}
              >
                {isSimulating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
            </div>
            
            <p className="text-[10px] text-slate-400 leading-normal">
              Simule cargas automÃ¡ticas y cambio de estados para probar flujos.
            </p>

            <div className="mt-2.5 flex items-center gap-1.5">
              <button
                onClick={resetDemoState}
                className="w-full text-center py-1 bg-white border border-[#e1e2ec] hover:border-[#003d9b] text-[#003d9b] text-[10px] rounded font-semibold transition"
              >
                Resetear Demo
              </button>
            </div>
          </div>

        </div>

      </aside>

      {/* MAIN CONTAINER */}
      <main className="flex-1 min-w-0 flex flex-col bg-[#faf9ff]">
        
        {/* TOP BAR / HEADER */}
        <header className="h-16 bg-white border-b border-[#e1e2ec] px-4 md:px-8 flex items-center justify-between shrink-0 sticky top-0 z-30">
          
          {/* Search Box */}
          <div className="relative w-full max-w-md">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="Buscar cargas, rutas o placas..."
              value={globalSearch}
              onChange={(e) => {
                setGlobalSearch(e.target.value);
                // Return to first page of results
                setCargasPage(1);
                setUnidadesPage(1);
              }}
              className="w-full pl-9 pr-4 py-2.5 bg-[#f4f5f9] text-sm text-[#051a3e] font-sans rounded border-0 focus:ring-2 focus:ring-[#003d9b]/20 focus:bg-white focus:outline-none transition-all"
            />
            {globalSearch && (
              <button 
                onClick={() => setGlobalSearch('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-semibold"
              >
                Limpiar
              </button>
            )}
          </div>

          {/* Controls: Notifications, Settings, Profile */}
          <div className="flex items-center gap-4">
            
            {/* Realtime Connection Pulser */}
            <div className="hidden lg:flex items-center gap-2 bg-[#f1f3ff] py-1.5 px-3 rounded text-xs font-medium text-[#003d9b]">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse-slow"></span>
              <span>Terminal Activa: CD-LurÃ­n</span>
            </div>

            {/* Notification alert bell dropdown toggle */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotificationsDropdown(!showNotificationsDropdown);
                  setShowSettingsDropdown(false);
                }}
                className="p-2 text-slate-500 bg-white border border-[#e1e2ec] hover:bg-[#faf9ff] rounded-full relative transition"
                title="Historial de logs en tiempo real"
              >
                <Bell className="w-4.5 h-4.5" />
                <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              
              {showNotificationsDropdown && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-[#e1e2ec] rounded shadow-xl z-50 overflow-hidden">
                  <div className="p-3 bg-[#f1f3ff] border-b border-[#e1e2ec] flex items-center justify-between">
                    <span className="text-xs font-bold text-[#003d9b]">LOGS EN TIEMPO REAL</span>
                    <button 
                      onClick={() => {
                        setLogs(INITIAL_LOGS);
                        addToast('Historial restablecido', 'info');
                      }}
                      className="text-[10px] text-slate-500 hover:text-[#003d9b] underline"
                    >
                      Limpiar
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                    {logs.map((log) => (
                      <div key={log.id} className="p-2.5 hover:bg-slate-50 text-xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono bg-[#f1f3ff] px-1 py-0.2 rounded text-[10px] text-[#003d9b] font-bold">
                            {log.unidad}
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium">
                            {log.timestamp}
                          </span>
                        </div>
                        <p className="text-slate-600 leading-tight">{log.mensaje}</p>
                      </div>
                    ))}
                  </div>
                  <div className="p-2 bg-slate-50 text-center border-t border-slate-100">
                    <span className="text-[10px] text-slate-400">Viendo Ãºltimas {logs.length} actividades</span>
                  </div>
                </div>
              )}
            </div>

            {/* Settings Quick Config Control */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowSettingsDropdown(!showSettingsDropdown);
                  setShowNotificationsDropdown(false);
                }}
                className="p-2 text-slate-500 bg-white border border-[#e1e2ec] hover:bg-[#faf9ff] rounded-full transition"
                title="Ajustes de Interfaz"
              >
                <Settings className="w-4.5 h-4.5" />
              </button>

              {showSettingsDropdown && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-[#e1e2ec] rounded shadow-xl z-50 p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 text-left">Filtros Avanzados</h4>
                  <div className="space-y-2 text-xs">
                    <button 
                      onClick={() => {
                        setCargas(prev => {
                          addToast('Todas las placas cargadas de forma masiva para simulaciÃ³n', 'success');
                          return prev.map(c => ({...c, placaConf: c.placaConf || 'XYZ-' + Math.floor(100 + Math.random() * 899)}));
                        });
                        setShowSettingsDropdown(false);
                      }}
                      className="w-full text-left p-1.5 hover:bg-slate-50 rounded"
                    >
                      ðŸš— Auto-asignar Placas
                    </button>
                    <button 
                      onClick={() => {
                        setUnidades(prev => {
                          addToast('Simulada aceleraciÃ³n de todos los vehÃ­culos en proceso', 'info');
                          return prev.map(u => u.estado === 'INICIADO' ? {...u, progresoBultos: 85} : u);
                        });
                        setShowSettingsDropdown(false);
                      }}
                      className="w-full text-left p-1.5 hover:bg-slate-50 rounded text-amber-700"
                    >
                      âš¡ Acelerar procesos de carga (85%)
                    </button>
                    <button 
                      onClick={() => {
                        addToast('Modo diagnÃ³stico exportado a consola.', 'success');
                        console.log({ cargas, unidades, logs });
                        setShowSettingsDropdown(false);
                      }}
                      className="w-full text-left p-1.5 hover:bg-slate-50 rounded text-[#003d9b] font-medium"
                    >
                      ðŸ“Š Exportar datos de depuraciÃ³n
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Avatar Profile */}
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-slate-300 border-2 border-white shadow-sm overflow-hidden shrink-0">
                <img 
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop" 
                  alt="Usuario" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-bold text-[#051a3e] leading-tight">I. LeÃ³n</p>
                <p className="text-[10px] text-slate-400 font-semibold leading-none mt-0.5">Supervisor CD</p>
              </div>
            </div>

          </div>

        </header>

        {/* CONTAINER WORKSPACE FLOW */}
        <div className="flex-1 p-4 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          
          {/* SCREEN 1: PROGRAMACIÃ“N DE CARGAS */}
          {activeTab === 'programacion' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              
              {/* BREADCRUMBS & MAIN TITLE */}
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-[#4f5f7b] flex items-center gap-1.5 mb-1.5">
                  <span>PORTAL</span>
                  <span>/</span>
                  <span className="text-[#0c56d0]">PROGRAMACIÃ“N DE CARGAS</span>
                </div>
                <h2 className="text-3xl font-extrabold text-[#051a3e] tracking-tight">ProgramaciÃ³n de Cargas</h2>
                <p className="text-sm text-slate-500 font-medium leading-relaxed mt-1">
                  Gestione y asigne vehÃ­culos a los despachos programados por el sistema central.
                </p>
              </div>

              {/* KPIS STATS ROW (3 Card Layout) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                
                {/* CARD 1 - PENDIENTAS POR CONFIRMAR */}
                <div 
                  onClick={() => {
                    setCargaStatusFilter('Pendiente');
                    setCargasPage(1);
                    addToast('Filtrando tabla por cargamentos pendientes de asignaciÃ³n', 'info');
                  }}
                  className={`bg-white border rounded p-4 shadow-sm relative overflow-hidden group cursor-pointer transition-all duration-200 hover:shadow-md ${
                    cargaStatusFilter === 'Pendiente' ? 'border-[#003d9b] ring-2 ring-[#003d9b]/10 bg-blue-50/20' : 'border-[#e1e8ff]'
                  }`}
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    PENDIENTE POR CONFIRMAR
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-extrabold text-[#003d9b] tracking-tight">{pendingConfirmCount}</span>
                    <span className="text-xs font-semibold text-slate-500">Cargas</span>
                  </div>
                  {/* Subtle graphical bar at the bottom */}
                  <div className="absolute bottom-0 inset-x-0 h-1 bg-[#003d9b]/15 group-hover:bg-[#003d9b] transition-colors" />
                </div>

                {/* CARD 2 - VOLUMEN TOTAL */}
                <div 
                  onClick={() => {
                    setCargaStatusFilter('Todos los Estados');
                    setCargasPage(1);
                    addToast('Reseteado filtro. Visualizando volumen consolidado total', 'info');
                  }}
                  className={`bg-white border rounded p-4 shadow-sm relative overflow-hidden group cursor-pointer transition-all duration-200 hover:shadow-md ${
                    cargaStatusFilter === 'Todos los Estados' ? 'border-[#e1e8ff] hover:border-[#003d9b]' : 'border-[#e1e8ff]'
                  }`}
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    VOLUMEN TOTAL
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-extrabold text-slate-800 tracking-tight">
                      {totalVolumenCargas.toLocaleString('en-US')}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">mÂ³</span>
                  </div>
                  <div className="absolute bottom-0 inset-x-0 h-1 bg-slate-100 group-hover:bg-[#003d9b] transition-colors" />
                </div>

                {/* CARD 3 - BULTOS TOTAL (With custom highlighted left border as seen in the mockup) */}
                <div className="bg-white border border-[#e1e8ff] rounded p-4 shadow-sm relative overflow-hidden group border-l-4 border-l-red-500">
                  <div className="text-xs font-bold uppercase tracking-wider text-red-600 mb-1">
                    BULTOS TOTAL
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-extrabold text-red-600 tracking-tight">
                      {totalBultosCargas.toLocaleString('en-US')}
                    </span>
                    <span className="text-xs font-extrabold text-slate-500 uppercase">BULTOS</span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-1.5 leading-none">
                    * Consolidated demand for active routes
                  </p>
                </div>

              </div>

              {/* MAIN SCHEDULING WORKSPACE AREA (Table container) */}
              <div className="bg-white border border-[#e1e2ec] rounded shadow-sm overflow-hidden">
                
                {/* Table Header Filter and Header Area */}
                <div className="p-4 md:p-5 border-b border-[#e1e2ec] bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-bold text-slate-700">ConfirmaciÃ³n de Servicio</span>
                  </div>

                  {/* Filter selector dropdown */}
                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <label className="text-xs font-semibold text-slate-400">Filtrar por:</label>
                    <div className="relative">
                      <select 
                        id="carga-filter"
                        value={cargaStatusFilter}
                        onChange={(e) => {
                          setCargaStatusFilter(e.target.value);
                          setCargasPage(1);
                        }}
                        className="appearance-none bg-[#f4f5f9] border border-[#e1e2ec] text-xs font-bold text-[#051a3e] py-1.5 pl-3 pr-8 rounded focus:outline-none focus:border-[#003d9b] cursor-pointer"
                      >
                        <option value="Todos los Estados">Todos los Estados</option>
                        <option value="Pendiente">Pendiente</option>
                        <option value="En Proceso">En Proceso</option>
                        <option value="Asignado">Asignado</option>
                        <option value="Pendiente Placa">Pendiente Placa</option>
                      </select>
                      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
                    </div>
                  </div>

                </div>

                {/* Table implementation */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-[#e1e2ec] text-slate-500 uppercase tracking-wider text-[11px] font-bold">
                        <th className="py-3 px-4 w-10 text-center"></th>
                        <th className="py-3 px-4">FECHA</th>
                        <th className="py-3 px-4">RUTA</th>
                        <th className="py-3 px-4 text-right">BULTOS</th>
                        <th className="py-3 px-4 text-right">VOLUMEN (M3)</th>
                        <th className="py-3 px-4">PLACA CONF.</th>
                        <th className="py-3 px-4 text-center">ESTADO</th>
                        <th className="py-3 px-4 text-right">CONFIRMAR</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ebecf0]">
                      {paginatedCargas.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-12 text-center text-slate-400 text-sm font-medium">
                            No se encontraron Ã³rdenes registradas para los filtros indicados.
                          </td>
                        </tr>
                      ) : (
                        paginatedCargas.map((carga) => {
                          const isExpanded = expandedCargaId === carga.id;
                          return (
                            <React.Fragment key={carga.id}>
                              {/* Main Row */}
                              <tr className={`hover:bg-[#f1f3ff]/40 transition-colors ${isExpanded ? 'bg-blue-50/10' : ''}`}>
                                
                                {/* Caret expand */}
                                <td className="py-3.5 px-4 text-center">
                                  <button
                                    onClick={() => setExpandedCargaId(isExpanded ? null : carga.id)}
                                    className="p-1 text-slate-400 hover:text-[#003d9b] hover:bg-slate-100 rounded transition"
                                    title="Ver detalles de la carga"
                                  >
                                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                  </button>
                                </td>

                                {/* Fecha */}
                                <td className="py-3.5 px-4 text-xs font-semibold text-slate-600">
                                  {carga.fecha}
                                </td>

                                {/* Ruta */}
                                <td className="py-3.5 px-4 text-xs font-bold text-slate-800 tracking-tight">
                                  {carga.ruta}
                                </td>

                                {/* Bultos */}
                                <td className="py-3.5 px-4 text-xs font-semibold text-slate-700 text-right">
                                  {carga.bultos}
                                </td>

                                {/* Volumen */}
                                <td className="py-3.5 px-4 text-xs font-bold text-slate-700 text-right font-mono">
                                  {carga.volumen}
                                </td>

                                {/* Placa Conf */}
                                <td className="py-3.5 px-4 text-xs">
                                  <div className="space-y-1">
                                    {carga.placaConf ? (
                                      <div className="flex items-center gap-1">
                                        <span className="font-mono text-xs font-bold text-[#003d9b] bg-[#f0f3ff] px-2 py-0.5 rounded border border-[#d8e2ff]">
                                          {carga.placaConf}
                                        </span>
                                        {carga.placaAlerta && (
                                          <span className="text-amber-500 text-[10px]" title="Pendiente de verificaciÃ³n">âš ï¸</span>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-[10px] bg-amber-50 text-amber-700 py-0.5 px-1.5 rounded font-semibold uppercase tracking-wider">Falta Placa</span>
                                    )}
                                    <div className="flex flex-col gap-1 mt-1">
                                      {carga.chofer ? (
                                        <div className="flex flex-col text-[11px] text-slate-700 font-medium">
                                          <span>ðŸ‘¨ {carga.chofer}</span>
                                          {carga.choferDni && (
                                            <span className="text-[9px] text-slate-400 font-mono">
                                              DNI: {carga.choferDni} {carga.choferLicencia ? `| L: ${carga.choferLicencia}` : ''}
                                            </span>
                                          )}
                                        </div>
                                      ) : (
                                        <span className="text-[10px] text-slate-400 italic">Sin chofer</span>
                                      )}
                                      {carga.estibas !== undefined && carga.estibas !== null && (
                                        <span className="text-[#003d9b] font-bold text-[10px] mt-0.5">
                                          ðŸ“¦ {carga.estibas} Estibadores Asig.
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </td>

                                {/* Estado badge */}
                                <td className="py-3.5 px-4 text-center">
                                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                    carga.estado === 'Asignado' ? 'bg-green-50 text-green-700 border border-green-200' :
                                    carga.estado === 'En Proceso' ? 'bg-sky-50 text-sky-700 border border-sky-200' :
                                    carga.estado === 'Pendiente Placa' ? 'bg-red-50 text-red-700 border border-red-200' :
                                    'bg-amber-50 text-amber-700 border border-amber-200'
                                  }`}>
                                    {carga.estado === 'Pendiente' && 'â— Pendiente'}
                                    {carga.estado === 'En Proceso' && 'â— En Proceso'}
                                    {carga.estado === 'Asignado' && 'âœ” Asignado'}
                                    {carga.estado === 'Pendiente Placa' && 'â— Pendiente Placa'}
                                  </span>
                                </td>

                                {/* Confirmation fast trigger buttons: P, C, E */}
                                <td className="py-3.5 px-4 text-right">
                                  <div className="inline-flex gap-1">
                                    <button
                                      onClick={() => handleCargaAction(carga.id, 'P')}
                                      className="h-6 px-1.5 rounded bg-[#0052cc] text-white text-[10px] font-bold flex items-center gap-1 hover:bg-[#003c96] transition shadow-xs"
                                      title="P = Configurar Placa"
                                    >
                                      <span>P</span>
                                      <span className="text-[9px] font-medium text-white/80 hidden sm:inline">Placa</span>
                                    </button>
                                    <button
                                      onClick={() => handleCargaAction(carga.id, 'C')}
                                      className="h-6 px-1.5 rounded bg-amber-500 text-white text-[10px] font-bold flex items-center gap-1 hover:bg-amber-600 transition shadow-xs"
                                      title="C = Configurar Chofer"
                                    >
                                      <span>C</span>
                                      <span className="text-[9px] font-medium text-white/80 hidden sm:inline">Chofer</span>
                                    </button>
                                    <button
                                      onClick={() => handleCargaAction(carga.id, 'E')}
                                      className="h-6 px-1.5 rounded bg-emerald-600 text-white text-[10px] font-bold flex items-center gap-1 hover:bg-emerald-700 transition shadow-xs"
                                      title="E = Configurar Estibas"
                                    >
                                      <span>E</span>
                                      <span className="text-[9px] font-medium text-white/80 hidden sm:inline">Estibas</span>
                                    </button>
                                  </div>
                                </td>

                              </tr>

                              {/* Expanded Row Detail Details Pane */}
                              {isExpanded && (
                                <tr className="bg-slate-50/70 border-b border-[#e1e2ec]">
                                  <td colSpan={8} className="p-4 md:px-8">
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-left">
                                      
                                      {/* Route Timeline Diagram */}
                                      <div className="bg-white p-3.5 border border-slate-200 rounded shadow-xs">
                                        <h4 className="font-bold text-slate-700 uppercase tracking-wide mb-3 flex items-center gap-1.5">
                                          <MapPin className="w-4 h-4 text-[#003d9b]" />
                                          Ruta LogÃ­stica
                                        </h4>
                                        <div className="flex items-center gap-2 font-mono">
                                          <div className="bg-[#f0f2ff] p-1.5 rounded">
                                            <span className="font-bold text-[#003d9b]">LURIN (CD)</span>
                                          </div>
                                          <ArrowRight className="w-4 h-4 text-[#003d9b]" />
                                          <div className="bg-[#e6f4ea] p-1.5 rounded text-emerald-800">
                                            <span className="font-bold">{carga.ruta}</span>
                                          </div>
                                        </div>
                                        <p className="text-[10px] text-slate-500 mt-4 font-semibold uppercase tracking-wider">
                                          Estimado: ~380 KM. TrÃ¡nsito estimado de 4-6 Hrs.
                                        </p>
                                      </div>

                                      {/* Resources Assigned card */}
                                      <div className="bg-white p-3.5 border border-slate-200 rounded shadow-xs space-y-3">
                                        <h4 className="font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                                          <Truck className="w-4 h-4 text-[#003d9b]" />
                                          Recursos del Servicio
                                        </h4>
                                        <div className="divide-y divide-slate-100 text-[11px] space-y-1.5 pt-0.5">
                                          <div className="flex justify-between py-1 items-center">
                                            <span className="text-slate-400 font-semibold uppercase">VehÃ­culo (P)</span>
                                            {carga.placaConf ? (
                                              <span className="font-mono font-bold text-[#003d9b]">{carga.placaConf}</span>
                                            ) : (
                                              <button 
                                                onClick={() => handleCargaAction(carga.id, 'P')}
                                                className="text-[10px] text-[#0052cc] hover:underline font-bold"
                                              >
                                                + Asignar
                                              </button>
                                            )}
                                          </div>
                                          <div className="py-1 space-y-1">
                                            <div className="flex justify-between items-center">
                                              <span className="text-slate-400 font-semibold uppercase">Conductor (C)</span>
                                              {carga.chofer ? (
                                                <span className="font-semibold text-slate-700">{carga.chofer}</span>
                                              ) : (
                                                <button 
                                                  onClick={() => handleCargaAction(carga.id, 'C')}
                                                  className="text-[10px] text-amber-600 hover:underline font-bold"
                                                >
                                                  + Asignar
                                                </button>
                                              )}
                                            </div>
                                            {carga.chofer && (
                                              <div className="bg-amber-50/30 p-2 rounded text-[10px] space-y-1 font-mono text-slate-600 mt-1 border border-amber-200/50">
                                                <div className="flex justify-between">
                                                  <span className="text-slate-400">DNI:</span>
                                                  <span className="font-bold text-slate-800">{carga.choferDni || 'â€”'}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                  <span className="text-slate-400">Licencia:</span>
                                                  <span className="font-bold text-slate-800">{carga.choferLicencia || 'â€”'}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                  <span className="text-slate-400">Control MTC:</span>
                                                  <span className="font-bold text-slate-800">{carga.choferMtc || 'â€”'}</span>
                                                </div>
                                              </div>
                                            )}
                                          </div>
                                          <div className="flex justify-between py-1 items-center font-medium">
                                            <span className="text-slate-400 font-semibold uppercase">Estibas (E)</span>
                                            {carga.estibas ? (
                                              <span className="font-bold text-slate-700">{carga.estibas} operarios</span>
                                            ) : (
                                              <button 
                                                onClick={() => handleCargaAction(carga.id, 'E')}
                                                className="text-[10px] text-emerald-600 hover:underline font-bold"
                                              >
                                                + Registrar
                                              </button>
                                            )}
                                          </div>
                                        </div>
                                      </div>

                                      {/* Custom metrics overview & resetting */}
                                      <div className="bg-white p-3.5 border border-slate-200 rounded shadow-xs flex flex-col justify-between">
                                        <div>
                                          <h4 className="font-bold text-slate-700 uppercase tracking-wide mb-1.5 flex items-center gap-1.5">
                                            <Info className="w-4 h-4 text-[#003d9b]" />
                                            Consolidado e Instancias
                                          </h4>
                                          <p className="text-slate-500 font-medium">Bultos de despacho: <b className="text-slate-700">{carga.bultos} unidades</b></p>
                                          <p className="text-slate-500 font-medium mt-0.5">Volumen neto: <b className="text-slate-700">{carga.volumen} mÂ³</b></p>
                                        </div>
                                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                                          <span className="text-[10px] text-slate-400 font-mono">ID: {carga.id}</span>
                                          <button
                                            onClick={() => handleResetCarga(carga.id)}
                                            className="text-[10px] text-red-600 hover:text-red-700 font-bold uppercase tracking-wider bg-red-50 hover:bg-red-100 px-2.2 py-1 rounded transition"
                                            title="Reiniciar todos los campos y regresar a Pendiente"
                                          >
                                            Restablecer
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

                {/* Table Footer / Pagination */}
                <div className="p-4 border-t border-[#e1e2ec] bg-slate-50 flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-500">
                    Mostrando {(cargasPage - 1) * rowsPerPage + 1} a {Math.min(cargasPage * rowsPerPage, filteredCargas.length)} de {filteredCargas.length} registros
                  </span>
                  
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setCargasPage(prev => Math.max(1, prev - 1))}
                      disabled={cargasPage === 1}
                      className="px-2 py-1 rounded border border-[#e1e2ec] bg-white text-slate-600 hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      &lt;
                    </button>
                    {Array.from({ length: totalCargasPages }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setCargasPage(i + 1)}
                        className={`w-7 h-7 rounded font-bold transition flex items-center justify-center ${
                          cargasPage === i + 1
                            ? 'bg-[#003d9b] text-white'
                            : 'bg-white border border-[#e1e2ec] text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                    <button
                      onClick={() => setCargasPage(prev => Math.min(totalCargasPages, prev + 1))}
                      disabled={cargasPage === totalCargasPages}
                      className="px-2 py-1 rounded border border-[#e1e2ec] bg-white text-slate-600 hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      &gt;
                    </button>
                  </div>
                </div>

              </div>

              {/* D3-Alternative: Custom High-Fidelity Interactive Location Analytics */}
              <div className="bg-white p-5 border border-[#e1e2ec] rounded shadow-sm">
                <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Demanda de Bultos por Destino</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Comparativa consolidada en mÂ³ y bultos por canal macro-regiÃ³n</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="flex items-center gap-1.5 text-xs text-slate-500">
                      <span className="w-3 h-3 rounded bg-[#003d9b]" />
                      Bultos
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-slate-500">
                      <span className="w-3 h-3 rounded bg-amber-500" />
                      Volumen
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-1">
                  {cargas.slice(0, 4).map((c, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 rounded border border-slate-100 relative group overflow-hidden hover:border-[#003d9b]/20 transition-all">
                      <div className="text-xs font-bold text-slate-700">{c.ruta}</div>
                      <div className="mt-2 flex items-baseline gap-1.5">
                        <span className="text-lg font-bold text-[#003d9b]">{c.bultos}</span>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold">Bultos</span>
                      </div>
                      
                      {/* Interactive responsive SVG bar chart visual representation inside the bento grid */}
                      <div className="mt-2 w-full h-8 flex items-end gap-1">
                        <div 
                          className="h-full bg-[#003d9b] rounded-t w-6 transition-all duration-500"
                          style={{ height: `${(c.bultos / 1000) * 100}%` }}
                          title={`Bultos: ${c.bultos}`}
                        />
                        <div 
                          className="h-full bg-amber-500 rounded-t w-6 transition-all duration-500"
                          style={{ height: `${(c.volumen / 400) * 100}%` }}
                          title={`Volumen: ${c.volumen} mÂ³`}
                        />
                        <span className="text-[10px] text-slate-400 ml-auto font-mono">{c.volumen}mÂ³</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </motion.div>
          )}

          {/* SCREEN 2: SEGUIMIENTO DE CICLO DE VIDA (CD) */}
          {activeTab === 'ciclo-cd' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              
              {/* HEADER WITH EXPORT & REGISTER BUTTONS */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-extrabold text-[#051a3e] tracking-tight">Seguimiento de Ciclo de Vida (CD)</h2>
                  <p className="text-sm text-slate-500 font-medium leading-relaxed mt-1">
                    Monitoreo en tiempo real de vehÃ­culos y procesos de carga.
                  </p>
                </div>
                
                {/* Actions available in screen 2 */}
                <div className="flex items-center gap-3">
                  
                  {/* CSV Exporter Button */}
                  <button
                    onClick={() => {
                      addToast('Generando reporte en excel consolidado...', 'info');
                      setTimeout(() => {
                        // Create mock CSV content with dynamic current states
                        const headers = "ID,Placa,Ruta,Cita,Ingreso,InicioCarga,FinCarga,SalidaCD,Estado,Progreso\n";
                        const rows = unidades.map(u => `${u.id},${u.placa},${u.ruta},${u.horaCita},${u.ingreso},${u.inicioCarga},${u.finCarga},${u.salidaCD},${u.estado},${u.progresoBultos}%`).join("\n");
                        const blob = new Blob([headers + rows], { type: 'text/csv' });
                        const url = window.URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.setAttribute('href', url);
                        a.setAttribute('download', `CD_LIFE_CYCLE_REPORT_${new Date().toISOString().slice(0,10)}.csv`);
                        a.click();
                        addToast('Reporte exportado con Ã©xito para descarga.', 'success');
                      }, 1000);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-[#e1e2ec] hover:border-[#003d9b] text-[#003d9b] rounded text-xs font-semibold shadow-sm transition-all"
                    title="Exportar registros a CSV"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Exportar</span>
                  </button>

                  {/* Primary "Nuevo Registro" modal open button */}
                  <button
                    id="new-record-btn"
                    onClick={() => setIsNewRecordModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-[#003d9b] hover:bg-[#002d72] text-white rounded text-xs font-semibold shadow-sm transition-all ml-auto md:ml-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Nuevo Registro</span>
                  </button>

                </div>
              </div>

              {/* THREE KPIS STATUS METRICS ROW */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                
                {/* KPI CARD 1 - VEHICULOS EN PATIO */}
                <div className="bg-white border border-[#e1e8ff] rounded p-5 shadow-sm relative overflow-hidden flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">VEHÃCULOS EN PATIO</span>
                    <div className="p-1.5 bg-blue-50 text-[#003d9b] rounded">
                      <Truck className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <div className="text-4xl font-extrabold text-[#003d9b] tracking-tight">{unidades.length}</div>
                    <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold mt-1.5">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>12% vs ayer</span>
                    </div>
                  </div>
                </div>

                {/* KPI CARD 2 - EN PROCESO DE CARGA */}
                <div className="bg-white border border-[#e1e8ff] rounded p-5 shadow-sm relative overflow-hidden flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">EN PROCESO DE CARGA</span>
                    <div className="p-1.5 bg-blue-50 text-[#003d9b] rounded">
                      <Building className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    {/* Sum items carrying / Iniciado or tarde */}
                    <div className="text-4xl font-extrabold text-[#003d9b] tracking-tight">
                      {String(unidades.filter(u => u.estado === 'INICIADO' || u.estado === 'TARDE').length).padStart(2, '0')}
                    </div>
                    <div className="text-xs text-slate-400 font-semibold mt-1.5">
                      4 muelles disponibles
                    </div>
                  </div>
                </div>

                {/* KPI CARD 3 - TIEMPO PROMEDIO CD */}
                <div className="bg-white border border-[#e1e8ff] rounded p-5 shadow-sm relative overflow-hidden flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">TIEMPO PROMEDIO CD</span>
                    <div className="p-1.5 bg-blue-50 text-[#003d9b] rounded">
                      <Clock className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <div className="text-4xl font-extrabold text-[#003d9b] tracking-tight">01:42 h</div>
                    <div className="text-xs text-slate-400 font-semibold mt-1.5 flex items-center justify-between">
                      <span>Meta: 01:30h</span>
                      <span className="text-amber-500 font-bold text-[10px] bg-amber-50 px-1.5 py-0.2 rounded">Exceso actual: +12m</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* DETAILED LIFECYCLE TABLE CONTAINER */}
              <div className="bg-white border border-[#e1e2ec] rounded shadow-sm overflow-hidden">
                
                {/* Table Title and tabbed states filter */}
                <div className="p-4 md:p-5 border-b border-[#e1e2ec] bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Ciclo Detallado de Unidades</h3>
                  
                  {/* Todos | En Carga | Completados Filter Tabs */}
                  <div className="flex bg-[#f4f5f9] p-1 rounded gap-1 self-end sm:self-auto">
                    {(['Todos', 'En Carga', 'Completados'] as const).map((filterOpt) => (
                      <button
                        key={filterOpt}
                        onClick={() => {
                          setUnidadStatusFilter(filterOpt);
                          setUnidadesPage(1);
                        }}
                        className={`px-3 py-1 rounded text-xs font-bold transition-all ${
                          unidadStatusFilter === filterOpt
                            ? 'bg-white text-[#003d9b] shadow-sm'
                            : 'text-slate-500 hover:text-[#003d9b]'
                        }`}
                      >
                        {filterOpt}
                      </button>
                    ))}
                  </div>

                </div>

                {/* Detailed main table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-[#e1e2ec] text-slate-500 uppercase tracking-wider text-[11px] font-bold">
                        <th className="py-3 px-4 w-10 text-center"></th>
                        <th className="py-3 px-4">Placa</th>
                        <th className="py-3 px-4">Ruta</th>
                        <th className="py-3 px-4">Hora Cita</th>
                        <th className="py-3 px-4">Ingreso</th>
                        <th className="py-3 px-4">Inicio Carga</th>
                        <th className="py-3 px-4">Fin Carga</th>
                        <th className="py-3 px-4">Salida CD</th>
                        <th className="py-3 px-4">Tiempo Ciclo Total</th>
                        <th className="py-3 px-4 text-center">Estado</th>
                        <th className="py-3 px-4 text-center" style={{ width: '130px' }}>Bultos (C/T)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ebecf0]">
                      {paginatedUnidades.length === 0 ? (
                        <tr>
                          <td colSpan={11} className="py-12 text-center text-slate-400 text-sm font-medium">
                            No se registran unidades con los filtros seleccionados.
                          </td>
                        </tr>
                      ) : (
                        paginatedUnidades.map((u) => {
                          const isExpanded = expandedUnidadId === u.id;
                          return (
                            <React.Fragment key={u.id}>
                              
                              {/* Main row */}
                              <tr className={`hover:bg-[#f1f3ff]/40 transition-colors ${isExpanded ? 'bg-blue-50/10' : ''}`}>
                                
                                <td className="py-3 px-3 text-center">
                                  <button
                                    onClick={() => setExpandedUnidadId(isExpanded ? null : u.id)}
                                    className="p-1 text-slate-400 hover:text-[#003d9b] hover:bg-slate-100 rounded transition"
                                  >
                                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                  </button>
                                </td>

                                {/* Placa Badge */}
                                <td className="py-3 px-4 text-xs">
                                  <span className="font-mono bg-[#f1f3ff] text-[#003d9b] border border-[#d8e2ff] rounded px-2.5 py-1 text-[13px] font-bold tracking-wide">
                                    {u.placa}
                                  </span>
                                </td>

                                {/* Ruta */}
                                <td className="py-3 px-4 text-xs font-bold text-[#051a3e]">
                                  {u.ruta}
                                </td>

                                {/* Hora Cita */}
                                <td className="py-3 px-4 text-xs font-semibold text-slate-500">
                                  {u.horaCita}
                                </td>

                                {/* Ingreso (Styled as Mockup) */}
                                <td className="py-3 px-4 text-xs">
                                  {u.ingresoAlerta ? (
                                    <span className="font-mono text-[13px] font-semibold text-[#dc2626] bg-red-50 border border-red-100 px-1.5 py-0.5 rounded">
                                      {u.ingreso}
                                    </span>
                                  ) : (
                                    <span className="font-mono text-[13px] font-semibold text-[#10b981]">
                                      {u.ingreso}
                                    </span>
                                  )}
                                </td>

                                {/* Inicio Carga */}
                                <td className="py-3 px-4 text-xs">
                                  {u.inicioCarga === 'Pendiente' ? (
                                    <span className="italic font-medium text-slate-400">Pendiente</span>
                                  ) : (
                                    <span className="font-mono text-[13px] font-semibold text-slate-600">{u.inicioCarga}</span>
                                  )}
                                </td>

                                {/* Fin Carga */}
                                <td className="py-3 px-4 text-xs">
                                  {u.finCarga === '--:--:--' ? (
                                    <span className="text-slate-300 font-mono">--:--:--</span>
                                  ) : u.finCarga === 'Detenido' ? (
                                    <span className="italic font-bold text-red-500">Detenido</span>
                                  ) : (
                                    <span className="font-mono text-[13px] text-slate-600">{u.finCarga}</span>
                                  )}
                                </td>

                                {/* Salida CD */}
                                <td className="py-3 px-4 text-xs">
                                  {u.salidaCD === 'Pendiente' ? (
                                    <span className="italic font-medium text-slate-400">Pendiente</span>
                                  ) : u.salidaCD === 'Alerta' ? (
                                    <span className="font-semibold text-red-500 bg-red-50 border border-red-100 px-1.5 py-0.5 rounded">Alerta</span>
                                  ) : u.salidaCD === '--:--:--' ? (
                                    <span className="text-slate-300 font-mono">--:--:--</span>
                                  ) : (
                                    <span className="font-mono text-[13px] text-slate-600">{u.salidaCD}</span>
                                  )}
                                </td>

                                {/* Tiempo Ciclo Total */}
                                <td className="py-3 px-4 text-xs">
                                  {u.tiempoCicloTotal === 'Pending' ? (
                                    <span className="italic font-medium text-slate-400">Pending</span>
                                  ) : (
                                    <span className="font-semibold text-slate-600 font-mono">{u.tiempoCicloTotal}</span>
                                  )}
                                </td>

                                {/* Estado badge */}
                                <td className="py-3 px-4 text-center">
                                  <span className={`inline-flex items-center rounded px-2.5 py-0.5 text-[10px] font-bold ${
                                    u.estado === 'COMPLETADO' ? 'bg-[#e6f4ea] text-[#137333]' :
                                    u.estado === 'INICIADO' ? 'bg-blue-50 border border-blue-200 text-[#003d9b]' :
                                    u.estado === 'TARDE' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                                    'bg-red-50 text-red-700 border border-red-200'
                                  }`}>
                                    {u.estado}
                                  </span>
                                </td>

                                {/* Progress bar percentage */}
                                <td className="py-3 px-4 text-center">
                                  <div className="flex flex-col items-center gap-1">
                                    <span className="text-[11px] font-bold text-slate-700">{u.progresoBultos}%</span>
                                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                      <div 
                                        className={`h-full rounded-full transition-all duration-500 ${
                                          u.progresoBultos === 100 ? 'bg-[#003d9b]' :
                                          u.progresoBultos >= 50 ? 'bg-blue-500' :
                                          u.progresoBultos >= 15 ? 'bg-amber-500' : 'bg-red-500'
                                        }`}
                                        style={{ width: `${u.progresoBultos}%` }}
                                      />
                                    </div>
                                  </div>
                                </td>

                              </tr>

                              {/* Expanded Row Detail */}
                              {isExpanded && (
                                <tr className="bg-slate-50/70 border-b border-[#e1e2ec]">
                                  <td colSpan={11} className="p-4 md:px-8">
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-xs text-left">
                                      
                                      {/* Operation details */}
                                      <div className="bg-white p-3.5 border border-slate-200 rounded">
                                        <h4 className="font-bold text-slate-700 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                                          <Users className="w-3.5 h-3.5 text-[#003d9b]" />
                                          OperaciÃ³n & Conductor
                                        </h4>
                                        <div className="space-y-1 text-slate-600">
                                          <p>Conductor: <b>{u.conductor}</b></p>
                                          <p>Agencia: <b>{u.agenciaTransp}</b></p>
                                          <p>Muelle: <b>{u.muelle || 'No Asignado'}</b></p>
                                        </div>
                                      </div>

                                      {/* Step lifecycle checklist visual timeline */}
                                      <div className="bg-white p-3.5 border border-slate-200 rounded col-span-2">
                                        <h4 className="font-bold text-slate-700 uppercase tracking-wide mb-3 flex items-center gap-1.5">
                                          <Activity className="w-3.5 h-3.5 text-[#003d9b]" />
                                          Hitos del Proceso
                                        </h4>
                                        
                                        <div className="flex items-center justify-between relative">
                                          {/* Background connector line */}
                                          <div className="absolute top-1/2 left-3 right-3 h-0.5 bg-slate-250 font-semibold -translate-y-1/2 z-0"></div>
                                          
                                          {/* Step 1: Cita */}
                                          <div className="flex flex-col items-center z-10">
                                            <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-[10px] shadow-sm">
                                              âœ“
                                            </div>
                                            <span className="text-[10px] font-extrabold text-[#003d9b] mt-1">CITA</span>
                                            <span className="text-[9px] text-slate-400 bg-slate-50 px-1 rounded font-mono mt-0.5">{u.horaCita}</span>
                                          </div>

                                          {/* Step 2: Ingreso */}
                                          <div className="flex flex-col items-center z-10">
                                            <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-[10px] shadow-sm">
                                              âœ“
                                            </div>
                                            <span className="text-[10px] font-extrabold text-[#003d9b] mt-1">INGRESO</span>
                                            <span className="text-[9px] text-slate-400 bg-slate-50 px-1 rounded font-mono mt-0.5">{u.ingreso}</span>
                                          </div>

                                          {/* Step 3: Carga */}
                                          <div className="flex flex-col items-center z-10">
                                            <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] shadow-sm ${
                                              u.inicioCarga !== 'Pendiente' ? 'bg-emerald-500 text-white' : 'bg-slate-300 text-slate-600'
                                            }`}>
                                              {u.inicioCarga !== 'Pendiente' ? 'âœ“' : '3'}
                                            </div>
                                            <span className="text-[10px] font-extrabold mt-1">CARGA</span>
                                            <span className="text-[9px] text-slate-400 bg-slate-50 px-1 rounded font-mono mt-0.5">{u.inicioCarga}</span>
                                          </div>

                                          {/* Step 4: Salida */}
                                          <div className="flex flex-col items-center z-10">
                                            <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] shadow-sm ${
                                              u.estado === 'COMPLETADO' ? 'bg-[#003d9b] text-white' : 'bg-slate-300 text-slate-600'
                                            }`}>
                                              {u.estado === 'COMPLETADO' ? 'âœ“' : '4'}
                                            </div>
                                            <span className="text-[10px] font-extrabold mt-1">SALIDA</span>
                                            <span className="text-[9px] text-slate-400 bg-slate-50 px-1 rounded font-mono mt-0.5">{u.salidaCD}</span>
                                          </div>

                                        </div>

                                      </div>

                                      {/* Operational controls to manipulate lifecycle state */}
                                      <div className="bg-white p-3.5 border border-slate-200 rounded flex flex-col justify-between">
                                        <div>
                                          <h4 className="font-bold text-slate-700 uppercase tracking-wide mb-1 flex items-center gap-1.5">
                                            <Sliders className="w-3.5 h-3.5 text-[#003d9b]" />
                                            Acciones Demo
                                          </h4>
                                          <p className="text-slate-500 text-[11px] leading-tight">Proceda con los estados para simular control real de patio.</p>
                                        </div>
                                        {u.estado !== 'COMPLETADO' ? (
                                          <button
                                            onClick={() => handleCycleUnitStatus(u.id)}
                                            className="w-full mt-2 py-1.5 bg-[#003d9b] text-white rounded hover:bg-[#002d72] text-[11px] font-bold transition flex items-center justify-center gap-1"
                                          >
                                            <span>Siguiente Hito</span>
                                            <ArrowRight className="w-3.5 h-3.5" />
                                          </button>
                                        ) : (
                                          <div className="text-[11px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 p-1 rounded text-center mt-2">
                                            âœ“ Unidad Completada
                                          </div>
                                        )}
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

                {/* Table Footer / Pagination */}
                <div className="p-4 border-t border-[#e1e2ec] bg-slate-50 flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-500">
                    Mostrando {(unidadesPage - 1) * rowsPerPageCD + 1} a {Math.min(unidadesPage * rowsPerPageCD, filteredUnidades.length)} de {filteredUnidades.length} registros
                  </span>
                  
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setUnidadesPage(prev => Math.max(1, prev - 1))}
                      disabled={unidadesPage === 1}
                      className="px-2 py-1 rounded border border-[#e1e2ec] bg-white text-slate-600 hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      &lt;
                    </button>
                    {Array.from({ length: totalUnidadesPages }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setUnidadesPage(i + 1)}
                        className={`w-7 h-7 rounded font-bold transition flex items-center justify-center ${
                          unidadesPage === i + 1
                            ? 'bg-[#003d9b] text-white'
                            : 'bg-white border border-[#e1e2ec] text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                    <button
                      onClick={() => setUnidadesPage(prev => Math.min(totalUnidadesPages, prev + 1))}
                      disabled={unidadesPage === totalUnidadesPages}
                      className="px-2 py-1 rounded border border-[#e1e2ec] bg-white text-slate-600 hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      &gt;
                    </button>
                  </div>
                </div>

              </div>

            </motion.div>
          )}

          {/* SCREEN 3: INGRESO DE PERSONAL */}
          {activeTab === 'ingreso-personal' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* HEADER AREA */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-extrabold text-[#051a3e] tracking-tight">Base de Ingresos de Personal (MLT)</h2>
                  <p className="text-sm text-slate-500 font-medium leading-relaxed mt-1">
                    Vista Ãºnica de proveedor MLT Logistics. Control unificado de personal homologado y autorizado en CD LurÃ­n.
                  </p>
                </div>
                <button
                  id="add-personal-top-btn"
                  onClick={() => setIsNewPersonalModalOpen(true)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#003d9b] hover:bg-[#002d72] text-white rounded text-xs font-bold shadow-md transition-all self-start md:self-center"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>+ Agregar Registro</span>
                </button>
              </div>

              {/* THREE KPIS STATS ROW */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* CARD 1 */}
                <div className="bg-white border border-[#e1e8ff] rounded p-5 shadow-sm relative overflow-hidden flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-400">TOTAL REGISTRADOS (MLT)</span>
                    <div className="p-1.5 bg-blue-50 text-[#003d9b] rounded">
                      <Users className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <div className="text-4xl font-extrabold text-[#003d9b] tracking-tight">
                      {String(personales.length).padStart(2, '0')}
                    </div>
                    <div className="text-xs text-slate-400 font-medium mt-1">
                      Registros activos en la base de datos
                    </div>
                  </div>
                </div>

                {/* CARD 2 */}
                <div className="bg-white border border-[#e1e8ff] rounded p-5 shadow-sm relative overflow-hidden flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-400">PERSONAL HOMOLOGADO</span>
                    <div className="p-1.5 bg-emerald-50 text-emerald-750 rounded">
                      <UserCheck className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <div className="text-4xl font-extrabold text-emerald-600 tracking-tight">
                      {String(personales.filter(p => p.homologado !== false).length).padStart(2, '0')}
                    </div>
                    <div className="text-xs text-slate-400 font-medium mt-1">
                      Acceso total autorizado y habilitado
                    </div>
                  </div>
                </div>

                {/* CARD 3 */}
                <div className="bg-white border border-red-100 rounded p-5 shadow-sm relative overflow-hidden flex flex-col justify-between border-l-4 border-l-red-500">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-red-650">RESTRICCIONES (NO HOMOLOGADOS)</span>
                    <div className="p-1.5 bg-red-50 text-red-650 rounded">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <div className="text-4xl font-extrabold text-red-600 tracking-tight">
                      {String(personales.filter(p => p.homologado === false).length).padStart(2, '0')}
                    </div>
                    <div className="text-xs text-slate-400 font-medium mt-1">
                      Denegados por falta de homologaciÃ³n
                    </div>
                  </div>
                </div>
              </div>

              {/* DETAILED WORKSPACE TABLE (BASE DE INGRESOS COMPLETA) - SPANS FULL WIDTH */}
              <div className="bg-white border border-[#e1e2ec] rounded shadow-sm overflow-hidden w-full">
              <div className="p-4 md:p-5 border-b border-[#e1e2ec] bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#051a3e] uppercase tracking-wider">REGISTROS GENERALES</span>
                </div>

                {/* Filter boxes */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <label className="text-xs font-semibold text-slate-400 font-medium">Cargo:</label>
                    <select
                      value={personalRoleFilter}
                      onChange={(e) => {
                        setPersonalRoleFilter(e.target.value);
                        setPersonalesPage(1);
                      }}
                      className="bg-[#f4f5f9] border border-[#e1e2ec] text-xs font-bold text-[#051a3e] py-1 pl-2 pr-6 rounded focus:outline-none cursor-pointer"
                    >
                      <option value="Todos">Todos</option>
                      <option value="Chofer">Chofer</option>
                      <option value="Estiba">Estiba</option>
                      <option value="Coordinador">Coordinador</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <label className="text-xs font-semibold text-slate-400 font-medium">Acceso:</label>
                    <select
                      value={personalStatusFilter}
                      onChange={(e) => {
                        setPersonalStatusFilter(e.target.value);
                        setPersonalesPage(1);
                      }}
                      className="bg-[#f4f5f9] border border-[#e1e2ec] text-xs font-bold text-[#051a3e] py-1 pl-2 pr-6 rounded focus:outline-none cursor-pointer"
                    >
                      <option value="Todos">Todos</option>
                      <option value="Activo">Autorizado (Activo)</option>
                      <option value="Acceso Restringido">Denegado (Restringido)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-[#e1e2ec] text-slate-500 uppercase tracking-wider text-[11px] font-bold">
                      <th className="py-3 px-4 w-10 text-center"></th>
                      <th className="py-3 px-4">PERSONAL</th>
                      <th className="py-3 px-4">DOCUMENTO (DNI)</th>
                      <th className="py-3 px-4">CARGO</th>
                      <th className="py-3 px-4">EMPRESA</th>
                      <th className="py-3 px-4 text-center">HOMOLOGACIÃ“N</th>
                      <th className="py-3 px-4 text-center">ACCESO CD</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ebecf0]">
                    {paginatedPersonales.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-slate-400 text-sm font-medium">
                          No se encontraron registros de personal de MLT para los filtros indicados.
                        </td>
                      </tr>
                    ) : (
                      paginatedPersonales.map((p) => {
                        const isExpanded = expandedPersonalId === p.id;
                        const initials = p.nombre
                          .split(' ')
                          .filter(Boolean)
                          .slice(0, 2)
                          .map(n => n[0])
                          .join('')
                          .toUpperCase();

                        const isEmpHomologado = p.homologado !== false;

                        return (
                          <React.Fragment key={p.id}>
                            <tr className={`hover:bg-[#f1f3ff]/40 transition-colors ${isExpanded ? 'bg-blue-50/10' : ''}`}>
                              <td className="py-3.5 px-4 text-center">
                                <button
                                  onClick={() => setExpandedPersonalId(isExpanded ? null : p.id)}
                                  className="p-1 text-slate-400 hover:text-[#003d9b] hover:bg-slate-100 rounded transition"
                                  title="Ver detalle del fotocheck de seguridad"
                                >
                                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                </button>
                              </td>

                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-8 h-8 rounded-full bg-[#f1f3ff] flex items-center justify-center font-bold text-xs text-[#003d9b] border border-[#d8e2ff]">
                                    {initials}
                                  </div>
                                  <div>
                                    <div className="text-xs font-bold text-[#051a3e]">{p.nombre}</div>
                                    <span className="text-[9px] text-slate-400 font-semibold uppercase">{p.id}</span>
                                  </div>
                                </div>
                              </td>

                              <td className="py-3.5 px-4 text-xs font-bold text-slate-650 font-mono">
                                {p.dni}
                              </td>

                              <td className="py-3.5 px-4 text-xs">
                                <span className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold ${
                                  p.rol === 'Chofer' ? 'bg-blue-100 text-[#003d9b]' :
                                  p.rol === 'Coordinador' ? 'bg-purple-100 text-purple-800' :
                                  'bg-indigo-100 text-indigo-800'
                                }`}>
                                  {p.rol}
                                </span>
                              </td>

                              <td className="py-3.5 px-4 text-xs text-slate-600 font-semibold">
                                {p.empresa}
                              </td>

                              <td className="py-3.5 px-4 text-center">
                                <button
                                  onClick={() => handleToggleHomologado(p.id)}
                                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded text-[10px] font-bold border transition ${
                                    isEmpHomologado 
                                      ? 'bg-emerald-50 text-emerald-850 border-emerald-250 hover:bg-emerald-100' 
                                      : 'bg-rose-50 text-rose-850 border-rose-250 hover:bg-rose-100'
                                  }`}
                                  title="Haga clic para alternar homologaciÃ³n"
                                >
                                  <ShieldCheck className={`w-3.5 h-3.5 ${isEmpHomologado ? 'text-emerald-500' : 'text-rose-500'}`} />
                                  <span>{isEmpHomologado ? 'Homologado' : 'No Homologado'}</span>
                                </button>
                              </td>

                              <td className="py-3.5 px-4 text-center">
                                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                  isEmpHomologado ? 'bg-emerald-100 text-emerald-850' : 'bg-[#fff1f2] text-rose-800'
                                }`}>
                                  {isEmpHomologado ? 'â— Autorizado' : 'ðŸ›‘ Denegado'}
                                </span>
                              </td>
                            </tr>

                            {isExpanded && (
                              <tr className="bg-slate-50/70 border-b border-[#e1e2ec]">
                                <td colSpan={7} className="p-4 md:px-8">
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-left">
                                    <div className="bg-white p-3.5 border border-slate-200 rounded">
                                      <h4 className="font-bold text-slate-700 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                                        <ShieldCheck className="w-3.5 h-3.5 text-[#003d9b]" />
                                        InformaciÃ³n de HomologaciÃ³n
                                      </h4>
                                      <div className="space-y-1.5 text-slate-600">
                                        <p>Proveedor Ãšnico: <b>MLT Logistics</b></p>
                                        <p>Estatus General: <b className={isEmpHomologado ? "text-emerald-600" : "text-rose-600"}>{isEmpHomologado ? 'Socio Homologado y Vigente' : 'Incompleto'}</b></p>
                                        <p>Certificaciones S.S.O: <b>Habilitado CD LurÃ­n</b></p>
                                        <p>Fecha Registro: <b>{p.fechaIngreso}</b></p>
                                      </div>
                                    </div>

                                    <div className="bg-white p-3.5 border border-slate-200 rounded">
                                      <h4 className="font-bold text-slate-700 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                                        <Info className="w-3.5 h-3.5 text-[#003d9b]" />
                                        Detalles del Puesto
                                      </h4>
                                      <div className="space-y-1 text-slate-600">
                                        <p>Cargo: <b>{p.rol}</b></p>
                                        {p.rol === 'Chofer' ? (
                                          <>
                                            <p>Licencia: <b className="uppercase font-mono">{p.licenciaConducir || 'S/N'}</b></p>
                                            <p>CÃ³digo MTC: <b className="uppercase font-mono">{p.codigoMTC || 'S/N'}</b></p>
                                          </>
                                        ) : (
                                          <p className="text-slate-400 italic">No requiere licencia de conducir.</p>
                                        )}
                                        <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Obs: <span className="text-slate-700 font-medium normal-case font-sans">"{p.observaciones || 'Ninguna registrado.'}"</span></p>
                                      </div>
                                    </div>

                                    <div className="bg-white p-3.5 border border-slate-250 rounded shadow-xs relative overflow-hidden flex flex-col justify-between border-t-4 border-t-[#003d9b]">
                                      <div>
                                        <div className="flex items-center justify-between mb-2">
                                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">FOTOCHECK DIGITAL</span>
                                          <span className={`text-[8px] font-bold px-1.5 py-0.2 rounded-full ${
                                            isEmpHomologado ? 'bg-emerald-100 text-emerald-850' : 'bg-red-100 text-red-850'
                                          }`}>
                                            {isEmpHomologado ? 'ACTIVO' : 'RESTRINGIDO'}
                                          </span>
                                        </div>
                                        <div className="flex items-center gap-2.5">
                                          <div className="w-9 h-9 bg-slate-100 font-extrabold text-xs text-[#003d9b] rounded border flex items-center justify-center">
                                            {initials}
                                          </div>
                                          <div>
                                            <div className="text-[11px] font-bold text-slate-800 uppercase leading-none">{p.nombre}</div>
                                            <div className="text-[9px] text-slate-400 mt-1 font-mono font-bold uppercase">{p.rol}</div>
                                          </div>
                                        </div>
                                      </div>

                                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[9px] font-mono text-slate-400">
                                        <span>DNI: {p.dni}</span>
                                        <button
                                          onClick={() => {
                                            addToast(`Recreando QR para ${p.nombre}...`, 'success');
                                          }}
                                          className="text-[#003d9b] font-bold hover:underline"
                                        >
                                          Generar QR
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

              {/* Pagination */}
              <div className="p-4 border-t border-[#e1e2ec] bg-slate-50 flex items-center justify-between text-xs font-medium">
                <span className="text-slate-500 font-medium">
                  Mostrando {Math.min(filteredPersonales.length, (personalesPage - 1) * rowsPerPage + 1)}-{Math.min(filteredPersonales.length, personalesPage * rowsPerPage)} de {filteredPersonales.length} operarios MLT registrados
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setPersonalesPage(prev => Math.max(1, prev - 1))}
                    disabled={personalesPage === 1}
                    className="px-2 py-1 rounded border border-[#e1e2ec] bg-white text-slate-600 hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    &lt;
                  </button>
                  {Array.from({ length: totalPersonalesPages }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setPersonalesPage(i + 1)}
                      className={`w-7 h-7 rounded font-bold transition flex items-center justify-center ${
                        personalesPage === i + 1
                          ? 'bg-[#003d9b] text-white'
                          : 'bg-white border border-[#e1e2ec] text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => setPersonalesPage(prev => Math.min(totalPersonalesPages, prev + 1))}
                    disabled={personalesPage === totalPersonalesPages}
                    className="px-2 py-1 rounded border border-[#e1e2ec] bg-white text-slate-600 hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    &gt;
                  </button>
              </div>
            </div>
          </div>

            </motion.div>
          )}

          {/* SCREEN 4: MIS VEHICULOS (PLACAS) */}
          {activeTab === 'vehiculos' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* HEADER AREA */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-extrabold text-[#051a3e] tracking-tight">Base de VehÃ­culos (Placas MLT)</h2>
                  <p className="text-sm text-slate-500 font-medium leading-relaxed mt-1">
                    Vista de flota logÃ­stica. Control unificado de placas autorizadas, vigencia de SOAT, RT y homologaciÃ³n para CD LurÃ­n.
                  </p>
                </div>
                <div>
                  <button
                    id="btn-nuevo-vehiculo"
                    onClick={() => setIsNewVehiculoModalOpen(true)}
                    className="inline-flex items-center gap-2 bg-[#003d9b] hover:bg-[#002d72] text-white font-bold text-xs px-4 py-2.5 rounded transition shadow-sm select-none"
                  >
                    <Plus className="w-4 h-4" />
                    <span>REGISTRAR PLACA</span>
                  </button>
                </div>
              </div>

              {/* THREE DYNAMIC KPI CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {/* Total Registrados */}
                <div className="bg-white border border-[#e1e2ec] rounded p-4.5 flex items-center justify-between shadow-xs">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Unidades MLT</span>
                    <span className="text-4xl font-extrabold text-[#051a3e] tracking-tight mt-1 block">
                      {String(vehiculos.length).padStart(2, '0')}
                    </span>
                    <span className="text-[11px] text-slate-500 font-medium inline-block mt-2">
                      VehÃ­culos configurados en sistema
                    </span>
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-100 rounded text-slate-500">
                    <Truck className="w-6 h-6" />
                  </div>
                </div>

                {/* Total Autorizados (Sin Alertas) */}
                <div className="bg-white border border-[#e1e2ec] rounded p-4.5 flex items-center justify-between shadow-xs border-l-4 border-l-emerald-500">
                  <div>
                    <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">Unidades Autorizadas</span>
                    <span className="text-4xl font-extrabold text-emerald-600 tracking-tight mt-1 block font-mono">
                      {String(vehiculos.filter(v => v.estado === 'Activo').length).padStart(2, '0')}
                    </span>
                    <span className="text-[11px] text-emerald-700 font-bold inline-block mt-2 bg-emerald-50/50 px-2 py-0.5 rounded">
                      â— Acceso Total Permitido CD
                    </span>
                  </div>
                  <div className="p-3 bg-emerald-50 border border-emerald-100 rounded text-emerald-600">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                </div>

                {/* Total Alertas de Acceso (Restringidos) */}
                <div className="bg-white border border-[#e1e2ec] rounded p-4.5 flex items-center justify-between shadow-xs border-l-4 border-l-rose-500 sm:col-span-2 lg:col-span-1">
                  <div>
                    <span className="text-[10px] font-bold text-rose-800 uppercase tracking-wider block">Acceso Denegado (Restringido)</span>
                    <span className="text-4xl font-extrabold text-rose-600 tracking-tight mt-1 block font-mono">
                      {String(vehiculos.filter(v => v.estado === 'Acceso Restringido').length).padStart(2, '0')}
                    </span>
                    <span className="text-[11px] text-rose-700 font-bold inline-block mt-2 bg-rose-50 py-0.5 px-2 rounded">
                      ðŸ›‘ Sin derecho de carga en muelle
                    </span>
                  </div>
                  <div className="p-3 bg-rose-50 border border-rose-100 rounded text-rose-600">
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                </div>
              </div>

              {/* DETAILED WORKSPACE TABLE (BASE DE VEHÃCULOS COMPLETA) - SPANS FULL WIDTH */}
              <div className="bg-white border border-[#e1e2ec] rounded shadow-sm overflow-hidden w-full">
                <div className="p-4 md:p-5 border-b border-[#e1e2ec] bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#051a3e] uppercase tracking-wider">REGISTROS DE PLACAS</span>
                  </div>

                  {/* Filter boxes */}
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <label className="text-xs font-semibold text-slate-400 font-medium">Tipo:</label>
                      <select
                        value={vehiculoTypeFilter}
                        onChange={(e) => {
                          setVehiculoTypeFilter(e.target.value);
                          setVehiculosPage(1);
                        }}
                        className="bg-[#f4f5f9] border border-[#e1e2ec] text-xs font-bold text-[#051a3e] py-1 pl-2 pr-6 rounded focus:outline-none cursor-pointer"
                      >
                        <option value="Todos">Todos</option>
                        <option value="Semitrailer">Semitrailer</option>
                        <option value="FurgÃ³n">FurgÃ³n</option>
                        <option value="Tracto">Tracto</option>
                        <option value="Sencillo">Sencillo</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <label className="text-xs font-semibold text-slate-400 font-medium">Acceso:</label>
                      <select
                        value={vehiculoStatusFilter}
                        onChange={(e) => {
                          setVehiculoStatusFilter(e.target.value);
                          setVehiculosPage(1);
                        }}
                        className="bg-[#f4f5f9] border border-[#e1e2ec] text-xs font-bold text-[#051a3e] py-1 pl-2 pr-6 rounded focus:outline-none cursor-pointer"
                      >
                        <option value="Todos">Todos</option>
                        <option value="Activo">Autorizado (Activo)</option>
                        <option value="Acceso Restringido">Denegado (Restringido)</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse border-b border-slate-100">
                    <thead>
                      <tr className="bg-slate-50 border-b border-[#e1e2ec] text-slate-500 uppercase tracking-wider text-[11px] font-bold">
                        <th className="py-3 px-4 w-10 text-center"></th>
                        <th className="py-3 px-4">PLACA</th>
                        <th className="py-3 px-4">TIPO</th>
                        <th className="py-3 px-4">CAPACIDAD</th>
                        <th className="py-3 px-4 text-center">HOMOLOGACIÃ“N</th>
                        <th className="py-3 px-4 text-center">ACCESO CD</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ebecf0]">
                      {paginatedVehiculos.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-slate-400 text-sm font-medium">
                            No se encontraron registros de vehÃ­culos de MLT para los filtros indicados.
                          </td>
                        </tr>
                      ) : (
                        paginatedVehiculos.map((v) => {
                          const isExpanded = expandedVehiculoId === v.id;
                          const isAuthCD = v.estado === 'Activo';

                          return (
                            <React.Fragment key={v.id}>
                              <tr className={`hover:bg-[#f1f3ff]/40 transition-colors ${isExpanded ? 'bg-[#003d9b]/5' : ''}`}>
                                <td className="py-3.5 px-4 text-center">
                                  <button
                                    onClick={() => setExpandedVehiculoId(isExpanded ? null : v.id)}
                                    className="p-1 text-slate-400 hover:text-[#003d9b] hover:bg-slate-100 rounded transition"
                                    title="Ver detalle del fotocheck de unidad"
                                  >
                                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                  </button>
                                </td>

                                <td className="py-3.5 px-4">
                                  <div className="flex items-center gap-2.5">
                                    <div className="px-2.5 py-1 rounded bg-[#fffbeb] border-2 border-slate-700 font-mono font-black text-xs text-slate-800 tracking-wider shadow-xs uppercase">
                                      {v.placa}
                                    </div>
                                    <div>
                                      <span className="text-[9px] text-slate-400 font-semibold uppercase font-mono">{v.id}</span>
                                    </div>
                                  </div>
                                </td>

                                <td className="py-3.5 px-4 text-xs font-bold text-slate-600 uppercase">
                                  {v.tipo}
                                </td>

                                <td className="py-3.5 px-4 text-xs text-slate-600 font-semibold">
                                  {v.capacidadM3}mÂ³ / {v.capacidadTn} TN
                                </td>

                                <td className="py-3.5 px-4 text-center">
                                  <button
                                    onClick={() => handleToggleVehiculoHomologado(v.id)}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-bold border transition ${
                                      v.homologado 
                                        ? 'bg-emerald-50 text-emerald-850 border-emerald-250 hover:bg-emerald-100' 
                                        : 'bg-rose-50 text-rose-850 border-rose-250 hover:bg-rose-100'
                                    }`}
                                    title="Haga clic para alternar homologaciÃ³n general"
                                  >
                                    <span>{v.homologado ? 'Homologada' : 'No Homologada'}</span>
                                  </button>
                                </td>

                                <td className="py-3.5 px-4 text-center">
                                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                    isAuthCD ? 'bg-emerald-100 text-emerald-850' : 'bg-[#fff1f2] text-rose-800'
                                  }`}>
                                    {isAuthCD ? 'â— Autorizado' : 'ðŸ›‘ Denegado'}
                                  </span>
                                </td>
                              </tr>

                              {isExpanded && (
                                <tr className="bg-slate-50/70 border-b border-[#e1e2ec]">
                                  <td colSpan={6} className="p-4 md:px-8">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-left">
                                      <div className="bg-white p-3.5 border border-slate-200 rounded">
                                        <h4 className="font-bold text-slate-700 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                                          <ShieldCheck className="w-3.5 h-3.5 text-[#003d9b]" />
                                          InformaciÃ³n de HabilitaciÃ³n
                                        </h4>
                                        <div className="space-y-1.5 text-slate-600 font-medium font-sans">
                                          <p>Proveedor Ãšnico: <b>MLT Logistics</b></p>
                                          <p>HomologaciÃ³n: <b className={v.homologado ? "text-emerald-600" : "text-rose-600"}>{v.homologado ? 'Homologada / Habilitada' : 'No Homologada / Restringido'}</b></p>
                                          <p>Fecha de Control: <b>{v.fechaIngreso}</b></p>
                                        </div>
                                      </div>

                                      <div className="bg-white p-3.5 border border-[#e1e2ec] rounded">
                                        <h4 className="font-bold text-slate-700 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                                          <Info className="w-3.5 h-3.5 text-[#003d9b]" />
                                          Detalles del VehÃ­culo
                                        </h4>
                                        <div className="space-y-1.5 text-slate-600 font-medium font-sans">
                                          <p>Tipo: <b>{v.tipo}</b></p>
                                          <p>Capacidad Carga: <b>{v.capacidadM3}mÂ³ (Max {v.capacidadTn} TN)</b></p>
                                          <p>Conductor Asignado: <b className="text-[#003d9b]">{v.conductorAsignado || 'Sin Chofer asignado'}</b></p>
                                          <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Obs: <span className="text-slate-755 font-semibold normal-case font-sans">"{v.observaciones || 'Sin observaciones registrado.'}"</span></p>
                                        </div>
                                      </div>

                                      <div className="bg-white p-3.5 border border-slate-250 rounded shadow-xs relative overflow-hidden flex flex-col justify-between border-t-4 border-t-[#003d9b]">
                                        <div>
                                          <div className="flex items-center justify-between mb-2">
                                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">HABILITACIÃ“N CD</span>
                                            <span className={`text-[8px] font-bold px-1.5 py-0.2 rounded-full ${
                                              isAuthCD ? 'bg-emerald-100 text-emerald-850' : 'bg-red-100 text-red-850'
                                            }`}>
                                              {isAuthCD ? 'ACTIVO' : 'RESTRINGIDO'}
                                            </span>
                                          </div>
                                          <div className="flex items-center gap-2.5">
                                            <div className="px-2 py-0.5 bg-slate-100 border border-slate-300 font-mono font-extrabold text-xs text-[#003d9b] rounded flex items-center justify-center">
                                              {v.placa}
                                            </div>
                                            <div>
                                              <div className="text-[11px] font-bold text-slate-800 uppercase leading-none">VEHÃCULO MLT</div>
                                              <div className="text-[9px] text-slate-400 mt-1 font-mono font-bold uppercase">{v.tipo}</div>
                                            </div>
                                          </div>
                                        </div>

                                        <div className="pt-2 border-t border-slate-150 flex items-center justify-between text-[9px] font-mono text-slate-400 font-sans">
                                          <span>PROV: MLT LOGISTICS</span>
                                          <button
                                            onClick={() => {
                                              addToast(`Recreando QR de la Placa ${v.placa}...`, 'success');
                                            }}
                                            className="text-[#003d9b] font-bold hover:underline"
                                          >
                                            Generar QR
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

                {/* Pagination */}
                <div className="p-4 border-t border-[#e1e2ec] bg-slate-50 flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-500 font-medium font-sans">
                    Mostrando {Math.min(filteredVehiculos.length, (vehiculosPage - 1) * rowsPerPage + 1)}-{Math.min(filteredVehiculos.length, vehiculosPage * rowsPerPage)} de {filteredVehiculos.length} vehÃ­culos MLT registrados
                  </span>

                  <div className="flex items-center gap-1.5 font-sans">
                    <button
                      onClick={() => setVehiculosPage(prev => Math.max(1, prev - 1))}
                      disabled={vehiculosPage === 1}
                      className="px-2 py-1 rounded border border-[#e1e2ec] bg-white text-slate-600 hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed font-sans"
                    >
                      &lt;
                    </button>
                    {Array.from({ length: totalVehiculosPages }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setVehiculosPage(i + 1)}
                        className={`w-7 h-7 rounded font-bold transition flex items-center justify-center font-sans ${
                          vehiculosPage === i + 1
                            ? 'bg-[#003d9b] text-white'
                            : 'bg-white border border-[#e1e2ec] text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                    <button
                      onClick={() => setVehiculosPage(prev => Math.min(totalVehiculosPages, prev + 1))}
                      disabled={vehiculosPage === totalVehiculosPages}
                      className="px-2 py-1 rounded border border-[#e1e2ec] bg-white text-slate-600 hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed font-sans"
                    >
                      &gt;
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

        </div>

      </main>

      {/* NEW VEHICLE REGISTRATION MODAL */}
      {isNewVehiculoModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#051a3e]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden"
          >
            {/* Modal Title */}
            <div className="px-5 py-4 bg-[#003d9b] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5" />
                <h3 className="text-sm font-bold uppercase tracking-wider">Registrar Placa / VehÃ­culo MLT</h3>
              </div>
              <button 
                onClick={() => setIsNewVehiculoModalOpen(false)}
                className="text-white/80 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewVehiculo} className="p-5 space-y-4 text-left">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                  NÃºmero de Placa *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: ABC-1234"
                  value={newVehiculoPlaca}
                  onChange={(e) => setNewVehiculoPlaca(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 border border-[#e1e2ec] rounded text-sm uppercase font-mono tracking-wider focus:outline-none focus:border-[#003d9b]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                    Tipo de VehÃ­culo
                  </label>
                  <select
                    value={newVehiculoTipo}
                    onChange={(e) => setNewVehiculoTipo(e.target.value as VehiculoTipo)}
                    className="w-full px-3 py-2 border border-[#e1e2ec] bg-white rounded text-sm focus:outline-none focus:border-[#003d9b]"
                  >
                    <option value="Tracto">Tracto</option>
                    <option value="FurgÃ³n">FurgÃ³n</option>
                    <option value="Semitrailer">Semitrailer</option>
                    <option value="Sencillo">Sencillo</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                    HabilitaciÃ³n / HomologaciÃ³n *
                  </label>
                  <select
                    value={String(newVehiculoHomologado)}
                    onChange={(e) => setNewVehiculoHomologado(e.target.value === "true")}
                    className="w-full px-3 py-2 border border-[#e1e2ec] bg-white rounded text-sm focus:outline-none focus:border-[#003d9b] font-bold text-[#003d9b]"
                  >
                    <option value="true">Homologado</option>
                    <option value="false">No Homologado</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                    Capacidad (mÂ³) *
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="Ej: 45"
                    value={newVehiculoCapacidadM3}
                    onChange={(e) => setNewVehiculoCapacidadM3(e.target.value)}
                    className="w-full px-3 py-2 border border-[#e1e2ec] rounded text-sm focus:outline-none focus:border-[#003d9b]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                    Capacidad (TN) *
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="Ej: 12"
                    value={newVehiculoCapacidadTn}
                    onChange={(e) => setNewVehiculoCapacidadTn(e.target.value)}
                    className="w-full px-3 py-2 border border-[#e1e2ec] rounded text-sm focus:outline-none focus:border-[#003d9b]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                  Conductor Asignado (Desde Personal)
                </label>
                <select
                  value={newVehiculoConductor}
                  onChange={(e) => setNewVehiculoConductor(e.target.value)}
                  className="w-full px-3 py-2 border border-[#e1e2ec] bg-white rounded text-sm focus:outline-none focus:border-[#003d9b]"
                >
                  <option value="">-- Sin Conductor Asignado --</option>
                  {personales.filter(p => p.rol === 'Chofer').map(p => (
                    <option key={p.id} value={p.nombre}>
                      {p.nombre} ({p.estado === 'Activo' ? 'Activo' : 'Restringido'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                  Observaciones adicionales
                </label>
                <textarea
                  placeholder="Ej: Unidad registrada con muelle preferente."
                  value={newVehiculoObs}
                  onChange={(e) => setNewVehiculoObs(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-[#e1e2ec] rounded text-sm focus:outline-none focus:border-[#003d9b] resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsNewVehiculoModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-705 font-bold rounded text-xs transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#003d9b] hover:bg-[#002d72] text-white font-bold rounded text-xs transition shadow"
                >
                  Registrar Placa
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* NEW PERSONAL REGISTRATION MODAL */}
      {isNewPersonalModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#051a3e]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden"
          >
            {/* Modal Title */}
            <div className="px-5 py-4 bg-[#003d9b] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5" />
                <h3 className="text-sm font-bold uppercase tracking-wider">Registrar Personal de MLT</h3>
              </div>
              <button 
                onClick={() => setIsNewPersonalModalOpen(false)}
                className="text-white/80 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewPersonal} className="p-5 space-y-4 text-left">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                  DNI / Documento *
                </label>
                <input
                  type="text"
                  required
                  maxLength={8}
                  placeholder="Ej: 72083415"
                  value={newDni}
                  onChange={(e) => setNewDni(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3 py-2 border border-[#e1e2ec] rounded text-sm font-mono tracking-wider focus:outline-none focus:border-[#003d9b]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                  Nombres y Apellidos *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Eduardo RamÃ­rez Soto"
                  value={newNombre}
                  onChange={(e) => setNewNombre(e.target.value)}
                  className="w-full px-3 py-2 border border-[#e1e2ec] rounded text-sm focus:outline-none focus:border-[#003d9b]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                    Cargo / Rol
                  </label>
                  <select
                    value={newRolPersonal}
                    onChange={(e) => setNewRolPersonal(e.target.value as PersonalRol)}
                    className="w-full px-3 py-2 border border-[#e1e2ec] bg-white rounded text-sm focus:outline-none focus:border-[#003d9b]"
                  >
                    <option value="Chofer">Chofer</option>
                    <option value="Estiba">Estiba</option>
                    <option value="Coordinador">Coordinador</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                    HomologaciÃ³n *
                  </label>
                  <select
                    value={String(newHomologado)}
                    onChange={(e) => setNewHomologado(e.target.value === "true")}
                    className="w-full px-3 py-2 border border-[#e1e2ec] bg-white rounded text-sm focus:outline-none focus:border-[#003d9b] font-bold text-[#003d9b]"
                  >
                    <option value="true">Homologado</option>
                    <option value="false">No Homologado</option>
                  </select>
                </div>
              </div>

              {newRolPersonal === 'Chofer' && (
                <div className="grid grid-cols-2 gap-3 p-3 bg-blue-50/50 rounded border border-blue-100 text-xs animate-fade-in">
                  <div>
                    <label className="block text-[9px] font-bold text-[#003d9b] uppercase tracking-wide mb-1">
                      Licencia de Conducir
                    </label>
                    <input
                      type="text"
                      placeholder="Q-72083415"
                      value={newLicencia}
                      onChange={(e) => setNewLicencia(e.target.value)}
                      className="w-full px-2 py-1 border border-[#e1e2ec] bg-white rounded text-[11px] uppercase font-mono tracking-wider focus:outline-none focus:border-[#003d9b]"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-[#003d9b] uppercase tracking-wide mb-1">
                      CÃ³digo MTC
                    </label>
                    <input
                      type="text"
                      placeholder="MTC-72083415"
                      value={newMtc}
                      onChange={(e) => setNewMtc(e.target.value)}
                      className="w-full px-2 py-1 border border-[#e1e2ec] bg-white rounded text-[11px] uppercase font-mono tracking-wider focus:outline-none focus:border-[#003d9b]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                  Observaciones y Notas
                </label>
                <textarea
                  placeholder="Ej: Ingresa para recojo de carga consolidada."
                  value={newObsPersonal}
                  onChange={(e) => setNewObsPersonal(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-[#e1e2ec] rounded text-sm focus:outline-none focus:border-[#003d9b] resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsNewPersonalModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-705 font-bold rounded text-xs transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#003d9b] hover:bg-[#002d72] text-white font-bold rounded text-xs transition shadow"
                >
                  Agregar Registro
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* NEW REGIONAL LIFECYCLE VEHICLE REGISTER MODAL */}
      {isNewRecordModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#051a3e]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden"
          >
            
            {/* Modal Title */}
            <div className="px-5 py-4 bg-[#003d9b] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5" />
                <h3 className="text-sm font-bold uppercase tracking-wider">Registrar Ingreso de Unidad</h3>
              </div>
              <button 
                onClick={() => setIsNewRecordModalOpen(false)}
                className="text-white/80 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Register Form */}
            <form onSubmit={handleCreateNewRecord} className="p-5 space-y-4 text-left">
              
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                  NÃºmero de Placa *
                </label>
                <select
                  required
                  value={newPlaca}
                  onChange={(e) => {
                    const selectedVal = e.target.value;
                    setNewPlaca(selectedVal);
                    // Autofill associated conductor if registered
                    const v = vehiculos.find(veh => veh.placa === selectedVal);
                    if (v && v.conductorAsignado) {
                      setNewConductor(v.conductorAsignado);
                    }
                  }}
                  className="w-full px-3 py-2 border border-[#e1e2ec] bg-white rounded text-sm focus:outline-none focus:border-[#003d9b]"
                >
                  <option value="">-- Seleccione Placa de Mis VehÃ­culos --</option>
                  {vehiculos.map(v => (
                    <option key={v.id} value={v.placa}>
                      {v.placa} ({v.tipo} - {v.capacidadTn} TN {v.estado !== 'Activo' ? 'ðŸ”´ Restringido' : 'ðŸŸ¢ Autorizado'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                    Destino / Ruta
                  </label>
                  <select
                    value={newRuta}
                    onChange={(e) => setNewRuta(e.target.value)}
                    className="w-full px-3 py-2 border border-[#e1e2ec] bg-white rounded text-sm focus:outline-none focus:border-[#003d9b]"
                  >
                    <option value="AREQUIPA">Arequipa</option>
                    <option value="CHICLAYO">Chiclayo</option>
                    <option value="CAJAMARCA">Cajamarca</option>
                    <option value="CUSCO">Cusco</option>
                    <option value="IQUITOS">Iquitos</option>
                    <option value="PIURA">Piura</option>
                    <option value="TRUJILLO">Trujillo</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                    Hora programada cita
                  </label>
                  <input
                    type="time"
                    value={newHoraCita}
                    onChange={(e) => setNewHoraCita(e.target.value)}
                    className="w-full px-3 py-2 border border-[#e1e2ec] bg-white rounded text-sm focus:outline-none focus:border-[#003d9b]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                  Conductor Asignado *
                </label>
                <select
                  required
                  value={newConductor}
                  onChange={(e) => setNewConductor(e.target.value)}
                  className="w-full px-3 py-2 border border-[#e1e2ec] bg-white rounded text-sm focus:outline-none focus:border-[#003d9b]"
                >
                  <option value="">-- Seleccione Chofer de Personal --</option>
                  {personales.filter(p => p.rol === 'Chofer').map(p => (
                    <option key={p.id} value={p.nombre}>
                      {p.nombre} ({p.estado === 'Activo' ? 'ðŸŸ¢ Homologado' : 'ðŸ”´ No Homologado'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                  Agencia de Transporte
                </label>
                <select
                  value={newAgencia}
                  onChange={(e) => setNewAgencia(e.target.value)}
                  className="w-full px-3 py-2 border border-[#e1e2ec] bg-white rounded text-sm focus:outline-none focus:border-[#003d9b]"
                >
                  <option value="MLT Logistics Int">MLT Logistics Int</option>
                  <option value="TransExpress S.A.">TransExpress S.A.</option>
                  <option value="LogÃ­stica RÃ¡pida F&B">LogÃ­stica RÃ¡pida F&B</option>
                  <option value="Transportes del Sur">Transportes del Sur</option>
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsNewRecordModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded text-xs transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#003d9b] hover:bg-[#002d72] text-white font-bold rounded text-xs transition shadow"
                >
                  Confirmar Ingreso
                </button>
              </div>

            </form>

          </motion.div>
        </div>
      )}



      {/* P, C, E RESOURCES CONFIRMATION POPUP MODAL */}
      {confirmModalType && selectedCargaForConfirm && (
        <div className="fixed inset-0 z-50 bg-[#051a3e]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden"
          >
            {/* Header matches CD Logistics Style with Dynamic colors */}
            <div className={`px-5 py-4 text-white flex items-center justify-between ${
              confirmModalType === 'P' ? 'bg-[#0052cc]' :
              confirmModalType === 'C' ? 'bg-[#f59e0b]' :
              'bg-[#10b981]'
            }`}>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                  {confirmModalType === 'P' && 'CONFIRMAR P = PLANIFICAR PLACA'}
                  {confirmModalType === 'C' && 'CONFIRMAR C = ASIGNAR CHOFER'}
                  {confirmModalType === 'E' && 'CONFIRMAR E = ESTABLECER ESTIBAS'}
                </h3>
              </div>
              <button 
                onClick={() => {
                  setConfirmModalType(null);
                  setSelectedCargaForConfirm(null);
                }}
                className="text-white/80 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmActionSave} className="p-5 space-y-4 text-left">
              {/* Context info card */}
              <div className="bg-[#f0f3ff]/50 border border-[#d8e2ff] rounded p-3 text-xs text-slate-700">
                <span className="block text-[10px] font-extrabold text-[#003d9b] uppercase tracking-wider mb-1">
                  DATOS DE CARGA CENTRAL
                </span>
                <div className="grid grid-cols-2 gap-2 mt-1.5 font-mono">
                  <div>
                    <span className="text-slate-400">Ruta:</span> <b className="text-slate-800">{selectedCargaForConfirm.ruta}</b>
                  </div>
                  <div>
                    <span className="text-slate-400">ID:</span> <b className="text-slate-800">{selectedCargaForConfirm.id}</b>
                  </div>
                  <div>
                    <span className="text-slate-400">Bultos:</span> <b className="text-slate-800">{selectedCargaForConfirm.bultos}</b>
                  </div>
                  <div>
                    <span className="text-slate-400">Volumen:</span> <b className="text-slate-800">{selectedCargaForConfirm.volumen} mÂ³</b>
                  </div>
                </div>
              </div>

              {/* DYNAMIC FORM CONTROLS */}
              {confirmModalType === 'P' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                      Seleccionar Placa Vehicular *
                    </label>
                    <select
                      required
                      value={confirmPlacaVal}
                      onChange={(e) => setConfirmPlacaVal(e.target.value)}
                      className="w-full px-3 py-2 border border-[#e1e2ec] bg-white rounded text-sm font-bold text-[#051a3e] focus:outline-none focus:border-[#003d9b]"
                    >
                      <option value="">-- Seleccione Placa de VehÃ­culo --</option>
                      {vehiculos.map(v => (
                        <option key={v.id} value={v.placa}>
                          {v.placa} ({v.tipo} - {v.capacidadTn} TN - {v.estado === 'Activo' ? 'Autorizado' : 'Restringido'})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Sugerencias de Unidades en CD:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {unidades.slice(0, 3).map((u, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setConfirmPlacaVal(u.placa)}
                          className="px-2 py-1 bg-slate-50 border border-slate-200 hover:border-[#003d9b] rounded text-[11px] font-mono font-medium hover:bg-blue-50 transition"
                        >
                          ðŸš— {u.placa}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {confirmModalType === 'C' && (
                <div className="space-y-3.5">
                  <div className="bg-amber-50/50 p-2.5 rounded border border-amber-100">
                    <span className="block text-[10px] font-bold text-amber-800 uppercase tracking-wider mb-2 flex items-center gap-1">
                      âš¡ CONDUCTORES ACTIVOS EN CD LURÃN (Desde Control Garita):
                    </span>
                    {personales.filter(p => p.rol === 'Chofer' && p.estado === 'Activo').length > 0 ? (
                      <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
                        {personales
                          .filter(p => p.rol === 'Chofer' && p.estado === 'Activo')
                          .map((p, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => {
                                setConfirmChoferVal(p.nombre);
                                setConfirmChoferDniVal(p.dni);
                                setConfirmChoferLicenciaVal(p.licenciaConducir || `Q${p.dni}`);
                                setConfirmChoferMtcVal(p.codigoMTC || `MTC-${p.dni}`);
                                addToast(`Datos autofill jalados para ${p.nombre}`, 'info');
                              }}
                              className="w-full text-left px-2.5 py-1.5 bg-white border border-slate-200 hover:border-amber-500 rounded text-xs flex justify-between items-center hover:bg-amber-100/30 transition text-slate-700 shadow-3xs"
                            >
                              <div className="flex flex-col">
                                <span className="font-bold text-slate-800 text-[11px]">ðŸ‘¨ {p.nombre}</span>
                                <span className="text-[10px] text-slate-500 font-mono mt-0.5">
                                  DNI: {p.dni} | Lic: {p.licenciaConducir || 'â€”'}
                                </span>
                              </div>
                              <span className="text-[9px] text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Activo</span>
                            </button>
                          ))}
                      </div>
                    ) : (
                      <div className="text-[10px] text-slate-400 italic py-1">
                        No hay choferes registrados "Activos" con EPP en Garita actualmente. Escriba los datos a continuaciÃ³n o use la lista desplegable.
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 pt-1 border-t border-slate-100">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">
                        Nombre del Conductor Autorizado *
                      </label>
                      <select
                        required
                        value={confirmChoferVal}
                        onChange={(e) => {
                          const selectedName = e.target.value;
                          setConfirmChoferVal(selectedName);
                          // Auto fill matching fields
                          const p = personales.find(p => p.nombre === selectedName);
                          if (p) {
                            setConfirmChoferDniVal(p.dni);
                            setConfirmChoferLicenciaVal(p.licenciaConducir || `Q${p.dni}`);
                            setConfirmChoferMtcVal(p.codigoMTC || `MTC-${p.dni}`);
                          }
                        }}
                        className="w-full px-3 py-1.5 border border-[#e1e2ec] bg-white rounded text-xs text-[#051a3e] font-semibold focus:outline-none focus:border-[#0052cc]"
                      >
                        <option value="">-- Seleccione Conductor de Personal --</option>
                        {personales.filter(p => p.rol === 'Chofer').map(p => (
                          <option key={p.id} value={p.nombre}>
                            {p.nombre} ({p.estado === 'Activo' ? 'ðŸŸ¢ Homologado' : 'ðŸ”´ No Homologado'})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">
                          Documento DNI *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={8}
                          placeholder="8 dÃ­gitos"
                          value={confirmChoferDniVal}
                          onChange={(e) => setConfirmChoferDniVal(e.target.value.replace(/\D/g, ''))}
                          className="w-full px-3 py-1.5 border border-[#e1e2ec] rounded text-xs font-mono tracking-wider text-[#051a3e] font-bold focus:outline-none focus:border-[#0052cc]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">
                          Licencia de Conducir *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Clase y CategorÃ­a"
                          value={confirmChoferLicenciaVal}
                          onChange={(e) => setConfirmChoferLicenciaVal(e.target.value.toUpperCase())}
                          className="w-full px-3 py-1.5 border border-[#e1e2ec] rounded text-xs font-mono uppercase tracking-wider text-[#051a3e] font-bold focus:outline-none focus:border-[#0052cc]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">
                        CÃ³digo Registro MTC *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ej: MTC-45678123"
                        value={confirmChoferMtcVal}
                        onChange={(e) => setConfirmChoferMtcVal(e.target.value.toUpperCase())}
                        className="w-full px-3 py-1.5 border border-[#e1e2ec] rounded text-xs font-mono uppercase tracking-widest text-[#051a3e] font-bold focus:outline-none focus:border-[#0052cc]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {confirmModalType === 'E' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                      NÃºmero de Operarios asignados a la Carga *
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmEstibasVal(v => Math.max(1, v - 1))}
                        className="w-10 h-10 border border-slate-200 bg-slate-50 hover:bg-slate-100 rounded text-lg font-bold flex items-center justify-center transition"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        required
                        value={confirmEstibasVal}
                        onChange={(e) => setConfirmEstibasVal(parseInt(e.target.value) || 1)}
                        className="w-20 text-center py-2 border border-[#e1e2ec] bg-white rounded text-sm text-[#051a3e] font-bold focus:outline-none focus:border-[#003d9b]"
                      />
                      <button
                        type="button"
                        onClick={() => setConfirmEstibasVal(v => Math.min(10, v + 1))}
                        className="w-10 h-10 border border-slate-200 bg-slate-50 hover:bg-slate-100 rounded text-lg font-bold flex items-center justify-center transition"
                      >
                        +
                      </button>
                      <span className="text-xs text-slate-400 font-semibold uppercase tracking-wide">
                        Estibadores
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                      Estibador LÃ­der / Encargado (Desde Personal)
                    </label>
                    <select
                      className="w-full px-3 py-2 border border-[#e1e2ec] bg-white rounded text-xs focus:outline-none focus:border-[#003d9b] text-slate-700 font-semibold"
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val) {
                          setConfirmObservacionesVal(prev => {
                            const note = `Encargado de Estiba: ${val}.`;
                            return prev.includes(note) ? prev : `${prev} ${note}`.trim();
                          });
                        }
                      }}
                    >
                      <option value="">-- Seleccione LÃ­der/Estibador de Personal --</option>
                      {personales.filter(p => p.rol === 'Estiba').map(p => (
                        <option key={p.id} value={p.nombre}>
                          {p.nombre} ({p.estado === 'Activo' ? 'ðŸŸ¢ Activo' : 'ðŸ”´ Restringido'})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                      Grupo de Cuadrilla Asignada
                    </label>
                    <select
                      className="w-full px-3 py-2 border border-[#e1e2ec] bg-white rounded text-xs focus:outline-none focus:border-[#003d9b] text-slate-700 font-semibold"
                    >
                      <option value="g1">Cuadrilla A (Norte - CD LurÃ­n)</option>
                      <option value="g2">Cuadrilla B (Sur - CD LurÃ­n)</option>
                      <option value="g3">Grupo RÃ¡pido Estiba F&B</option>
                      <option value="g4">AsignaciÃ³n Directa de Turno</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                  ObservaciÃ³n General (Opcional)
                </label>
                <textarea
                  placeholder="Ej: Ingresa preferentemente por muelle reservado 05."
                  value={confirmObservacionesVal}
                  onChange={(e) => setConfirmObservacionesVal(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-[#e1e2ec] rounded text-xs focus:outline-none focus:border-[#003d9b] resize-none text-slate-600"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100 mt-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmModalType(null);
                    setSelectedCargaForConfirm(null);
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded text-xs transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 text-white font-bold rounded text-xs transition shadow ${
                    confirmModalType === 'P' ? 'bg-[#0052cc] hover:bg-[#003c96]' :
                    confirmModalType === 'C' ? 'bg-[#f59e0b] hover:bg-amber-600' :
                    'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  Confirmar {confirmModalType === 'P' ? 'Placa' : confirmModalType === 'C' ? 'Chofer' : 'Estibas'}
                </button>
              </div>

            </form>
          </motion.div>
        </div>
      )}

    </div>
  );
}

