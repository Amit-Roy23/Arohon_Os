'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../../lib/api-client';
import { useAuth } from '../../../providers/AuthProvider';
import { IManagerDepartmentStats, IUser } from '@arohon/shared';
import { Card, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { FolderKanban, CheckSquare, Users, AlertTriangle, ArrowRight, Code } from 'lucide-react';
import Link from 'next/link';
import { formatDate } from '../../../lib/utils';

export default function ManagerOverviewPage() {
  const { user } = useAuth();

  const { data: stats, isLoading: isStatsLoading } = useQuery<IManagerDepartmentStats>({
    queryKey: ['dashboard', 'manager'],
    queryFn: () => apiClient<IManagerDepartmentStats>('/dashboard/manager/overview'),
  });

  const { data: users = [] } = useQuery<IUser[]>({
    queryKey: ['users', 'all-members'],
    queryFn: () => apiClient<IUser[]>('/users'),
  });

  const { data: workItems = [] } = useQuery<any[]>({
    queryKey: ['work-items', 'manager-all'],
    queryFn: () => apiClient<any[]>('/work-items'),
  });

  if (isStatsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  const totalWorkItems = workItems.length;
  const openItems = workItems.filter(
    (w) => !['COMPLETED', 'CLOSED', 'POSTED', 'APPROVED'].includes(w.status),
  ).length;
  const completedItems = totalWorkItems - openItems;

  // Compute team workload for all active members
  const workload = users.map((member) => {
    const memberTasks = workItems.filter((t) => t.assigneeId === member.id);
    const openCount = memberTasks.filter(
      (t) => !['COMPLETED', 'CLOSED', 'POSTED', 'APPROVED'].includes(t.status),
    ).length;
    return {
      member,
      openCount,
      totalCount: memberTasks.length,
    };
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-100 tracking-tight">
              Operations & Team Command
            </h1>
            <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
              Manager
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Manage teams across all roles, coordinate client deliverables, allocate workloads, and monitor operational progress.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/manager/projects">
            <Button variant="outline" size="sm" className="flex items-center gap-1.5">
              <FolderKanban className="w-3.5 h-3.5" />
              <span>Projects</span>
            </Button>
          </Link>
          <Link href="/manager/tasks">
            <Button size="sm" className="flex items-center gap-1.5">
              <CheckSquare className="w-3.5 h-3.5" />
              <span>Assign Work Items</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-blue-600/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
            <FolderKanban className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-medium">Active Projects</p>
            <p className="text-2xl font-bold text-gray-100 mt-0.5">{stats?.activeProjectsCount || 0}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-purple-600/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-medium">Active Team Members</p>
            <p className="text-2xl font-bold text-gray-100 mt-0.5">{users.length}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-emerald-600/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <CheckSquare className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-medium">Department Work Items</p>
            <p className="text-2xl font-bold text-gray-100 mt-0.5">{totalWorkItems}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-rose-600/10 border border-rose-500/20 text-rose-400 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-medium">Overdue Items</p>
            <p className="text-2xl font-bold text-rose-400 mt-0.5">{stats?.overdueWorkItems?.length || 0}</p>
          </div>
        </Card>
      </div>

      {/* 2-Column: Team Workload Snapshot & Overdue Items */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Team Workload Snapshot */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-400" />
              <span>Team Workload Snapshot</span>
            </CardTitle>
            <Link
              href="/manager/team"
              className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium"
            >
              <span>View Full Workload</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </CardHeader>
          <div className="divide-y divide-gray-800/60 text-xs">
            {workload.map(({ member, openCount, totalCount }) => (
              <div key={member.id} className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center font-bold text-gray-300">
                    {member.firstName[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-200">{member.firstName} {member.lastName}</p>
                    <p className="text-[11px] text-gray-400">{member.jobTitle || 'Team Member'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-600/10 text-blue-400 border border-blue-500/20">
                    {openCount} Open / {totalCount} Total
                  </span>
                </div>
              </div>
            ))}
            {workload.length === 0 && (
              <p className="p-4 text-center text-gray-400">No members in this department yet.</p>
            )}
          </div>
        </Card>

        {/* Overdue Work Items */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span>Overdue Items Attention</span>
            </CardTitle>
            <Link
              href="/manager/tasks"
              className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium"
            >
              <span>Manage Work Items</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </CardHeader>
          <div className="divide-y divide-gray-800/60 text-xs">
            {stats?.overdueWorkItems && stats.overdueWorkItems.length > 0 ? (
              stats.overdueWorkItems.map((item: any) => (
                <div key={item.id} className="p-3.5 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-100">{item.title}</p>
                    <p className="text-[11px] text-rose-400 mt-0.5 font-medium">
                      Due: {item.dueDate ? formatDate(item.dueDate) : '—'}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-gray-800 text-gray-300">
                    {item.status}
                  </span>
                </div>
              ))
            ) : (
              <p className="p-4 text-center text-gray-400">No overdue items in your department!</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
