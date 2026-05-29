/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Lock, History, ShieldAlert, Award, UserCheck, ShieldCheck } from 'lucide-react';

interface SidebarProps {
  activeScreen: 'control' | 'estibas' | 'historial' | 'prevencionista';
  setActiveScreen: (screen: 'control' | 'estibas' | 'historial' | 'prevencionista') => void;
  pendingCount: number;
  alertsCount?: number;
  estibasActiveCount?: number;
  prevPendingCount?: number;
}

export default function Sidebar({
  activeScreen,
  setActiveScreen,
  pendingCount,
  alertsCount: _alertsCount,
  estibasActiveCount = 0,
  prevPendingCount = 0,
}: SidebarProps) {
  return (
    <aside className="hidden md:flex flex-col h-screen w-64 bg-slate-50 border-r border-slate-200 flex-shrink-0">
      <div className="flex flex-col h-full p-6 gap-6">
        {/* Brand Section */}
        <div className="px-2 py-2">
          <div className="flex items-center gap-2 mb-1">
            <div className="bg-blue-600 text-white p-1.5 rounded-lg">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h1 className="font-semibold text-lg text-slate-900 tracking-tight">Security Portal</h1>
          </div>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest pl-9">
            Logistics Center
          </p>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-2">
          <button
            onClick={() => setActiveScreen('control')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-150 text-left cursor-pointer ${
              activeScreen === 'control'
                ? 'bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <div className="flex items-center gap-3">
              <Lock className="w-4 h-4" />
              <span className="text-xs uppercase font-bold tracking-wider">Control de Accesos</span>
            </div>
            {pendingCount > 0 && (
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                activeScreen === 'control' ? 'bg-blue-200 text-blue-800' : 'bg-slate-200 text-slate-700'
              }`}>
                {pendingCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveScreen('estibas')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-150 text-left cursor-pointer ${
              activeScreen === 'estibas'
                ? 'bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <div className="flex items-center gap-3">
              <UserCheck className="w-4 h-4" />
              <span className="text-xs uppercase font-bold tracking-wider">Ingreso de Personal</span>
            </div>
            {estibasActiveCount > 0 && (
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                activeScreen === 'estibas' ? 'bg-emerald-200 text-emerald-800' : 'bg-slate-200 text-slate-700'
              }`}>
                {estibasActiveCount} active
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveScreen('historial')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-150 text-left cursor-pointer ${
              activeScreen === 'historial'
                ? 'bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <History className="w-4 h-4" />
            <span className="text-xs uppercase font-bold tracking-wider">Historial de Ingresos</span>
          </button>

          <div className="pt-2 mt-2 border-t border-slate-200">
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-4 mb-2">Prevencionista</p>
            <button
              onClick={() => setActiveScreen('prevencionista')}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-150 text-left cursor-pointer ${
                activeScreen === 'prevencionista'
                  ? 'bg-violet-50 text-violet-700 font-semibold border-l-4 border-violet-600'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-4 h-4" />
                <span className="text-xs uppercase font-bold tracking-wider">Verificar Precinto</span>
              </div>
              {prevPendingCount > 0 && (
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  activeScreen === 'prevencionista' ? 'bg-violet-200 text-violet-800' : 'bg-amber-100 text-amber-700'
                }`}>
                  {prevPendingCount}
                </span>
              )}
            </button>
          </div>
        </nav>

        {/* Info Box */}
        <div className="bg-slate-100/80 rounded-xl p-4 border border-slate-200/60">
          <div className="flex items-center gap-2 text-slate-800 mb-1">
            <Award className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-bold uppercase tracking-wider">Centro de Carga</span>
          </div>
          <p className="text-[11px] text-slate-500 leading-normal">
            Verifique la vigencia de la homologación vehicular y de estiba antes de autorizar ingresos.
          </p>
        </div>

        {/* User Avatar Section */}
        <div className="mt-auto pt-4 border-t border-slate-200">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                alt="User Profile"
                className="w-10 h-10 rounded-full object-cover border border-slate-200"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDEk-I6fHC43QhrgGbrvc7Uxm8u7hiHOLoNpLqSJaR7Rirpha0EERUbmaBg4YdNbJxSvtlRLSqZow9ys89S2hb5ZreFnpojp8nhLpVK_cl1Z5ONk9t3Z5w01iBnA7PKedRan063dbdzqbS7QI4c0cSiuNPPWFtli3yyryV41u_PgI63d5ZJelvB8cQD1xNGxdkJ4dKx9uvLXqgEiRExkddvRUGT-tCu96xhnkUOaTWoCN_NGlNQj4KUak0-R3o5tFvTXcAd_mguEg"
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-slate-50 rounded-full" />
            </div>
            <div className="overflow-hidden">
              <p className="font-bold text-xs text-slate-900 truncate">Oficial Ramírez</p>
              <p className="text-[10px] text-slate-500 truncate font-medium">Turno Mañana</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
