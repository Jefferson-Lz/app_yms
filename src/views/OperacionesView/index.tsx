import { useState, useEffect } from 'react';
import {
  Truck,
  Grid3X3,
  FileText,
  Bell,
  Clock,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Package,
  Hash,
  RefreshCw,
} from 'lucide-react';
import type { Rampa, Alerta } from '../../types';
import { useRampas } from '../../hooks/useRampas';
import { useUnidades } from '../../hooks/useUnidades';
import type { UnidadRow } from '../../hooks/useUnidades';
import { useAlertas } from '../../hooks/useAlertas';

// ─── Helpers ─────────────────────────────────────────────────────────────────

const estadoLabel: Record<string, string> = {
  en_rampa: 'En Rampa',
  cargando: 'Cargando',
  carga_completa: 'Carga Completa',
  precinto_colocado: 'Precinto Colocado',
  guias_en_preparacion: 'Guías en Preparación',
  guias_listas: 'Guías Listas',
};

const estadoColor: Record<string, string> = {
  en_rampa: 'bg-blue-50 text-blue-700 border-blue-200',
  cargando: 'bg-amber-50 text-amber-700 border-amber-200',
  carga_completa: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  precinto_colocado: 'bg-purple-50 text-purple-700 border-purple-200',
  guias_en_preparacion: 'bg-orange-50 text-orange-700 border-orange-200',
  guias_listas: 'bg-teal-50 text-teal-700 border-teal-200',
};

const DEFAULT_COLOR = 'bg-slate-50 text-slate-600 border-slate-200';

function useTime() {
  const [time, setTime] = useState(() => new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
  useEffect(() => {
    const t = setInterval(() => setTime(new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', second: '2-digit' })), 1000);
    return () => clearInterval(t);
  }, []);
  return time;
}

// ─── Mock espera queue (from programación — replaced by Supabase later) ───────

interface UnidadEnEspera {
  id: string;
  placa: string;
  empresa: string;
  ruta: string;
  hora_cita: string;
  hora_llegada: string;
  bultos_declarados: number;
}

const MOCK_ESPERA: UnidadEnEspera[] = [
  { id: 'e-1', placa: 'BZF-902', empresa: 'Induamerica Trans', ruta: 'Trujillo', hora_cita: '07:30', hora_llegada: '07:25', bultos_declarados: 3100 },
  { id: 'e-2', placa: 'AGH-482', empresa: 'Corp. Lely', ruta: 'Huancayo', hora_cita: '08:15', hora_llegada: '08:10', bultos_declarados: 2300 },
  { id: 'e-3', placa: 'AXY-734', empresa: 'SCHARFF', ruta: 'Cusco', hora_cita: '14:00', hora_llegada: '13:55', bultos_declarados: 2500 },
];

// ─── Active states shown in Documentación tab ─────────────────────────────────

const ACTIVE_ESTADOS = new Set([
  'en_rampa', 'cargando', 'carga_completa',
  'precinto_colocado', 'guias_en_preparacion', 'guias_listas',
]);

// ─── Component ───────────────────────────────────────────────────────────────

export default function OperacionesView() {
  const time = useTime();
  const [activeTab, setActiveTab] = useState<'rampas' | 'documentacion'>('rampas');
  const [assigningRampa, setAssigningRampa] = useState<string | null>(null);
  const [selectedUnidad, setSelectedUnidad] = useState<string>('');
  const [espera] = useState<UnidadEnEspera[]>(MOCK_ESPERA);

  const { rampas, loading: rampasLoading, fetchRampas, asignarUnidad, liberarRampa } = useRampas();
  const { unidades, insertarUnidad, actualizarEstado } = useUnidades();
  const { alertas, marcarLeida } = useAlertas('operaciones');

  const ciclo = unidades.filter(u => ACTIVE_ESTADOS.has(u.estado));
  const unreadAlertas = alertas.filter((a: Alerta) => !a.leida).length;

  const rampaActualData = (r: Rampa): UnidadRow | undefined =>
    r.unidad_id ? unidades.find(u => u.id === r.unidad_id) : undefined;

  const handleAsignarRampa = async (rampaId: string) => {
    if (!selectedUnidad) return;
    const unidadEnEspera = espera.find(u => u.id === selectedUnidad);
    if (!unidadEnEspera) return;

    const newId = await insertarUnidad({
      placa: unidadEnEspera.placa,
      empresa_nombre: unidadEnEspera.empresa,
      ruta: unidadEnEspera.ruta,
      estado: 'en_rampa',
      rampa_id: rampaId,
      bultos_declarados: unidadEnEspera.bultos_declarados,
      t2_rampa: new Date().toISOString(),
    });

    if (!newId) return;
    await asignarUnidad(rampaId, newId);

    setAssigningRampa(null);
    setSelectedUnidad('');
  };

  const handleMarcarGuiasListas = async (unidadId: string) => {
    await actualizarEstado(unidadId, 'guias_listas');
  };

  const handleConfirmarEntrega = async (unidadId: string) => {
    const u = unidades.find(u => u.id === unidadId);
    await actualizarEstado(unidadId, 'salida', { t_guias_entregadas: new Date().toISOString() });
    if (u?.rampa_id) await liberarRampa(u.rampa_id);
  };

  const handleMarcarAlertaLeida = async (alertaId: string) => {
    const alerta = alertas.find((a: Alerta) => a.id === alertaId);
    await marcarLeida(alertaId);
    if (alerta) {
      await actualizarEstado(alerta.unidad_id, 'guias_en_preparacion');
    }
  };

  return (
    <div className="bg-slate-50 text-slate-900 font-sans min-h-screen flex flex-col">
      {/* Header */}
      <header className="flex justify-between items-center px-6 md:px-8 h-16 bg-white border-b border-slate-200 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 text-white p-1.5 rounded-lg">
            <Grid3X3 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-slate-900 tracking-tight leading-none">Operaciones</h1>
            <p className="text-[10px] text-slate-500 font-medium uppercase tracking-widest">Control de Patio — CD Santa Anita</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-100 text-slate-700 text-xs font-mono rounded-lg border border-slate-200">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>{time}</span>
          </div>

          <button
            onClick={() => setActiveTab('documentacion')}
            className="relative p-2 hover:bg-slate-100 rounded-full transition-all text-slate-600 cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            {unreadAlertas > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-600 text-[9px] text-white font-bold flex items-center justify-center rounded-full border border-white animate-pulse">
                {unreadAlertas}
              </span>
            )}
          </button>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm">O</div>
            <div className="hidden md:block">
              <p className="text-xs font-bold text-slate-900">Coord. Operaciones</p>
              <p className="text-[10px] text-slate-500">Turno Mañana</p>
            </div>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b border-slate-200 px-6 md:px-8">
        <div className="flex gap-0">
          <button
            onClick={() => setActiveTab('rampas')}
            className={`flex items-center gap-2 px-5 py-4 text-xs font-bold uppercase tracking-widest border-b-2 transition-all cursor-pointer ${
              activeTab === 'rampas' ? 'text-blue-600 border-blue-600' : 'text-slate-500 border-transparent hover:text-slate-800'
            }`}
          >
            <Grid3X3 className="w-4 h-4" />
            Asignación de Rampas
          </button>
          <button
            onClick={() => setActiveTab('documentacion')}
            className={`flex items-center gap-2 px-5 py-4 text-xs font-bold uppercase tracking-widest border-b-2 transition-all cursor-pointer relative ${
              activeTab === 'documentacion' ? 'text-blue-600 border-blue-600' : 'text-slate-500 border-transparent hover:text-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            Documentación / Guías
            {unreadAlertas > 0 && (
              <span className="ml-1 bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">{unreadAlertas}</span>
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-8">
        <div className="max-w-7xl mx-auto">

          {activeTab === 'rampas' ? (
            <div className="space-y-6">
              {/* KPIs */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Rampas Libres', value: rampas.filter((r: Rampa) => r.estado === 'libre').length, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                  { label: 'Rampas Ocupadas', value: rampas.filter((r: Rampa) => r.estado === 'ocupada').length, color: 'text-blue-600', bg: 'bg-blue-50' },
                  { label: 'En Mantenimiento', value: rampas.filter((r: Rampa) => r.estado === 'mantenimiento').length, color: 'text-amber-600', bg: 'bg-amber-50' },
                  { label: 'Esperando Rampa', value: espera.length, color: 'text-purple-600', bg: 'bg-purple-50' },
                ].map(kpi => (
                  <div key={kpi.label} className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3 shadow-xs">
                    <div className={`${kpi.bg} p-2.5 rounded-xl`}>
                      <Truck className={`w-5 h-5 ${kpi.color}`} />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{kpi.label}</p>
                      <p className={`text-2xl font-extrabold ${kpi.color} tracking-tight`}>{String(kpi.value).padStart(2, '0')}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* Rampas Grid */}
                <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                  <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">Estado de Rampas / Muelles</h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">Haz clic en una rampa libre para asignar una unidad</p>
                    </div>
                    <button
                      onClick={fetchRampas}
                      disabled={rampasLoading}
                      className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer transition-colors disabled:opacity-40"
                    >
                      <RefreshCw className={`w-4 h-4 ${rampasLoading ? 'animate-spin' : ''}`} />
                    </button>
                  </div>

                  <div className="p-5 grid grid-cols-3 md:grid-cols-4 gap-3">
                    {rampas.map((r: Rampa) => {
                      const unidadData = rampaActualData(r);
                      return (
                        <button
                          key={r.id}
                          onClick={() => r.estado === 'libre' && setAssigningRampa(r.id)}
                          disabled={r.estado !== 'libre'}
                          className={`rounded-xl border-2 p-3 text-left transition-all ${
                            r.estado === 'libre'
                              ? 'border-emerald-300 bg-emerald-50 hover:bg-emerald-100 hover:border-emerald-400 cursor-pointer hover:shadow-md'
                              : r.estado === 'ocupada'
                              ? 'border-blue-300 bg-blue-50 cursor-default'
                              : 'border-slate-200 bg-slate-50 cursor-not-allowed opacity-60'
                          }`}
                        >
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{r.codigo}</p>
                          {r.estado === 'libre' ? (
                            <p className="text-xs font-bold text-emerald-700 mt-1">● Libre</p>
                          ) : r.estado === 'ocupada' && unidadData ? (
                            <>
                              <p className="text-xs font-bold text-blue-800 mt-1 font-mono">{unidadData.placa}</p>
                              <p className="text-[9px] text-blue-600 truncate">{(unidadData.empresa_nombre ?? '').slice(0, 12)}</p>
                              <span className={`mt-1.5 inline-block text-[8px] font-bold px-1.5 py-0.5 rounded-full border ${estadoColor[unidadData.estado] ?? DEFAULT_COLOR}`}>
                                {estadoLabel[unidadData.estado] ?? unidadData.estado}
                              </span>
                            </>
                          ) : r.estado === 'mantenimiento' ? (
                            <p className="text-xs font-bold text-amber-700 mt-1">⚠ Mant.</p>
                          ) : (
                            <p className="text-xs font-bold text-blue-700 mt-1">● Ocupada</p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Cola de espera */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                  <div className="p-5 border-b border-slate-100">
                    <h3 className="font-bold text-slate-900 text-sm">Cola de Espera</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">{espera.length} unidad(es) esperando rampa</p>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {espera.length === 0 ? (
                      <div className="p-8 text-center">
                        <Truck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        <p className="text-xs text-slate-500">No hay unidades en espera</p>
                      </div>
                    ) : (
                      espera.map(u => (
                        <div key={u.id} className="p-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-bold text-slate-900 text-sm">{u.placa}</span>
                            <span className="text-[10px] bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full font-bold">EN ESPERA</span>
                          </div>
                          <p className="text-[11px] text-slate-500">{u.empresa}</p>
                          <div className="flex items-center gap-3 text-[10px] text-slate-400">
                            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{u.ruta}</span>
                            <span className="flex items-center gap-1"><Package className="w-3 h-3" />{u.bultos_declarados.toLocaleString()} bultos</span>
                          </div>
                          <div className="flex gap-2 text-[10px] text-slate-500">
                            <span>Cita: <b className="text-slate-700">{u.hora_cita}</b></span>
                            <span>Llegó: <b className="text-slate-700">{u.hora_llegada}</b></span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

          ) : (
            /* DOCUMENTACIÓN TAB */
            <div className="space-y-6">
              <div>
                <h2 className="font-semibold text-2xl text-slate-900 tracking-tight">Seguimiento de Documentación</h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Prepara las guías de remisión antes de que el conductor llegue. Las alertas del Prevencionista aparecen aquí.
                </p>
              </div>

              {/* Alertas pendientes */}
              {alertas.filter((a: Alerta) => !a.leida).length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                    <Bell className="w-4 h-4 text-red-500" />
                    Nuevas alertas del Prevencionista
                  </h3>
                  {alertas.filter((a: Alerta) => !a.leida).map((alerta: Alerta) => (
                    <div key={alerta.id} className="bg-purple-50 border border-purple-200 rounded-2xl p-4 flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="bg-purple-100 p-2 rounded-lg flex-shrink-0">
                          <CheckCircle2 className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-purple-900">Precinto aprobado — iniciar preparación de guías</p>
                          <p className="text-[11px] text-purple-700 mt-1">{alerta.mensaje}</p>
                          <p className="text-[10px] text-purple-400 mt-1">{new Date(alerta.created_at).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })} hs</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleMarcarAlertaLeida(alerta.id)}
                        className="flex-shrink-0 bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-colors"
                      >
                        Iniciar Guías
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Panel de seguimiento */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="p-5 border-b border-slate-100">
                  <h3 className="font-bold text-slate-900 text-sm">Panel de Seguimiento</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">Todas las unidades del turno — actualizadas en tiempo real</p>
                </div>

                <div className="divide-y divide-slate-100">
                  {ciclo.length === 0 ? (
                    <div className="p-12 text-center">
                      <Truck className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                      <p className="text-sm font-semibold text-slate-700">No hay unidades activas</p>
                      <p className="text-xs text-slate-400 mt-1">Las unidades asignadas a rampas aparecerán aquí</p>
                    </div>
                  ) : (
                    ciclo.map((u: UnidadRow) => (
                      <div key={u.id} className="p-5 flex items-center justify-between gap-4 flex-wrap">
                        <div className="flex items-center gap-4">
                          <div className="flex flex-col gap-0.5">
                            <span className="font-mono font-bold text-slate-900">{u.placa}</span>
                            <span className="text-[10px] text-slate-400">{u.empresa_nombre ?? ''}</span>
                          </div>
                          <div className="hidden md:flex flex-col gap-0.5 text-[11px] text-slate-500">
                            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{u.ruta ?? ''}</span>
                            <span className="flex items-center gap-1"><Grid3X3 className="w-3 h-3" />{u.rampa_codigo ?? ''}</span>
                          </div>
                          {u.num_precinto && (
                            <div className="flex flex-col gap-0.5 text-[11px] text-slate-500">
                              <span className="flex items-center gap-1"><Hash className="w-3 h-3" />Precinto: <b className="text-slate-700">{u.num_precinto}</b></span>
                              {u.bultos_contados !== null && (
                                <span className="flex items-center gap-1">
                                  <Package className="w-3 h-3" />
                                  <b>{u.bultos_contados}</b>/{u.bultos_declarados} bultos
                                  {u.bultos_contados !== u.bultos_declarados && (
                                    <AlertTriangle className="w-3 h-3 text-amber-500" />
                                  )}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${estadoColor[u.estado] ?? DEFAULT_COLOR}`}>
                            {estadoLabel[u.estado] ?? u.estado}
                          </span>

                          {u.estado === 'guias_en_preparacion' && (
                            <button
                              onClick={() => handleMarcarGuiasListas(u.id)}
                              className="bg-teal-600 hover:bg-teal-700 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-colors"
                            >
                              Marcar Guías Listas
                            </button>
                          )}

                          {u.estado === 'guias_listas' && (
                            <button
                              onClick={() => handleConfirmarEntrega(u.id)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-colors flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Guías Entregadas — Salida
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Alertas ya leídas */}
              {alertas.filter((a: Alerta) => a.leida).length > 0 && (
                <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4">
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3">Alertas anteriores (procesadas)</h4>
                  <div className="space-y-2">
                    {alertas.filter((a: Alerta) => a.leida).map((a: Alerta) => (
                      <div key={a.id} className="flex items-center gap-2 text-[11px] text-slate-500">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                        <span>{a.mensaje}</span>
                        <span className="text-slate-400 ml-auto flex-shrink-0">
                          {new Date(a.created_at).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })} hs
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Asignar Rampa Modal */}
      {assigningRampa && (
        <div className="fixed inset-0 bg-slate-950/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border border-slate-200 p-6 space-y-5">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Asignar unidad a {rampas.find((r: Rampa) => r.id === assigningRampa)?.codigo}</h3>
              <p className="text-xs text-slate-400 mt-1">Selecciona la unidad de la cola de espera</p>
            </div>

            <div className="space-y-2">
              {espera.map(u => (
                <label key={u.id} className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${selectedUnidad === u.id ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-slate-300'}`}>
                  <input type="radio" name="unidad" value={u.id} checked={selectedUnidad === u.id} onChange={() => setSelectedUnidad(u.id)} className="accent-blue-600" />
                  <div>
                    <p className="font-mono font-bold text-slate-900 text-sm">{u.placa}</p>
                    <p className="text-[11px] text-slate-500">{u.empresa} — {u.ruta} — {u.bultos_declarados.toLocaleString()} bultos</p>
                  </div>
                </label>
              ))}
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={() => { setAssigningRampa(null); setSelectedUnidad(''); }} className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-50 cursor-pointer">
                Cancelar
              </button>
              <button
                onClick={() => handleAsignarRampa(assigningRampa)}
                disabled={!selectedUnidad}
                className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 disabled:opacity-40 cursor-pointer transition-colors"
              >
                Confirmar Asignación
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
