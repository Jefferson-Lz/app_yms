// @ts-nocheck
import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Lock,
  History,
  ShieldCheck,
  Bell,
  User,
  Plus,
  FileSpreadsheet,
  AlertTriangle,
  Search,
  Truck,
  UserCheck,
  Check,
  CheckCircle2,
  XCircle,
  X,
  ChevronLeft,
  ChevronRight,
  Info,
  LogOut,
  Car,
  MapPin,
  HelpCircle,
  Package,
  Hash,
  ClipboardCheck,
} from 'lucide-react';

import type { VehicleEntry, StevedoreEntry, SecurityAlert } from './types';
import { INITIAL_VEHICLES, INITIAL_STEVEDORES, INITIAL_ALERTS } from './types';
import { useUnidades } from '../../hooks/useUnidades';
import { useAlertas } from '../../hooks/useAlertas';

import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import NewEntryModal from './components/NewEntryModal';
import AlertsModal from './components/AlertsModal';
import HistoryView from './components/HistoryView';
import ValidationModal from './components/ValidationModal';
import EstibasView from './components/EstibasView';

// ─── Prevencionista types (local to this view) ────────────────────────────────

interface UnidadCiclo {
  id: string;
  placa: string;
  empresa: string;
  ruta: string;
  rampa: string;
  estado: string;
  bultos_declarados: number;
  t2_rampa: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function SeguridadView() {
  // Screen and UI states
  const [activeScreen, setActiveScreen] = useState<'control' | 'estibas' | 'historial' | 'prevencionista'>('control');
  const [currentTab, setCurrentTab] = useState<'vehicles' | 'stevedores'>('vehicles');
  const [subFilter, setSubFilter] = useState<'todos' | 'pendientes' | 'autorizados' | 'rechazados'>('todos');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [newEntryModalOpen, setNewEntryModalOpen] = useState(false);
  const [alertsModalOpen, setAlertsModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [validationModalOpen, setValidationModalOpen] = useState(false);
  const [selectedValidationEntry, setSelectedValidationEntry] = useState<{ type: 'vehicle'; item: VehicleEntry } | { type: 'stevedore'; item: StevedoreEntry } | null>(null);

  // States with localStorage persistence
  const [vehicles, setVehicles] = useState<VehicleEntry[]>(() => {
    const saved = localStorage.getItem('logistics_vehicles');
    return saved ? JSON.parse(saved) : INITIAL_VEHICLES;
  });

  const [stevedores, setStevedores] = useState<StevedoreEntry[]>(() => {
    const saved = localStorage.getItem('logistics_stevedores');
    return saved ? JSON.parse(saved) : INITIAL_STEVEDORES;
  });

  const [alerts, setAlerts] = useState<SecurityAlert[]>(() => {
    const saved = localStorage.getItem('logistics_alerts');
    return saved ? JSON.parse(saved) : INITIAL_ALERTS;
  });

  // Animation and interaction states
  const [authorizingId, setAuthorizingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectionComment, setRejectionComment] = useState('');

  // Pagination states
  const [vPage, setVPage] = useState(1);
  const [sPage, setSPage] = useState(1);
  const itemsPerPage = 5;

  // ─── Prevencionista states ─────────────────────────────────────────────────
  const { unidades: allUnidades, actualizarEstado: updateUnidadEstado } = useUnidades();
  const { crearAlerta } = useAlertas();
  const prevUnidades = allUnidades.filter((u: UnidadCiclo) => u.estado === 'carga_completa');

  const [prevSelected, setPrevSelected] = useState<UnidadCiclo | null>(null);
  const [prevBultosContados, setPrevBultosContados] = useState('');
  const [prevNumPrecinto, setPrevNumPrecinto] = useState('');
  const [prevAprobando, setPrevAprobando] = useState(false);

  // Persist state updates
  useEffect(() => {
    localStorage.setItem('logistics_vehicles', JSON.stringify(vehicles));
  }, [vehicles]);

  useEffect(() => {
    localStorage.setItem('logistics_stevedores', JSON.stringify(stevedores));
  }, [stevedores]);

  useEffect(() => {
    localStorage.setItem('logistics_alerts', JSON.stringify(alerts));
  }, [alerts]);

  // Handler functions
  const handleAddVehicle = (newV: Omit<VehicleEntry, 'id' | 'status' | 'date' | 'timestamp'>) => {
    const now = new Date();
    const timeString = now.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
    const dateString = now.toISOString().substring(0, 10);

    const created: VehicleEntry = {
      ...newV,
      id: `v-${Date.now()}`,
      status: 'pendiente',
      timestamp: timeString,
      date: dateString,
    };

    setVehicles((prev) => [created, ...prev]);

    if (newV.homologationAlert) {
      const newAlert: SecurityAlert = {
        id: `a-${Date.now()}`,
        title: 'Alerta de Homologación de Entrada',
        description: `La unidad con placa ${newV.plate} (${newV.provider}) requiere revisión del certificado de homologación física.`,
        severity: 'medium',
        time: timeString,
        resolved: false,
      };
      setAlerts((prev) => [newAlert, ...prev]);
    }
  };

  const handleAddStevedore = (newS: Omit<StevedoreEntry, 'id' | 'status' | 'date' | 'timestamp'>) => {
    const now = new Date();
    const timeString = now.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
    const dateString = now.toISOString().substring(0, 10);

    const created: StevedoreEntry = {
      ...newS,
      id: `s-${Date.now()}`,
      status: 'pendiente',
      timestamp: timeString,
      date: dateString,
    };

    setStevedores((prev) => [created, ...prev]);

    if (newS.homologationAlert) {
      const newAlert: SecurityAlert = {
        id: `a-${Date.now()}`,
        title: 'Alerta de SCTR O Homologación',
        description: `El estibador ${newS.name} (DNI ${newS.dni}) cuenta con certificado de SCTR o inducción pendiente de verificar.`,
        severity: 'high',
        time: timeString,
        resolved: false,
      };
      setAlerts((prev) => [newAlert, ...prev]);
    }
  };

  const handleResolveAlert = (alertId: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, resolved: true } : a))
    );
  };

  const toggleVehicleValidation = (id: string, field: 'driver' | 'vehicle') => {
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id === id) {
          return {
            ...v,
            driverValidated: field === 'driver' ? !v.driverValidated : v.driverValidated,
            vehicleValidated: field === 'vehicle' ? !v.vehicleValidated : v.vehicleValidated,
          };
        }
        return v;
      })
    );
  };

  const toggleStevedoreValidation = (id: string) => {
    setStevedores((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          return {
            ...s,
            profileValidated: !s.profileValidated,
          };
        }
        return s;
      })
    );
  };

  const handleAuthorizeVehicle = (id: string) => {
    setAuthorizingId(id);
    setTimeout(() => {
      const now = new Date();
      const timeString = now.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
      setVehicles((prev) =>
        prev.map((v) =>
          v.id === id
            ? {
                ...v,
                status: 'autorizado',
                driverValidated: true,
                vehicleValidated: true,
                authorizedBy: 'Oficial Ramírez',
                authorizedTime: timeString,
              }
            : v
        )
      );
      setAuthorizingId(null);
    }, 1000);
  };

  const handleAuthorizeStevedore = (id: string) => {
    setAuthorizingId(id);
    setTimeout(() => {
      const now = new Date();
      const timeString = now.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
      setStevedores((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                status: 'autorizado',
                profileValidated: true,
                authorizedBy: 'Oficial Ramírez',
                authorizedTime: timeString,
              }
            : s
        )
      );
      setAuthorizingId(null);
    }, 1000);
  };

  const handleMarkExitVehicle = (id: string) => {
    const now = new Date();
    const timeString = now.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
    setVehicles((prev) =>
      prev.map((v) =>
        v.id === id ? { ...v, exitTime: timeString } : v
      )
    );
  };

  const handleMarkExitStevedore = (id: string) => {
    const now = new Date();
    const timeString = now.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
    setStevedores((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, exitTime: timeString } : s
      )
    );
  };

  const handleRequestReject = (id: string) => {
    setRejectingId(id);
    setRejectionComment('');
  };

  const handleConfirmReject = () => {
    if (!rejectingId) return;
    const comment = rejectionComment.trim() || 'Falta complementar epp o acreditación técnica';

    if (rejectingId.startsWith('v-')) {
      setVehicles((prev) =>
        prev.map((v) =>
          v.id === rejectingId
            ? {
                ...v,
                status: 'rechazado',
                comments: comment,
                authorizedBy: 'Oficial Ramírez',
                authorizedTime: new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }),
              }
            : v
        )
      );
    } else {
      setStevedores((prev) =>
        prev.map((s) =>
          s.id === rejectingId
            ? {
                ...s,
                status: 'rechazado',
                comments: comment,
                authorizedBy: 'Oficial Ramírez',
                authorizedTime: new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }),
              }
            : s
        )
      );
    }

    setRejectingId(null);
    setRejectionComment('');
  };

  const handleResetToPending = (id: string, type: 'vehicle' | 'stevedore') => {
    if (type === 'vehicle') {
      setVehicles(prev => prev.map(v => v.id === id ? { ...v, status: 'pendiente', driverValidated: false, vehicleValidated: false } : v));
    } else {
      setStevedores(prev => prev.map(s => s.id === id ? { ...s, status: 'pendiente', profileValidated: false } : s));
    }
  };

  const handleValidationAuthorize = (id: string, type: 'vehicle' | 'stevedore') => {
    if (type === 'vehicle') {
      handleAuthorizeVehicle(id);
    } else {
      handleAuthorizeStevedore(id);
    }
  };

  const handleValidationReject = (id: string, type: 'vehicle' | 'stevedore', comments: string) => {
    const now = new Date();
    const timeString = now.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
    if (type === 'vehicle') {
      setVehicles((prev) =>
        prev.map((v) =>
          v.id === id
            ? { ...v, status: 'rechazado', comments, driverValidated: false, vehicleValidated: false, authorizedBy: 'Oficial Ramírez', authorizedTime: timeString }
            : v
        )
      );
    } else {
      setStevedores((prev) =>
        prev.map((s) =>
          s.id === id
            ? { ...s, status: 'rechazado', comments, profileValidated: false, authorizedBy: 'Oficial Ramírez', authorizedTime: timeString }
            : s
        )
      );
    }
  };

  const handleStartPersonal = (id: string, type: 'chofer' | 'estiba') => {
    const now = new Date();
    const timeString = now.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
    if (type === 'chofer') {
      setVehicles((prev) =>
        prev.map((v) =>
          v.id === id ? { ...v, estibaStatus: 'en_estiba', estibaStartTime: timeString } : v
        )
      );
    } else {
      setStevedores((prev) =>
        prev.map((s) =>
          s.id === id ? { ...s, estibaStatus: 'en_estiba', estibaStartTime: timeString } : s
        )
      );
    }
  };

  const handleEndPersonal = (id: string, type: 'chofer' | 'estiba') => {
    const now = new Date();
    const timeString = now.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
    if (type === 'chofer') {
      setVehicles((prev) =>
        prev.map((v) =>
          v.id === id ? { ...v, estibaStatus: 'completado_estiba', estibaEndTime: timeString } : v
        )
      );
    } else {
      setStevedores((prev) =>
        prev.map((s) =>
          s.id === id ? { ...s, estibaStatus: 'completado_estiba', estibaEndTime: timeString } : s
        )
      );
    }
  };

  const handleResetPersonal = (id: string, type: 'chofer' | 'estiba') => {
    if (type === 'chofer') {
      setVehicles((prev) =>
        prev.map((v) =>
          v.id === id ? { ...v, estibaStatus: undefined, estibaStartTime: undefined, estibaEndTime: undefined } : v
        )
      );
    } else {
      setStevedores((prev) =>
        prev.map((s) =>
          s.id === id ? { ...s, estibaStatus: undefined, estibaStartTime: undefined, estibaEndTime: undefined } : s
        )
      );
    }
  };

  const handleAprobarPrecinto = async () => {
    if (!prevSelected || !prevNumPrecinto.trim()) return;
    setPrevAprobando(true);

    const bultos = parseInt(prevBultosContados) || prevSelected.bultos_declarados;

    await updateUnidadEstado(prevSelected.id, 'precinto_colocado', {
      bultos_contados: bultos,
      num_precinto: prevNumPrecinto.trim(),
      t5_precinto: new Date().toISOString(),
    });

    await crearAlerta({
      tipo: 'precinto_aprobado',
      unidad_id: prevSelected.id,
      mensaje: `Placa ${prevSelected.placa} — ${bultos} bultos — Precinto #${prevNumPrecinto.trim()} — APROBADO por Prevencionista`,
      para_rol: 'operaciones',
      leida: false,
    });

    setPrevAprobando(false);
    setPrevSelected(null);
    setPrevBultosContados('');
    setPrevNumPrecinto('');
  };

  const queryLower = searchQuery.toLowerCase().trim();

  const filteredVehicles = vehicles.filter((v) => {
    const matchesSearch =
      v.plate.toLowerCase().includes(queryLower) ||
      v.driverName.toLowerCase().includes(queryLower) ||
      v.provider.toLowerCase().includes(queryLower) ||
      v.route.toLowerCase().includes(queryLower);

    const matchesStatus =
      subFilter === 'todos' ? true :
      subFilter === 'pendientes' ? v.status === 'pendiente' :
      subFilter === 'autorizados' ? v.status === 'autorizado' :
      v.status === 'rechazado';

    return matchesSearch && matchesStatus;
  });

  const filteredStevedores = stevedores.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(queryLower) ||
      s.dni.toLowerCase().includes(queryLower) ||
      s.provider.toLowerCase().includes(queryLower);

    const matchesStatus =
      subFilter === 'todos' ? true :
      subFilter === 'pendientes' ? s.status === 'pendiente' :
      subFilter === 'autorizados' ? s.status === 'autorizado' :
      s.status === 'rechazado';

    return matchesSearch && matchesStatus;
  });

  const totalVehiclesPages = Math.ceil(filteredVehicles.length / itemsPerPage) || 1;
  const totalStevedoresPages = Math.ceil(filteredStevedores.length / itemsPerPage) || 1;

  const paginatedVehicles = filteredVehicles.slice(
    (vPage - 1) * itemsPerPage,
    vPage * itemsPerPage
  );

  const paginatedStevedores = filteredStevedores.slice(
    (sPage - 1) * itemsPerPage,
    sPage * itemsPerPage
  );

  const waitingValidationCount =
    vehicles.filter((v) => v.status === 'pendiente').length +
    stevedores.filter((s) => s.status === 'pendiente').length;

  const authorizedTodayCount =
    vehicles.filter((v) => v.status === 'autorizado').length +
    stevedores.filter((s) => s.status === 'autorizado').length;

  const unresolvedAlertsCount = alerts.filter((a) => !a.resolved).length;

  const activeEstibasCount =
    vehicles.filter((v) => v.status === 'autorizado' && v.estibaStatus === 'en_estiba').length +
    stevedores.filter((s) => s.status === 'autorizado' && s.estibaStatus === 'en_estiba').length;

  const handleExportActiveTable = () => {
    let csvRows = [];
    const headers =
      currentTab === 'vehicles'
        ? ['Placa', 'Proveedor', 'Ruta/Origen', 'Conductor', 'DNI', 'Estado', 'AlertaHomologacion']
        : ['Nombre', 'DNI', 'Proveedor', 'TipoIngreso', 'Estado', 'AlertaHomologacion'];

    csvRows.push(headers.join(','));

    if (currentTab === 'vehicles') {
      filteredVehicles.forEach((v) => {
        csvRows.push([v.plate, v.provider, v.route, `"${v.driverName.replace(/"/g, '""')}"`, v.driverDni, v.status, v.homologationAlert ? 'SI' : 'NO'].join(','));
      });
    } else {
      filteredStevedores.forEach((s) => {
        csvRows.push([`"${s.name.replace(/"/g, '""')}"`, s.dni, s.provider, s.entryType, s.status, s.homologationAlert ? 'SI' : 'NO'].join(','));
      });
    }

    const csvContent = 'data:text/csv;charset=utf-8,﻿' + encodeURIComponent(csvRows.join('\n'));
    const link = document.createElement('a');
    link.href = csvContent;
    link.download = `${currentTab === 'vehicles' ? 'vehiculos' : 'estibadores'}_${subFilter}_${new Date().toISOString().substring(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-slate-50 text-slate-900 font-sans min-h-screen flex flex-col md:flex-row overflow-hidden relative">
      <Sidebar
        activeScreen={activeScreen}
        setActiveScreen={(s) => {
          setActiveScreen(s);
          setMobileMenuOpen(false);
        }}
        pendingCount={waitingValidationCount}
        alertsCount={unresolvedAlertsCount}
        estibasActiveCount={activeEstibasCount}
        prevPendingCount={prevUnidades.length}
      />

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-950/65 z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <div
        className={`fixed inset-y-0 left-0 w-72 bg-white border-r border-slate-200 z-50 md:hidden transition-transform duration-300 transform p-6 flex flex-col gap-6 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex justify-between items-center pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-blue-600" />
            <span className="font-bold text-slate-900 text-sm tracking-tight">Security Portal</span>
          </div>
          <button onClick={() => setMobileMenuOpen(false)} className="p-1 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="space-y-3 flex-1">
          {(['control', 'estibas', 'historial', 'prevencionista'] as const).map((screen) => (
            <button
              key={screen}
              onClick={() => { setActiveScreen(screen); setMobileMenuOpen(false); }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-left ${
                activeScreen === screen
                  ? screen === 'prevencionista' ? 'bg-violet-50 text-violet-700 font-bold' : 'bg-blue-50 text-blue-700 font-bold'
                  : 'text-slate-600'
              }`}
            >
              <span className="text-xs font-bold uppercase tracking-wider">
                {screen === 'control' ? 'Control de Accesos'
                  : screen === 'estibas' ? 'Ingreso de Personal'
                  : screen === 'prevencionista' ? 'Verificar Precinto'
                  : 'Historial de Ingresos'}
              </span>
            </button>
          ))}
        </nav>

        <div className="pt-4 border-t border-slate-200">
          <div className="flex items-center gap-2 text-xs">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm">R</div>
            <div>
              <p className="font-bold text-slate-900">Oficial Ramírez</p>
              <p className="text-[10px] text-slate-500">Turno Mañana</p>
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden h-screen pb-16 md:pb-0">
        <Navbar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onAlertsClick={() => setAlertsModalOpen(true)}
          activeAlertsCount={unresolvedAlertsCount}
          onMobileMenuToggle={() => setMobileMenuOpen(true)}
        />

        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-8">
          <div className="max-w-7xl mx-auto space-y-6">

            {activeScreen === 'control' ? (
              <div className="space-y-6">
                <div>
                  <h2 className="font-semibold text-2xl text-slate-900 tracking-tight">
                    Validación de Ingresos
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">
                    Gestione la autorización de entrada de vehículos y personal en tiempo real.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div onClick={() => setSubFilter('pendientes')} className="bg-white p-6 rounded-2xl border border-slate-200 flex items-center gap-4 shadow-xs hover:border-blue-400 cursor-pointer transition-all hover:shadow-md group">
                    <div className="bg-blue-50 text-blue-600 p-3 rounded-full group-hover:bg-blue-100 transition-colors">
                      <Lock className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Esperando Validación</p>
                      <p className="text-3xl font-extrabold text-blue-600 tracking-tight">{String(waitingValidationCount).padStart(2, '0')}</p>
                    </div>
                  </div>

                  <div onClick={() => setSubFilter('autorizados')} className="bg-white p-6 rounded-2xl border border-slate-200 flex items-center gap-4 shadow-xs hover:border-emerald-400 cursor-pointer transition-all hover:shadow-md group">
                    <div className="bg-emerald-50 text-emerald-600 p-3 rounded-full group-hover:bg-emerald-100 transition-colors">
                      <Truck className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Ingresos Hoy</p>
                      <p className="text-3xl font-extrabold text-slate-800 tracking-tight">{String(authorizedTodayCount).padStart(2, '0')}</p>
                    </div>
                  </div>

                  <div onClick={() => setAlertsModalOpen(true)} className="bg-white p-6 rounded-2xl border border-slate-200 flex items-center gap-4 shadow-xs hover:border-red-400 cursor-pointer transition-all hover:shadow-md group">
                    <div className="bg-red-50 text-red-600 p-3 rounded-full group-hover:bg-red-100 transition-colors">
                      <AlertTriangle className="w-6 h-6 text-red-600" />
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider font-semibold">Alertas de Seguridad</p>
                      <p className="text-3xl font-extrabold text-red-600 tracking-tight">{String(unresolvedAlertsCount).padStart(2, '0')}</p>
                    </div>
                  </div>
                </div>

                <div className="border-b border-slate-200 mt-2">
                  <div className="flex gap-6">
                    <button onClick={() => { setCurrentTab('vehicles'); setVPage(1); }} className={`pb-4 px-2 text-xs uppercase font-bold tracking-widest border-b-2 transition-all cursor-pointer ${currentTab === 'vehicles' ? 'text-blue-600 border-blue-600 font-extrabold' : 'text-slate-500 hover:text-slate-800 border-transparent'}`}>
                      Vehículos y Choferes
                    </button>
                    <button onClick={() => { setCurrentTab('stevedores'); setSPage(1); }} className={`pb-4 px-2 text-xs uppercase font-bold tracking-widest border-b-2 transition-all cursor-pointer ${currentTab === 'stevedores' ? 'text-blue-600 border-blue-600 font-extrabold' : 'text-slate-500 hover:text-slate-800 border-transparent'}`}>
                      Personal de Estiba
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
                  <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white">
                    <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit flex-wrap">
                      {(['todos', 'pendientes', 'autorizados', 'rechazados'] as const).map((f) => (
                        <button
                          key={f}
                          onClick={() => { setSubFilter(f); setVPage(1); setSPage(1); }}
                          className={`px-4 py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${subFilter === f ? 'bg-white text-slate-800 shadow-xs ring-1 ring-slate-100' : 'text-slate-500 hover:text-slate-800'}`}
                        >
                          {f === 'todos' ? `Todos (${currentTab === 'vehicles' ? vehicles.length : stevedores.length})` :
                           f === 'pendientes' ? `Pendientes (${currentTab === 'vehicles' ? vehicles.filter(v=>v.status==='pendiente').length : stevedores.filter(s=>s.status==='pendiente').length})` :
                           f === 'autorizados' ? `Ingresados (${currentTab === 'vehicles' ? vehicles.filter(v=>v.status==='autorizado').length : stevedores.filter(s=>s.status==='autorizado').length})` :
                           `Rechazados (${currentTab === 'vehicles' ? vehicles.filter(v=>v.status==='rechazado').length : stevedores.filter(s=>s.status==='rechazado').length})`}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button onClick={handleExportActiveTable} className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors shadow-xs cursor-pointer uppercase tracking-wider">
                        <FileSpreadsheet className="w-4 h-4 text-slate-500" />
                        <span>Exportar</span>
                      </button>
                      <button onClick={() => setNewEntryModalOpen(true)} className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer uppercase tracking-wider">
                        <Plus className="w-4 h-4 stroke-[3]" />
                        <span>Nuevo Ingreso</span>
                      </button>
                    </div>
                  </div>

                  {currentTab === 'vehicles' ? (
                    <div className="overflow-x-auto custom-scrollbar">
                      {paginatedVehicles.length === 0 ? (
                        <div className="p-12 text-center text-slate-400 bg-white">
                          <Truck className="w-12 h-12 stroke-[1.5] text-slate-300 mx-auto mb-2" />
                          <p className="font-semibold text-slate-900 text-sm">No hay vehículos en esta categoría</p>
                          <p className="text-xs text-slate-500 mt-1">Haga click en "Nuevo Ingreso" para registrar un camión.</p>
                        </div>
                      ) : (
                        <table className="w-full text-left border-collapse bg-white">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-widest leading-none">
                              <th className="px-6 py-4">Placa / Cita</th>
                              <th className="px-6 py-4">Proveedor</th>
                              <th className="px-6 py-4">Ruta</th>
                              <th className="px-6 py-4">Estado</th>
                              <th className="px-6 py-4">Hora Ingreso</th>
                              <th className="px-6 py-4">Hora Salida</th>
                              <th className="px-6 py-4 text-right">Acción</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {paginatedVehicles.map((v) => (
                              <tr key={v.id} className="hover:bg-blue-50/20 transition-all text-xs">
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex flex-col gap-1 w-fit">
                                    {v.homologationAlert ? (
                                      <div className="bg-rose-50 text-rose-800 border border-rose-200 font-mono font-bold px-2 py-1 rounded-md flex items-center gap-1.5 w-fit">
                                        <span>{v.plate}</span>
                                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600 animate-pulse fill-rose-100" />
                                      </div>
                                    ) : (
                                      <div className="bg-slate-100 text-slate-800 border border-slate-200 font-mono font-bold px-2 py-1 rounded-md w-fit">{v.plate}</div>
                                    )}
                                    <div className="text-[10px] text-blue-700 font-semibold bg-blue-50/80 border border-blue-200/50 rounded px-1.5 py-0.5 mt-0.5 flex items-center gap-1 w-fit">
                                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                                      <span>Cita Esperada: {v.appointmentTime || '09:00'} hs</span>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap font-bold text-slate-800">{v.provider}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-slate-500 font-semibold flex items-center gap-1">
                                  <MapPin className="w-3 h-3 text-slate-400" />
                                  <span>{v.route}</span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  {v.status === 'pendiente' ? (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-extrabold uppercase rounded-full">
                                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>Pendiente
                                    </span>
                                  ) : v.status === 'autorizado' ? (
                                    v.exitTime ? (
                                      <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-800 border border-slate-200 text-[10px] font-extrabold uppercase rounded-full">Fuera de Terminal</span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-extrabold uppercase rounded-full">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>√ Ingresado
                                      </span>
                                    )
                                  ) : (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-50 text-rose-800 border border-rose-200 text-[10px] font-extrabold uppercase rounded-full">Rechazado</span>
                                  )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap font-semibold">
                                  {v.status === 'autorizado' && v.authorizedTime ? (
                                    <span className="text-slate-700 font-mono font-bold bg-slate-50 px-2 py-1 rounded border border-slate-200">{v.authorizedTime} hs</span>
                                  ) : (
                                    <span className="text-slate-400 font-mono">—</span>
                                  )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap font-semibold">
                                  {v.status === 'autorizado' && v.exitTime ? (
                                    <span className="text-rose-600 font-mono font-bold bg-rose-50/50 px-2 py-1 rounded border border-rose-100">{v.exitTime} hs</span>
                                  ) : v.status === 'autorizado' && !v.exitTime ? (
                                    <span className="inline-flex items-center gap-1 text-emerald-600 font-bold bg-emerald-50/50 px-2 py-0.5 rounded border border-emerald-100 text-[10.5px] uppercase">
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>En Terminal
                                    </span>
                                  ) : (
                                    <span className="text-slate-400 font-mono">—</span>
                                  )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    {v.status === 'pendiente' ? (
                                      <button onClick={() => { setSelectedValidationEntry({ type: 'vehicle', item: v }); setValidationModalOpen(true); }} className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-xl font-bold uppercase tracking-wider text-[10px] shadow-xs hover:shadow-md transition-all cursor-pointer">
                                        Validar
                                      </button>
                                    ) : v.status === 'autorizado' ? (
                                      !v.exitTime ? (
                                        <button onClick={() => handleMarkExitVehicle(v.id)} className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200 hover:border-rose-200 rounded-lg text-[9px] font-bold uppercase transition-all cursor-pointer group">
                                          <LogOut className="w-3.5 h-3.5 text-slate-500 group-hover:text-rose-600 transition-colors" />
                                          <span>Dar Salida</span>
                                        </button>
                                      ) : (
                                        <span className="inline-flex items-center px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-500 text-[9px] font-semibold rounded uppercase">Completado</span>
                                      )
                                    ) : (
                                      <button onClick={() => handleResetToPending(v.id, 'vehicle')} className="text-[10px] text-blue-600 hover:underline cursor-pointer font-bold uppercase tracking-wider text-right pr-2">
                                        Volver a Validar
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  ) : (
                    <div className="overflow-x-auto custom-scrollbar">
                      {paginatedStevedores.length === 0 ? (
                        <div className="p-12 text-center text-slate-400 bg-white">
                          <User className="w-12 h-12 stroke-[1.5] text-slate-300 mx-auto mb-2" />
                          <p className="font-semibold text-slate-900 text-sm">No hay estibadores registrados hoy</p>
                          <p className="text-xs text-slate-500 mt-1">Haga click en "Nuevo Ingreso" para registrar personal de estiba.</p>
                        </div>
                      ) : (
                        <table className="w-full text-left border-collapse bg-white">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-widest leading-none">
                              <th className="px-6 py-4">Nombre / DNI</th>
                              <th className="px-6 py-4">Proveedor</th>
                              <th className="px-6 py-4">Tipo de Ingreso</th>
                              <th className="px-6 py-4">Estado</th>
                              <th className="px-6 py-4">Hora Ingreso</th>
                              <th className="px-6 py-4">Hora Salida</th>
                              <th className="px-6 py-4 text-right">Acción</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {paginatedStevedores.map((s) => (
                              <tr key={s.id} className="hover:bg-blue-50/20 transition-all text-xs">
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex items-center gap-2">
                                    <div className="flex flex-col">
                                      <span className="text-slate-900 font-bold">{s.name}</span>
                                      <span className="text-[10px] text-slate-400 font-mono">DNI {s.dni}</span>
                                    </div>
                                    {s.homologationAlert && (
                                      <span className="bg-rose-50 text-rose-800 border border-rose-200 font-mono font-bold text-[9px] px-1.5 py-0.5 rounded-md flex items-center gap-1">
                                        SCTR pendiente<AlertTriangle className="w-3 h-3 text-rose-600 animate-pulse" />
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap font-bold text-slate-800">{s.provider}</td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200">{s.entryType}</span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  {s.status === 'pendiente' ? (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-extrabold uppercase rounded-full">
                                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>Pendiente
                                    </span>
                                  ) : s.status === 'autorizado' ? (
                                    s.exitTime ? (
                                      <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-800 border border-slate-200 text-[10px] font-extrabold uppercase rounded-full">Fuera de Terminal</span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-extrabold uppercase rounded-full">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>√ Ingresado
                                      </span>
                                    )
                                  ) : (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-50 text-rose-800 border border-rose-200 text-[10px] font-extrabold uppercase rounded-full">Rechazado</span>
                                  )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap font-semibold">
                                  {s.status === 'autorizado' && s.authorizedTime ? (
                                    <span className="text-slate-700 font-mono font-bold bg-slate-50 px-2 py-1 rounded border border-slate-200">{s.authorizedTime} hs</span>
                                  ) : (
                                    <span className="text-slate-400 font-mono">—</span>
                                  )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap font-semibold">
                                  {s.status === 'autorizado' && s.exitTime ? (
                                    <span className="text-rose-600 font-mono font-bold bg-rose-50/50 px-2 py-1 rounded border border-rose-100">{s.exitTime} hs</span>
                                  ) : s.status === 'autorizado' && !s.exitTime ? (
                                    <span className="inline-flex items-center gap-1 text-emerald-600 font-bold bg-emerald-50/50 px-2 py-0.5 rounded border border-emerald-100 text-[10.5px] uppercase">
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>En Terminal
                                    </span>
                                  ) : (
                                    <span className="text-slate-400 font-mono">—</span>
                                  )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    {s.status === 'pendiente' ? (
                                      <button onClick={() => { setSelectedValidationEntry({ type: 'stevedore', item: s }); setValidationModalOpen(true); }} className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-xl font-bold uppercase tracking-wider text-[10px] shadow-xs hover:shadow-md transition-all cursor-pointer">
                                        Validar
                                      </button>
                                    ) : s.status === 'autorizado' ? (
                                      !s.exitTime ? (
                                        <button onClick={() => handleMarkExitStevedore(s.id)} className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200 hover:border-rose-200 rounded-lg text-[9px] font-bold uppercase transition-all cursor-pointer group">
                                          <LogOut className="w-3.5 h-3.5 text-slate-500 group-hover:text-rose-600 transition-colors" />
                                          <span>Dar Salida</span>
                                        </button>
                                      ) : (
                                        <span className="inline-flex items-center px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-500 text-[9px] font-semibold rounded uppercase">Completado</span>
                                      )
                                    ) : (
                                      <button onClick={() => handleResetToPending(s.id, 'stevedore')} className="text-[10px] text-blue-600 hover:underline cursor-pointer font-bold uppercase tracking-wider text-right pr-2">
                                        Volver a Validar
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  )}

                  <div className="p-4 border-t border-slate-200 flex items-center justify-between bg-slate-50 text-xs">
                    <span className="text-slate-500">
                      {currentTab === 'vehicles' ? (
                        <>Mostrando <b>{(vPage - 1) * itemsPerPage + 1}-{Math.min(vPage * itemsPerPage, filteredVehicles.length)}</b> de <b>{filteredVehicles.length}</b> (de {vehicles.length} totales)</>
                      ) : (
                        <>Mostrando <b>{(sPage - 1) * itemsPerPage + 1}-{Math.min(sPage * itemsPerPage, filteredStevedores.length)}</b> de <b>{filteredStevedores.length}</b> (de {stevedores.length} totales)</>
                      )}
                    </span>
                    <div className="flex gap-2">
                      <button onClick={() => { if (currentTab === 'vehicles') setVPage(p => Math.max(1, p - 1)); else setSPage(p => Math.max(1, p - 1)); }} disabled={currentTab === 'vehicles' ? vPage === 1 : sPage === 1} className="p-2 border border-slate-200 rounded-lg hover:bg-slate-100 text-slate-600 disabled:opacity-30 cursor-pointer">
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button onClick={() => { if (currentTab === 'vehicles') setVPage(p => Math.min(totalVehiclesPages, p + 1)); else setSPage(p => Math.min(totalStevedoresPages, p + 1)); }} disabled={currentTab === 'vehicles' ? vPage >= totalVehiclesPages : sPage >= totalStevedoresPages} className="p-2 border border-slate-200 rounded-lg hover:bg-slate-100 text-slate-600 disabled:opacity-30 cursor-pointer">
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-6 pt-4 border-t border-slate-200/80">
                  <div className="flex items-center gap-2">
                    <div className="w-3.5 h-3.5 bg-rose-50 border border-rose-300 rounded flex items-center justify-center">
                      <div className="w-1.5 h-1.5 bg-red-600 rounded-full animate-ping" />
                    </div>
                    <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Alerta de Homologación / SCTR Vencido</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3.5 h-3.5 bg-blue-600 rounded flex items-center justify-center text-white">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </div>
                    <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Campo Validado por Operador</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3.5 h-3.5 bg-white border-2 border-slate-200 rounded" />
                    <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Pendiente de Validación</span>
                  </div>
                </div>
              </div>
            ) : activeScreen === 'estibas' ? (
              <EstibasView
                vehicles={vehicles}
                stevedores={stevedores}
                onStartPersonal={handleStartPersonal}
                onEndPersonal={handleEndPersonal}
                onResetPersonal={handleResetPersonal}
              />
            ) : activeScreen === 'prevencionista' ? (
              /* ─── PREVENCIONISTA SCREEN ────────────────────────────────── */
              <div className="space-y-6">
                <div>
                  <h2 className="font-semibold text-2xl text-slate-900 tracking-tight flex items-center gap-3">
                    <ShieldCheck className="w-6 h-6 text-violet-600" />
                    Verificación de Precintos
                  </h2>
                  <p className="text-xs text-slate-500 font-medium mt-1">
                    Unidades con carga completa esperando verificación de bultos y colocación de precinto.
                  </p>
                </div>

                {prevUnidades.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center">
                    <ClipboardCheck className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                    <p className="font-semibold text-slate-700">No hay unidades pendientes de verificar</p>
                    <p className="text-xs text-slate-400 mt-1">Las unidades que terminen de cargar aparecerán aquí.</p>
                    <button onClick={loadPrevUnidades} className="mt-4 text-xs text-violet-600 hover:underline cursor-pointer font-bold">Actualizar</button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {prevUnidades.map(u => (
                      <div key={u.id} className="bg-white rounded-2xl border-2 border-amber-200 shadow-xs overflow-hidden">
                        <div className="bg-amber-50 px-5 py-4 border-b border-amber-200 flex items-center justify-between">
                          <div>
                            <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">Carga Completa — Pendiente Precinto</p>
                            <p className="text-xl font-black text-slate-900 font-mono mt-0.5">{u.placa}</p>
                          </div>
                          <div className="bg-amber-100 p-2 rounded-xl">
                            <Truck className="w-5 h-5 text-amber-600" />
                          </div>
                        </div>
                        <div className="p-5 space-y-2">
                          <div className="flex items-center gap-2 text-xs text-slate-600">
                            <User className="w-3.5 h-3.5 text-slate-400" />
                            <span className="font-medium">{u.empresa}</span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-600">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            <span>{u.ruta}</span>
                            <span className="text-slate-400">·</span>
                            <span>{u.rampa}</span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-600">
                            <Package className="w-3.5 h-3.5 text-slate-400" />
                            <span><b className="text-slate-900">{u.bultos_declarados.toLocaleString()}</b> bultos declarados</span>
                          </div>
                          <button
                            onClick={() => { setPrevSelected(u); setPrevBultosContados(String(u.bultos_declarados)); }}
                            className="w-full mt-3 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl cursor-pointer transition-colors flex items-center justify-center gap-2"
                          >
                            <ShieldCheck className="w-4 h-4" />
                            Verificar y Colocar Precinto
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <HistoryView vehicles={vehicles} stevedores={stevedores} />
            )}

          </div>
        </div>
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-slate-200 flex justify-around items-center z-40 shadow-xl">
        <button onClick={() => setActiveScreen('control')} className={`flex flex-col items-center gap-1 cursor-pointer ${activeScreen === 'control' ? 'text-blue-600 font-bold' : 'text-slate-400'}`}>
          <Lock className="w-5 h-5" />
          <span className="text-[9px] uppercase font-bold tracking-tight">Accesos</span>
        </button>
        <button onClick={() => setActiveScreen('estibas')} className={`flex flex-col items-center gap-1 cursor-pointer ${activeScreen === 'estibas' ? 'text-blue-600 font-bold' : 'text-slate-400'}`}>
          <UserCheck className="w-5 h-5" />
          <span className="text-[9px] uppercase font-bold tracking-tight">Personal</span>
        </button>
        <button onClick={() => setActiveScreen('prevencionista')} className={`flex flex-col items-center gap-1 cursor-pointer relative ${activeScreen === 'prevencionista' ? 'text-violet-600 font-bold' : 'text-slate-400'}`}>
          <ShieldCheck className="w-5 h-5" />
          {prevUnidades.length > 0 && <span className="absolute top-0 right-1 w-2.5 h-2.5 bg-amber-500 rounded-full" />}
          <span className="text-[9px] uppercase font-bold tracking-tight">Precinto</span>
        </button>
        <button onClick={() => setActiveScreen('historial')} className={`flex flex-col items-center gap-1 cursor-pointer ${activeScreen === 'historial' ? 'text-blue-600 font-bold' : 'text-slate-400'}`}>
          <History className="w-5 h-5" />
          <span className="text-[9px] uppercase font-bold tracking-tight">Historial</span>
        </button>
        <button onClick={() => setNewEntryModalOpen(true)} className="flex flex-col items-center gap-1 text-blue-600 cursor-pointer">
          <div className="bg-blue-600 text-white p-1 rounded-full -mt-4 shadow-md">
            <Plus className="w-4 h-4 stroke-[3]" />
          </div>
          <span className="text-[9px] uppercase font-bold tracking-tight">Nuevo</span>
        </button>
      </nav>

      {/* Prevencionista verification modal */}
      {prevSelected && (
        <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-slate-200 overflow-hidden">
            <div className="bg-violet-50 px-6 py-5 border-b border-violet-200 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-violet-500 uppercase tracking-widest">Verificar Precinto</p>
                <p className="text-xl font-black text-slate-900 font-mono mt-0.5">{prevSelected.placa}</p>
                <p className="text-xs text-slate-500 mt-0.5">{prevSelected.empresa} · {prevSelected.ruta} · {prevSelected.rampa}</p>
              </div>
              <button onClick={() => setPrevSelected(null)} className="p-1.5 hover:bg-violet-100 rounded-lg text-slate-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Bultos contados */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                  Bultos contados
                  <span className="ml-2 text-slate-400 font-normal normal-case tracking-normal">(declarado: {prevSelected.bultos_declarados.toLocaleString()})</span>
                </label>
                <input
                  type="number"
                  min="0"
                  value={prevBultosContados}
                  onChange={e => setPrevBultosContados(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-bold text-slate-900 focus:bg-white focus:border-violet-400 focus:outline-none"
                  placeholder="Ingrese cantidad contada..."
                />
                {prevBultosContados && parseInt(prevBultosContados) !== prevSelected.bultos_declarados && (
                  <div className="mt-2 flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <p className="text-[11px] text-amber-700 font-medium">
                      Diferencia de <b>{Math.abs(parseInt(prevBultosContados) - prevSelected.bultos_declarados)}</b> bultos respecto al declarado.
                      Se registrará la diferencia pero no bloquea la operación.
                    </p>
                  </div>
                )}
              </div>

              {/* Número de precinto */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                  Número de Precinto <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={prevNumPrecinto}
                    onChange={e => setPrevNumPrecinto(e.target.value.toUpperCase())}
                    className="w-full pl-9 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-bold text-slate-900 focus:bg-white focus:border-violet-400 focus:outline-none uppercase"
                    placeholder="Ej: P-00543"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => { setPrevSelected(null); setPrevBultosContados(''); setPrevNumPrecinto(''); }}
                  className="flex-1 px-4 py-3 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAprobarPrecinto}
                  disabled={!prevNumPrecinto.trim() || prevAprobando}
                  className="flex-1 px-4 py-3 bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors flex items-center justify-center gap-2"
                >
                  {prevAprobando ? (
                    <><Check className="w-4 h-4 animate-spin" />Procesando...</>
                  ) : (
                    <><ShieldCheck className="w-4 h-4" />APROBAR — Colocar Precinto</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {rejectingId && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden border border-slate-200 p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider flex items-center gap-2">
                <XCircle className="w-5 h-5 text-red-600" />
                <span>Rechazar Ingreso de Transporte</span>
              </h3>
              <button onClick={() => setRejectingId(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Motivo del rechazo</label>
              <textarea className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 h-24 focus:bg-white resize-none" placeholder="Especifique el certificado ausente, falta de EPP, o problemas en DNI..." value={rejectionComment} onChange={(e) => setRejectionComment(e.target.value)} />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setRejectingId(null)} className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-50 cursor-pointer">Cancelar</button>
              <button onClick={handleConfirmReject} className="px-4 py-2 bg-red-600 text-white rounded-lg text-xs font-bold hover:bg-red-700 transition-colors cursor-pointer">Confirmar Rechazo</button>
            </div>
          </div>
        </div>
      )}

      <NewEntryModal isOpen={newEntryModalOpen} onClose={() => setNewEntryModalOpen(false)} onAddVehicle={handleAddVehicle} onAddStevedore={handleAddStevedore} />
      <ValidationModal isOpen={validationModalOpen} onClose={() => { setValidationModalOpen(false); setSelectedValidationEntry(null); }} entry={selectedValidationEntry} onAuthorize={handleValidationAuthorize} onReject={handleValidationReject} />
      <AlertsModal isOpen={alertsModalOpen} onClose={() => setAlertsModalOpen(false)} alerts={alerts} onResolveAlert={handleResolveAlert} />
    </div>
  );
}
