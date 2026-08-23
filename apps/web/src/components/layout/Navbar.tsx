'use client';

import React from 'react';
import { Bell, Search, LogOut, ShieldCheck, Zap } from 'lucide-react';
import { useAuth } from '../../providers/AuthProvider';
import { Button } from '../ui/Button';

export function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 border-b border-gray-800/80 bg-gray-950/60 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Search Input */}
      <div className="flex items-center gap-3 w-96">
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search projects, tasks, employees, or clients... (Press /)"
            className="w-full bg-gray-900/80 border border-gray-800 rounded-lg pl-9 pr-4 py-1.5 text-xs text-gray-200 placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
          />
        </div>
      </div>

      {/* Right Actions & Profile */}
      <div className="flex items-center gap-3">
        {/* Realtime Engine Status */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-medium text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Realtime Live</span>
        </div>

        {/* Notifications */}
        <button className="p-2 rounded-lg bg-gray-900 border border-gray-800 text-gray-400 hover:text-gray-200 relative transition-colors">
          <Bell className="w-4 h-4" />
          <span className="w-2 h-2 bg-blue-500 rounded-full absolute top-1.5 right-1.5" />
        </button>

        <div className="h-6 w-px bg-gray-800" />

        {/* User logout */}
        <Button variant="ghost" size="sm" onClick={logout} className="text-gray-400 hover:text-rose-400 text-xs">
          <LogOut className="w-3.5 h-3.5 mr-1.5" />
          Sign Out
        </Button>
      </div>
    </header>
  );
}
