// @ts-nocheck
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  LayoutDashboard, 
  Calendar, 
  Map, 
  Truck, 
  BarChart3, 
  Settings, 
  LogOut, 
  Plus,
  Compass,
  Users
} from 'lucide-react';
import type { ActiveView } from '../types';

interface SidebarProps {
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
}

export default function Sidebar({ activeView, setActiveView }: SidebarProps) {
  const navItems = [
    { id: 'programacion' as ActiveView, label: 'Programación', icon: Calendar },
    { id: 'proveedores' as ActiveView, label: 'Gestión de Placas', icon: Truck },
    { id: 'personal' as ActiveView, label: 'Gestión de Personal', icon: Users },
    { id: 'dashboard' as ActiveView, label: 'Ciclo de Vida CD', icon: LayoutDashboard },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full flex flex-col py-6 bg-[#e9edff] border-r border-[#c3c6d6] w-64 z-40 transition-all duration-300">
      {/* Brand Logo & Header */}
      <div className="px-6 mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-[#0052cc] rounded flex items-center justify-center text-white shadow-md animate-pulse">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <h1 id="sidebar-brand-title" className="text-lg font-bold text-[#051a3e] tracking-tight">DISTRIBUCIÓN</h1>
            <p className="text-[10px] uppercase tracking-widest text-[#737685] font-semibold">Operaciones Globales</p>
          </div>
        </div>
      </div>

      {/* Main Navigation Links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 custom-scrollbar">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                isActive 
                  ? 'bg-[#0052cc] text-white font-semibold shadow-sm' 
                  : 'text-[#434654] hover:bg-[#d8e2ff] hover:text-[#051a3e]'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-[#737685]'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer Area with Utilities & Session Control */}
      <div className="mt-auto px-3 pt-4 border-t border-[#c3c6d6] space-y-1">
        <button
          onClick={() => setActiveView('ajustes')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
            activeView === 'ajustes' 
              ? 'bg-[#0052cc] text-white font-semibold' 
              : 'text-[#434654] hover:bg-[#d8e2ff] hover:text-[#051a3e]'
          }`}
        >
          <Settings className="w-5 h-5 text-[#737685]" />
          <span>Ajustes</span>
        </button>

        <button
          onClick={() => {
            if (confirm('¿Está seguro de que desea cerrar sesión?')) {
              alert('Simulación de cierre de sesión completada.');
            }
          }}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-800 transition-colors cursor-pointer"
        >
          <LogOut className="w-5 h-5" />
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </aside>
  );
}
