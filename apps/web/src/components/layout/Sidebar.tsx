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
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuth } from '../../providers/AuthProvider';
import { Role, ROLE_LABELS } from '@arohon/shared';

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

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

  return (
    <aside className="w-64 border-r border-gray-800/80 bg-gray-950 flex flex-col justify-between shrink-0 select-none min-h-screen">
      <div>
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-gray-800/80 gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center font-black text-white text-base shadow-lg shadow-blue-500/20">
            A
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold tracking-tight text-white text-base">ArohonOS</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 font-mono border border-blue-500/20">
                Core
              </span>
            </div>
            <p className="text-[11px] text-gray-400 font-medium">Digital Agency</p>
          </div>
        </div>

        {/* Navigation */}
        <div className="px-3 py-4 space-y-1">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-2">
            Navigation
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all group',
                  isActive
                    ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/60',
                )}
              >
                <Icon
                  className={cn(
                    'w-4 h-4 transition-colors',
                    isActive ? 'text-blue-400' : 'text-gray-400 group-hover:text-gray-300',
                  )}
                />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* User Footer */}
      <div className="p-3 border-t border-gray-800/80">
        <div className="p-2.5 rounded-lg bg-gray-900/80 border border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-xs font-bold text-blue-400 shrink-0">
              {user?.firstName?.[0] || 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-gray-200 truncate">
                {user ? `${user.firstName} ${user.lastName}` : 'Guest User'}
              </p>
              <p className="text-[10px] text-gray-400 truncate font-medium">
                {getRoleLabel()}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            className="p-1.5 rounded-md hover:bg-gray-800 text-gray-400 hover:text-rose-400 transition-colors"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
