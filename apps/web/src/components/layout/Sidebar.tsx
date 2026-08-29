'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  CheckSquare,
  Users,
  UserCheck,
  FolderKanban,
  User,
  LogOut,
  X,
  Sparkles,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuth } from '../../providers/AuthProvider';
import { useSidebar } from '../../providers/SidebarProvider';
import { Role, ROLE_LABELS } from '@arohon/shared';

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { isMobileOpen, closeMobile } = useSidebar();

  const getNavItems = () => {
    if (!user) return [];

    // SUPER ADMIN: Max 4 links (Approvals & Roster managed here)
    if (user.role === Role.SUPER_ADMIN) {
      return [
        { name: 'Overview', href: '/admin', icon: LayoutDashboard },
        { name: 'Approvals & Roster', href: '/admin/roster', icon: UserCheck },
        { name: 'Work Items', href: '/admin/tasks', icon: CheckSquare },
        { name: 'Team & Depts', href: '/admin/team', icon: Users },
      ];
    }

    // MANAGER: Max 4 links (Deliverables & Projects focused)
    if (user.role === Role.MANAGER) {
      return [
        { name: 'Overview', href: '/manager', icon: LayoutDashboard },
        { name: 'Projects', href: '/manager/projects', icon: FolderKanban },
        { name: 'Work Items', href: '/manager/tasks', icon: CheckSquare },
        { name: 'Team Workload', href: '/manager/team', icon: Users },
      ];
    }

    // EMPLOYEE: Max 2 links
    return [
      { name: 'My Work', href: '/my-tasks', icon: CheckSquare },
      { name: 'Profile & Settings', href: '/settings', icon: User },
    ];
  };

  const navItems = getNavItems();

  const getRoleLabel = () => {
    if (user?.role === Role.SUPER_ADMIN) return '👑 Super Admin';
    if (user?.role === Role.MANAGER) return '👨‍💼 Manager';
    if (user?.jobRole && ROLE_LABELS[user.jobRole]) return `👨‍💻 ${ROLE_LABELS[user.jobRole]}`;
    return '👨‍💻 Employee';
  };

  const NavContent = () => (
    <div className="flex flex-col justify-between h-full">
      <div>
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-gray-800/80">
          <Link href="/" className="flex items-center gap-3 group" onClick={closeMobile}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center font-black text-white text-base shadow-lg shadow-blue-500/25 group-hover:scale-105 transition-transform">
              A
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold tracking-tight text-white text-base">ArohonOS</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400 font-mono font-semibold border border-blue-500/30">
                  v2.0
                </span>
              </div>
              <p className="text-[10px] text-gray-400 font-medium tracking-wide">Enterprise Agency Engine</p>
            </div>
          </Link>

          {/* Close button for mobile */}
          <button
            onClick={closeMobile}
            className="lg:hidden p-1.5 rounded-lg text-gray-400 hover:text-gray-100 hover:bg-gray-800/80 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="px-3 py-5 space-y-1.5">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2">
            Navigation Menu
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMobile}
                className={cn(
                  'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all group relative',
                  isActive
                    ? 'bg-gradient-to-r from-blue-600/20 to-indigo-600/10 text-blue-400 border border-blue-500/30 shadow-sm shadow-blue-500/10'
                    : 'text-gray-400 hover:text-gray-100 hover:bg-gray-900/60 border border-transparent',
                )}
              >
                <Icon
                  className={cn(
                    'w-4 h-4 transition-transform group-hover:scale-110',
                    isActive ? 'text-blue-400' : 'text-gray-400 group-hover:text-gray-200',
                  )}
                />
                <span>{item.name}</span>
                {isActive && (
                  <span className="absolute right-3 w-1.5 h-1.5 rounded-full bg-blue-400 shadow-sm shadow-blue-400" />
                )}
              </Link>
            );
          })}
        </div>
      </div>

      {/* User Card Footer */}
      <div className="p-3 border-t border-gray-800/80">
        <div className="p-2.5 rounded-xl bg-gray-900/90 border border-gray-800/90 flex items-center justify-between shadow-inner">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-sm">
              {user?.firstName?.[0] || 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-gray-100 truncate">
                {user ? `${user.firstName} ${user.lastName}` : 'Guest User'}
              </p>
              <p className="text-[10px] text-gray-400 truncate font-medium">
                {getRoleLabel()}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            className="p-1.5 rounded-lg hover:bg-rose-500/15 text-gray-400 hover:text-rose-400 transition-colors"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex w-64 border-r border-gray-800/80 bg-gray-950/95 flex-col justify-between shrink-0 select-none min-h-screen sticky top-0 h-screen z-30">
        <NavContent />
      </aside>

      {/* Mobile Slide-over Drawer Backdrop */}
      {isMobileOpen && (
        <div
          onClick={closeMobile}
          className="lg:hidden fixed inset-0 z-40 bg-black/70 backdrop-blur-sm transition-opacity animate-fade-in"
        />
      )}

      {/* Mobile Slide-over Drawer */}
      <div
        className={cn(
          'lg:hidden fixed top-0 bottom-0 left-0 z-50 w-72 bg-gray-950 border-r border-gray-800 shadow-2xl transition-transform duration-300 ease-in-out transform',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <NavContent />
      </div>
    </>
  );
}
