'use client';

import React from 'react';
import {
  Users,
  FolderKanban,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Globe,
  Smartphone,
  Code2,
  TrendingUp,
  Share2,
  Activity,
  ArrowRight,
} from 'lucide-react';
import { StatCard } from '../ui/StatCard';
import { Card, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { IBossDashboardStats, DepartmentCode } from '@arohon/shared';
import { DEPARTMENT_CONFIG } from '../../lib/constants';

interface BossCommandCenterProps {
  stats?: IBossDashboardStats;
  isLoading?: boolean;
}

export function BossCommandCenter({ stats, isLoading }: BossCommandCenterProps) {
  const departmentIcons: Record<DepartmentCode, any> = {
    [DepartmentCode.WEB_DEV]: Globe,
    [DepartmentCode.APP_DEV]: Smartphone,
    [DepartmentCode.SOFTWARE_DEV]: Code2,
    [DepartmentCode.DIGITAL_MARKETING]: TrendingUp,
    [DepartmentCode.SOCIAL_MEDIA]: Share2,
  };

  return (
    <div className="space-y-6">
      {/* Boss Command Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-100 tracking-tight">
              Boss Command Center
            </h1>
            <span className="px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-mono font-medium">
              Bird's-Eye View
            </span>
          </div>
          <p className="text-sm text-gray-400 mt-1">
            Real-time cross-department operations, project health, and workforce productivity.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/tasks"
            className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium shadow-lg shadow-blue-500/20 transition-all inline-flex items-center gap-2"
          >
            <span>Assign New Task</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Workforce"
          value={stats?.totalEmployees || 11}
          subtitle="Across 5 service lines"
          icon={Users}
          accentColor="#3B82F6"
          trend={{ value: '+2 this month', isPositive: true }}
        />
        <StatCard
          title="Active Projects"
          value={stats?.activeProjects || 5}
          subtitle="In flight & on schedule"
          icon={FolderKanban}
          accentColor="#8B5CF6"
        />
        <StatCard
          title="Tasks In Flight"
          value={stats?.totalTasksToday || 12}
          subtitle="Assigned across teams"
          icon={CheckCircle2}
          accentColor="#10B981"
        />
        <StatCard
          title="Overdue / Blocked"
          value={stats?.overdueTasksCount || 1}
          subtitle="Requires boss attention"
          icon={AlertTriangle}
          accentColor="#F43F5E"
          trend={{ value: '1 blocked item', isPositive: false }}
        />
      </div>

      {/* 5 Departments Workload Matrix */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-semibold text-gray-100 flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <span>Department Workload & Delivery Health</span>
            </h2>
            <p className="text-xs text-gray-400">
              Live capacity and active tasks across all 5 operational divisions.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {(stats?.departmentBreakdown || []).map((dept) => {
            const config = DEPARTMENT_CONFIG[dept.departmentCode] || {
              color: '#3B82F6',
              slug: 'web-development',
            };
            const Icon = departmentIcons[dept.departmentCode] || Globe;
            const completionRate =
              dept.totalTasks > 0 ? Math.round((dept.completedTasks / dept.totalTasks) * 100) : 0;

            return (
              <Card
                key={dept.departmentId}
                className="relative overflow-hidden hover:border-gray-700 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div
                      className="p-2 rounded-lg"
                      style={{ backgroundColor: `${config.color}15`, color: config.color }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-mono font-medium text-gray-400">
                      {dept.activeMembers} Devs/Staff
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-gray-100">{dept.departmentName}</h3>

                  <div className="mt-4 space-y-2 text-xs">
                    <div className="flex justify-between text-gray-400">
                      <span>Active Projects:</span>
                      <span className="font-semibold text-gray-200">{dept.activeProjects}</span>
                    </div>
                    <div className="flex justify-between text-gray-400">
                      <span>Total Tasks:</span>
                      <span className="font-semibold text-gray-200">{dept.totalTasks}</span>
                    </div>
                    <div className="flex justify-between text-gray-400">
                      <span>Overdue / Risk:</span>
                      <span
                        className={dept.overdueTasks > 0 ? 'font-bold text-rose-400' : 'text-emerald-400'}
                      >
                        {dept.overdueTasks}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-800/80">
                  <div className="flex justify-between text-[11px] text-gray-400 mb-1">
                    <span>Task Completion</span>
                    <span>{completionRate}%</span>
                  </div>
                  <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-1.5 rounded-full transition-all"
                      style={{ width: `${completionRate}%`, backgroundColor: config.color }}
                    />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Activity Log / Boss Audit Trail */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-400" />
            <span>Recent System Activity & Audit Trail</span>
          </CardTitle>
          <span className="text-xs text-gray-400">Live operational stream</span>
        </CardHeader>

        <div className="divide-y divide-gray-800/60">
          {(stats?.recentActivity || []).length > 0 ? (
            stats?.recentActivity.map((activity) => (
              <div key={activity.id} className="py-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center font-bold text-gray-300">
                    {activity.userName[0]}
                  </div>
                  <div>
                    <span className="font-semibold text-gray-200">{activity.userName}</span>
                    <span className="text-gray-400 ml-2">
                      performed <span className="font-mono text-blue-400">{activity.action}</span> on{' '}
                      <span className="text-gray-300">{activity.entity}</span>
                    </span>
                  </div>
                </div>
                <span className="text-gray-400 font-mono">
                  {new Date(activity.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))
          ) : (
            <div className="py-6 text-center text-xs text-gray-400">
              System initialized and ready. All employee activities will log here in real time.
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
