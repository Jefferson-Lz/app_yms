// @ts-nocheck
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Search, Bell, HelpCircle, ShieldAlert } from 'lucide-react';
import type { SubViewFilter } from '../types';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeSubFilter: SubViewFilter;
  setActiveSubFilter: (filter: SubViewFilter) => void;
}

export default function Header({ 
  searchQuery, 
  setSearchQuery, 
  activeSubFilter, 
  setActiveSubFilter 
}: HeaderProps) {
  return (
    <header className="flex justify-between items-center w-full px-6 h-16 bg-white border-b border-[#c3c6d6] sticky top-0 z-30 shadow-none">
      {/* Search and Brand Area */}
      <div className="flex items-center gap-4">
        <span className="text-xl font-extrabold text-[#003d9b] tracking-wider">YMS</span>
      </div>

      {/* Inputs and Actions */}
      <div className="flex items-center gap-5">
        {/* Search input field */}
        <div className="relative group hidden md:block">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#737685] group-focus-within:text-[#0052cc]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-[#f1f3ff] border border-transparent hover:border-[#c3c6d6] rounded-full pl-9 pr-4 py-1.5 w-64 focus:bg-white focus:border-[#0052cc] focus:ring-2 focus:ring-[#c4d2ff] text-xs outline-none transition-all placeholder-[#737685] text-[#051a3e]"
            placeholder="Buscar en la programación o transportistas..."
          />
        </div>

        {/* Global actions and triggers */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => alert('Todas las operaciones del patio en tiempo real. Sistema Sincronizado.')}
            className="p-2 text-[#434654] hover:bg-[#f1f3ff] rounded-full transition-colors relative"
            title="Notificaciones"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-600 rounded-full"></span>
          </button>
          
          <button 
            onClick={() => alert('Ayuda del operador: Guías de carga de CD Santa Anita, cubicación exacta, y consolidación de fletes.')}
            className="p-2 text-[#434654] hover:bg-[#f1f3ff] rounded-full transition-colors"
            title="Soporte y Ayuda"
          >
            <HelpCircle className="w-5 h-5" />
          </button>

          {/* User profile avatar and info */}
          <div className="flex items-center gap-2 pl-2 border-l border-[#c3c6d6]">
            <div className="hidden lg:flex flex-col text-right">
              <span className="text-xs font-semibold text-[#051a3e]">Operador Logístico</span>
              <span className="text-[10px] text-[#737685]">ivonne.leon@fp.pe</span>
            </div>
            
            <div className="h-9 w-9 rounded-full overflow-hidden border border-[#c3c6d6] shadow-inner bg-slate-100 flex items-center justify-center text-[#003d9b] font-bold text-sm">
              IL
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
