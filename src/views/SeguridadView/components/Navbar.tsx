// @ts-nocheck
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Search, Bell, Shield, User, Clock, Menu } from 'lucide-react';

interface NavbarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onAlertsClick: () => void;
  activeAlertsCount: number;
  onMobileMenuToggle?: () => void;
}

export default function Navbar({
  searchQuery,
  setSearchQuery,
  onAlertsClick,
  activeAlertsCount,
  onMobileMenuToggle,
}: NavbarProps) {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    // Elegant clock display matching Peru timezone (or browser local)
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="flex justify-between items-center w-full px-6 md:px-8 h-16 bg-white border-b border-slate-200 z-10">
      <div className="flex items-center gap-4">
        {/* Mobile menu trigger */}
        <button
          onClick={onMobileMenuToggle}
          className="md:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <span className="font-bold text-xl md:text-2xl text-blue-600 tracking-tight flex items-center gap-2">
          <span>Logistics Hub</span>
        </span>

        {/* Search input - Hidden in mobile, fully styled matching mockup */}
        <div className="hidden md:flex items-center bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 ml-4">
          <Search className="w-4 h-4 text-slate-400 mr-2" />
          <input
            className="bg-transparent border-none text-xs w-64 p-0 font-medium placeholder-slate-400 text-slate-700 outline-none"
            placeholder="Buscar por placa, DNI, chofer o empresa..."
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-slate-400 hover:text-slate-600 text-[10px] font-bold ml-2 underline cursor-pointer"
            >
              Limpiar
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        {/* Real-time Clock display */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-slate-100 text-slate-700 text-xs font-mono rounded-lg border border-slate-200">
          <Clock className="w-3.5 h-3.5 text-slate-500" />
          <span>{time || '03:26:09 UTC'}</span>
        </div>

        {/* Notification Bell matching mockup */}
        <button
          onClick={onAlertsClick}
          className="p-2 hover:bg-slate-100 rounded-full transition-all text-slate-600 relative cursor-pointer"
          title="Ver alertas de seguridad"
        >
          <Bell className="w-5 h-5" />
          {activeAlertsCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-600 text-[9px] text-white font-bold flex items-center justify-center rounded-full border border-white animate-pulse">
              {activeAlertsCount}
            </span>
          )}
        </button>

        {/* User profile dropdown - click changes or alerts user status */}
        <button className="p-2 hover:bg-slate-100 rounded-full transition-all text-slate-600 cursor-pointer">
          <User className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
