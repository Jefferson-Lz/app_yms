// @ts-nocheck
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, AlertTriangle, CheckCircle, ShieldAlert } from 'lucide-react';
import type { SecurityAlert } from '../types';

interface AlertsModalProps {
  isOpen: boolean;
  onClose: () => void;
  alerts: SecurityAlert[];
  onResolveAlert: (id: string) => void;
}

export default function AlertsModal({
  isOpen,
  onClose,
  alerts,
  onResolveAlert,
}: AlertsModalProps) {
  if (!isOpen) return null;

  const activeAlerts = alerts.filter(a => !a.resolved);
  const resolvedAlerts = alerts.filter(a => a.resolved);

  return (
    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
          <div className="flex items-center gap-2 text-red-600">
            <ShieldAlert className="w-5 h-5 animate-bounce" />
            <h3 className="font-semibold text-slate-900 text-base">Alertas de Seguridad Hoy</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contents */}
        <div className="p-6 space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar">
          {activeAlerts.length === 0 ? (
            <div className="text-center py-6 flex flex-col items-center justify-center">
              <CheckCircle className="w-12 h-12 text-emerald-500 mb-2" />
              <p className="font-semibold text-slate-900 text-sm">¡Excelente! Sin alertas pendientes</p>
              <p className="text-xs text-slate-500">Todos los conductores y vehículos cumplen con las reglas de homologación.</p>
            </div>
          ) : (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Pendientes ({activeAlerts.length})</h4>
              {activeAlerts.map(alert => (
                <div
                  key={alert.id}
                  className={`p-4 rounded-xl border flex gap-3 ${
                    alert.severity === 'high'
                      ? 'bg-red-50 text-red-900 border-red-200'
                      : 'bg-amber-50 text-amber-900 border-amber-200'
                  }`}
                >
                  <AlertTriangle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                    alert.severity === 'high' ? 'text-red-600' : 'text-amber-600'
                  }`} />
                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between items-start">
                      <p className="font-semibold text-xs">{alert.title}</p>
                      <span className="text-[10px] opacity-60 font-mono">{alert.time}</span>
                    </div>
                    <p className="text-xs opacity-80 leading-relaxed font-medium">
                      {alert.description}
                    </p>
                    <div className="pt-2">
                      <button
                        onClick={() => onResolveAlert(alert.id)}
                        className={`text-[10px] font-bold px-2 py-1 rounded cursor-pointer transition-all ${
                          alert.severity === 'high'
                            ? 'bg-red-600 text-white hover:bg-red-700'
                            : 'bg-amber-600 text-white hover:bg-amber-700'
                        }`}
                      >
                        Marcar como Solucionado
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {resolvedAlerts.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Resueltas ({resolvedAlerts.length})</h4>
              {resolvedAlerts.map(alert => (
                <div key={alert.id} className="p-3 bg-slate-50 rounded-lg text-slate-600 border border-slate-200 flex gap-3 opacity-60">
                  <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1 text-xs">
                    <p className="font-semibold text-slate-800 line-through">{alert.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{alert.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-bold transition-all cursor-pointer"
          >
            Cerrar Ventana
          </button>
        </div>
      </div>
    </div>
  );
}
