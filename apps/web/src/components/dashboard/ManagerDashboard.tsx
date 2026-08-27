'use client';

import React from 'react';
import {
  Users,
  FolderKanban,
  CheckCircle2,
  Clock,
  AlertCircle,
  Calendar,
  Layers,
} from 'lucide-react';
import { StatCard } from '../ui/StatCard';
import { Card, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { IManagerDepartmentStats } from '@arohon/shared';
import { DEPARTMENT_CONFIG } from '../../lib/constants';

interface ManagerDashboardProps {
  stats?: IManagerDepartmentStats;
  isLoading?: boolean;
}

export function ManagerDashboard({ stats, isLoading }: ManagerDashboardProps) {
  const config = stats?.departmentCode ? DEPARTMENT_CONFIG[stats.departmentCode] : null;

  return (
    <div className="space-y-6">
      {/* Department Lead Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-100 tracking-tight">
              {stats?.departmentName || 'Department'} Operations Hub
            </h1>
            {config && (
              <span
                className={`px-2.5 py-0.5 rounded text-xs font-semibold border ${config.badgeBg} ${config.badgeText}`}
              >
                Lead Command
              </span>
            )}
          </div>
          <p className="text-sm text-gray-400 mt-1">
            Scoped to your department tasks, deliverables, team workload, and upcoming deadlines.
          </p>
        </div>

        <a
          href="/manager/tasks"
          className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium shadow-lg shadow-blue-500/20 transition-all inline-flex items-center gap-2"
        >
          <span>Manage Department Work</span>
        </a>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Team Members"
          value={stats?.totalTeamMembers || 0}
          subtitle="Assigned to department"
          icon={Users}
          accentColor={config?.color || '#3B82F6'}
        />
        <StatCard
          title="Active Projects"
          value={stats?.activeProjectsCount || 0}
          subtitle="Department deliverables"
          icon={FolderKanban}
          accentColor="#8B5CF6"
        />
        <StatCard
          title="In Progress / Review"
          value={
            (stats?.workItemsByStatus?.['IN_PROGRESS'] || 0) +
            (stats?.workItemsByStatus?.['IN_REVIEW'] || 0) +
            (stats?.workItemsByStatus?.['SCHEDULED'] || 0)
          }
          subtitle="Currently active deliverables"
          icon={Clock}
          accentColor="#F59E0B"
        />
        <StatCard
          title="Completed / Done"
          value={
            (stats?.workItemsByStatus?.['COMPLETED'] || 0) +
            (stats?.workItemsByStatus?.['CLOSED'] || 0) +
            (stats?.workItemsByStatus?.['POSTED'] || 0) +
            (stats?.workItemsByStatus?.['APPROVED'] || 0)
          }
          subtitle="Shipped deliverables"
          icon={CheckCircle2}
          accentColor="#10B981"
        />
      </div>

      {/* Deadlines & Overdue Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Deadlines */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-400" />
              <span>Upcoming Milestones & Deadlines</span>
            </CardTitle>
          </CardHeader>
          <div className="divide-y divide-gray-800/60">
            {(stats?.upcomingDeadlines || []).length > 0 ? (
              stats?.upcomingDeadlines.map((task) => (
                <div key={task.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-gray-200">{task.title}</p>
                    <p className="text-gray-400 text-[11px] mt-0.5">{task.project?.title || task.type}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge status={task.status} />
                    <span className="text-gray-400 font-mono">
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '-'}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-xs text-gray-400">No urgent deadlines approaching.</p>
            )}
          </div>
        </Card>

        {/* Task Status Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400" />
              <span>Work Item Status Distribution</span>
            </CardTitle>
          </CardHeader>
          <div className="space-y-3 pt-2">
            {Object.entries(stats?.workItemsByStatus || {}).map(([status, count]) => (
              <div key={status} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Badge status={status} />
                  <span className="text-gray-300 capitalize">{status.replace('_', ' ').toLowerCase()}</span>
                </div>
                <span className="font-mono font-bold text-gray-200">{count}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
