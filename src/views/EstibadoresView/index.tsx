import { useState, useEffect, useCallback } from 'react';
import { Truck, Package, MapPin, Clock, CheckCircle2, RefreshCw, Loader2 } from 'lucide-react';
import { useRampas } from '../../hooks/useRampas';
import { useUnidades } from '../../hooks/useUnidades';
import type { UnidadRow } from '../../hooks/useUnidades';
import type { Rampa } from '../../types';

// ─── Types ────────────────────────────────────────────────────────────────────

type EstibadorStatus = 'pendiente' | 'en_camino' | 'cargando' | 'terminado';

interface EstibadorCard {
  rampaId: string;
  rampaCodigo: string;
  unidad: UnidadRow;
  miEstado: EstibadorStatus;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const statusConfig: Record<EstibadorStatus, { label: string; color: string; bg: string; border: string }> = {
  pendiente: { label: 'Ir a Rampa', color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200' },
  en_camino: { label: 'En Camino', color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200' },
  cargando:  { label: 'Cargando',  color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200' },
  terminado: { label: 'Terminado', color: 'text-slate-500', bg: 'bg-slate-50', border: 'border-slate-200' },
};

const nextStatus: Record<EstibadorStatus, EstibadorStatus | null> = {
  pendiente: 'en_camino',
  en_camino: 'cargando',
  cargando:  'terminado',
  terminado: null,
};

const actionLabel: Record<EstibadorStatus, string> = {
  pendiente: '→ Voy para allá',
  en_camino: '→ Empecé a cargar',
  cargando:  '✓ Terminé la carga',
  terminado: '',
};

function formatHora(ts: string | null): string {
  if (!ts) return '--:--';
  try { return new Date(ts).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }); }
  catch { return ts; }
}

function useTime() {
  const [time, setTime] = useState(() =>
    new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })
  );
  useEffect(() => {
    const t = setInterval(
      () => setTime(new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })),
      30000
    );
    return () => clearInterval(t);
  }, []);
  return time;
}

const LS_ESTADO_KEY = 'yms_estibador_estado';

function getLocalEstado(): Record<string, EstibadorStatus> {
  try { return JSON.parse(localStorage.getItem(LS_ESTADO_KEY) || '{}'); }
  catch { return {}; }
}

function saveLocalEstado(map: Record<string, EstibadorStatus>) {
  localStorage.setItem(LS_ESTADO_KEY, JSON.stringify(map));
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function EstibadoresView() {
  const time = useTime();
  const [refreshing, setRefreshing] = useState(false);
  const [localEstado, setLocalEstado] = useState<Record<string, EstibadorStatus>>(getLocalEstado);

  const { rampas } = useRampas();
  const { unidades, actualizarEstado } = useUnidades();

  const buildCards = useCallback((): EstibadorCard[] => {
    return rampas
      .filter((r: Rampa) => r.estado === 'ocupada' && r.unidad_id)
      .map((r: Rampa) => {
        const unidad = unidades.find((u: UnidadRow) => u.id === r.unidad_id);
        if (!unidad) return null;
        return {
          rampaId: r.id,
          rampaCodigo: r.codigo,
          unidad,
          miEstado: localEstado[r.id] ?? 'pendiente',
        } as EstibadorCard;
      })
      .filter(Boolean) as EstibadorCard[];
  }, [rampas, unidades, localEstado]);

  const cards = buildCards();

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  };

  const handleAdvance = async (rampaId: string) => {
    const card = cards.find(c => c.rampaId === rampaId);
    if (!card) return;
    const next = nextStatus[card.miEstado];
    if (!next) return;

    const updated = { ...localEstado, [rampaId]: next };
    setLocalEstado(updated);
    saveLocalEstado(updated);

    if (next === 'terminado') {
      await actualizarEstado(card.unidad.id, 'carga_completa', {
        t4_carga_fin: new Date().toISOString(),
      });
    }
  };

  const activos = cards.filter(c => c.miEstado !== 'terminado');
  const terminados = cards.filter(c => c.miEstado === 'terminado');

  return (
    <div className="bg-slate-900 text-white min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 px-4 py-4 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-amber-500 p-2 rounded-xl">
            <Truck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-black text-lg text-white tracking-tight leading-none">Estibadores</h1>
            <p className="text-[11px] text-slate-400 font-medium">CD Santa Anita — Turno actual</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-slate-700 px-3 py-1.5 rounded-lg">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-sm font-bold text-white font-mono">{time}</span>
          </div>
          <button
            onClick={handleRefresh}
            className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 text-slate-300 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 max-w-lg mx-auto w-full">

        {cards.length === 0 ? (
          <div className="mt-20 text-center space-y-4">
            <div className="bg-slate-800 rounded-3xl p-10 border border-slate-700">
              <Loader2 className="w-10 h-10 text-slate-600 mx-auto mb-4 animate-spin" />
              <p className="text-lg font-bold text-slate-400">Sin rampas asignadas</p>
              <p className="text-sm text-slate-600 mt-2">
                Cuando Operaciones asigne una rampa,<br />la verás aquí automáticamente.
              </p>
              <button
                onClick={handleRefresh}
                className="mt-6 px-6 py-3 bg-amber-500 hover:bg-amber-400 text-white font-bold rounded-xl text-sm cursor-pointer transition-colors"
              >
                Actualizar
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Rampas activas */}
            {activos.length > 0 && (
              <div className="space-y-3">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest px-1">
                  Rampas asignadas — {activos.length}
                </p>
                {activos.map(card => {
                  const st = statusConfig[card.miEstado];
                  const action = actionLabel[card.miEstado];
                  const next = nextStatus[card.miEstado];
                  return (
                    <div
                      key={card.rampaId}
                      className={`rounded-2xl border-2 p-5 ${
                        card.miEstado === 'pendiente'
                          ? 'bg-amber-950 border-amber-500'
                          : card.miEstado === 'en_camino'
                          ? 'bg-blue-950 border-blue-500'
                          : 'bg-emerald-950 border-emerald-500'
                      }`}
                    >
                      {/* Rampa number — large and bold */}
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Rampa</p>
                          <p className="text-5xl font-black text-white leading-none tracking-tight">
                            {card.rampaCodigo.replace('Muelle ', '')}
                          </p>
                          <p className="text-sm text-slate-400 mt-1">{card.rampaCodigo}</p>
                        </div>
                        <span className={`text-xs font-bold px-3 py-1.5 rounded-full border ${st.bg} ${st.color} ${st.border}`}>
                          {st.label}
                        </span>
                      </div>

                      {/* Unit data */}
                      <div className="bg-black/20 rounded-xl p-3 mb-4 space-y-1.5">
                        <p className="text-2xl font-black text-white font-mono tracking-wide">{card.unidad.placa}</p>
                        <p className="text-sm text-slate-300 font-medium">{card.unidad.empresa_nombre ?? ''}</p>
                        <div className="flex items-center gap-4 text-sm text-slate-400 pt-1">
                          <span className="flex items-center gap-1.5">
                            <MapPin className="w-4 h-4" />
                            {card.unidad.ruta ?? ''}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Package className="w-4 h-4" />
                            {card.unidad.bultos_declarados.toLocaleString()} bultos
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">Asignada {formatHora(card.unidad.t2_rampa)} hs</p>
                      </div>

                      {/* Action button */}
                      {next && (
                        <button
                          onClick={() => handleAdvance(card.rampaId)}
                          className={`w-full py-4 rounded-xl text-base font-black uppercase tracking-wider cursor-pointer transition-all active:scale-95 ${
                            card.miEstado === 'pendiente'
                              ? 'bg-amber-500 hover:bg-amber-400 text-white'
                              : card.miEstado === 'en_camino'
                              ? 'bg-blue-500 hover:bg-blue-400 text-white'
                              : 'bg-emerald-500 hover:bg-emerald-400 text-white'
                          }`}
                        >
                          {action}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Terminadas */}
            {terminados.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest px-1 pt-2">
                  Terminadas
                </p>
                {terminados.map(card => (
                  <div key={card.rampaId} className="bg-slate-800 rounded-xl border border-slate-700 p-4 flex items-center gap-4 opacity-60">
                    <CheckCircle2 className="w-6 h-6 text-emerald-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-lg font-black text-white">{card.rampaCodigo}</p>
                      <p className="text-sm text-slate-400 font-mono">{card.unidad.placa}</p>
                    </div>
                    <span className="text-xs font-bold text-emerald-500">Terminado</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
