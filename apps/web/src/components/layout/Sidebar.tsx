'use client';

import React from 'react';
import Link from 'next/navigation';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  KanbanSquare,
  FolderKanban,
  Users,
  Building2,
  HardDrive,
  Settings,
  Globe,
  Smartphone,
  Code2,
  TrendingUp,
  Share2,
  ShieldAlert,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuth } from '../../providers/AuthProvider';
import { Role, DepartmentCode } from '@arohon/shared';
import { DEPARTMENT_CONFIG } from '../../lib/constants';

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  const isBoss = user?.role === Role.SUPER_ADMIN;

  const mainNav = [
    {
      name: isBoss ? "Boss Command Center" : "Department Hub",
      href: '/',
      icon: LayoutDashboard,
    },
    {
      name: 'Task Board',
      href: '/tasks',
      icon: KanbanSquare,
    },
    {
      name: 'Projects',
      href: '/projects',
      icon: FolderKanban,
    },
    {
      name: 'CRM Clients',
      href: '/clients',
      icon: Building2,
    },
    {
      name: 'Team & Workload',
      href: '/team',
      icon: Users,
    },
    {
      name: 'Storage & Assets',
      href: '/storage',
      icon: HardDrive,
    },
  ];

  const departmentNav = [
    {
      code: DepartmentCode.WEB_DEV,
      name: 'Web Dev',
      href: '/departments/web-development',
      icon: Globe,
      color: 'text-blue-400',
    },
    {
      code: DepartmentCode.APP_DEV,
      name: 'App Dev',
      href: '/departments/app-development',
      icon: Smartphone,
      color: 'text-purple-400',
    },
    {
      code: DepartmentCode.SOFTWARE_DEV,
      name: 'Software Dev',
      href: '/departments/software-development',
      icon: Code2,
      color: 'text-emerald-400',
    },
    {
      code: DepartmentCode.DIGITAL_MARKETING,
      name: 'Marketing',
      href: '/departments/digital-marketing',
      icon: TrendingUp,
      color: 'text-amber-400',
    },
    {
      code: DepartmentCode.SOCIAL_MEDIA,
      name: 'Social Media',
      href: '/departments/social-media',
      icon: Share2,
      color: 'text-pink-400',
    },
  ];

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
                v1.0
              </span>
            </div>
            <p className="text-[11px] text-gray-400 font-medium">Digital Agency Core</p>
          </div>
        </div>

        {/* Main Navigation */}
        <div className="px-3 py-4 space-y-1">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-2">
            Operations
          </p>
          {mainNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <a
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
              </a>
            );
          })}
        </div>

        {/* 5 Departments / Service Lines */}
        <div className="px-3 py-2 space-y-1">
          <div className="flex items-center justify-between px-3 mb-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
              Service Lines
            </p>
            {isBoss && (
              <span className="text-[10px] px-1 rounded bg-gray-800 text-gray-400">All 5</span>
            )}
          </div>
          {departmentNav.map((dept) => {
            const Icon = dept.icon;
            const isActive = pathname === dept.href;
            return (
              <a
                key={dept.href}
                href={dept.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all group',
                  isActive
                    ? 'bg-gray-800/80 text-white border border-gray-700'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/50',
                )}
              >
                <Icon className={cn('w-4 h-4', dept.color)} />
                <span>{dept.name}</span>
              </a>
            );
          })}
        </div>
      </div>

      {/* User Card / Role Badge */}
      <div className="p-3 border-t border-gray-800/80">
        <div className="p-2 rounded-lg bg-gray-900/80 border border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-xs font-bold text-gray-200 shrink-0">
              {user?.firstName?.[0] || 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-gray-200 truncate">
                {user ? `${user.firstName} ${user.lastName}` : 'Guest User'}
              </p>
              <p className="text-[10px] text-gray-400 truncate">
                {user?.role === Role.SUPER_ADMIN ? '👑 Super Admin (Boss)' : user?.role === Role.MANAGER ? '👨‍💼 Department Lead' : '👨‍💻 Contributor'}
              </p>
            </div>
          </div>
          <a
            href="/settings"
            className="p-1.5 rounded-md hover:bg-gray-800 text-gray-400 hover:text-gray-200"
            title="Settings"
          >
            <Settings className="w-4 h-4" />
          </a>
        </div>
      </div>
    </aside>
  );
}
