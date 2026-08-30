'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../../lib/api-client';
import { useAuth } from '../../../providers/AuthProvider';
import { IManagerDepartmentStats, IUser } from '@arohon/shared';
import { Card, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import {
  FolderKanban,
  CheckSquare,
  Users,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  Zap,
  CheckCircle2,
  TrendingUp,
  Clock,
  Briefcase,
  Layers,
} from 'lucide-react';
import Link from 'next/link';
import { formatDate } from '../../../lib/utils';

export default function ManagerOverviewPage() {
  const { user } = useAuth();

  const { data: stats, isLoading: isStatsLoading } = useQuery<IManagerDepartmentStats>({
    queryKey: ['dashboard', 'manager'],
    queryFn: () => apiClient<IManagerDepartmentStats>('/dashboard/manager/overview'),
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
  });

  const { data: users = [] } = useQuery<IUser[]>({
    queryKey: ['users', 'all-members'],
    queryFn: () => apiClient<IUser[]>('/users'),
    refetchInterval: 30000,
    refetchOnWindowFocus: true,
  });

  const { data: workItems = [] } = useQuery<any[]>({
    queryKey: ['work-items', 'manager-all'],
    queryFn: () => apiClient<any[]>('/work-items'),
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
  });

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  if (isStatsLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
        <p className="text-xs text-gray-400 font-medium tracking-wide">Loading Department Telemetry...</p>
      </div>
    );
  }

  const totalWorkItems = workItems.length;
  const openItems = workItems.filter(
    (w) => !['COMPLETED', 'CLOSED', 'POSTED', 'APPROVED'].includes(w.status),
  ).length;
  const completedItems = totalWorkItems - openItems;
  const completionRate = totalWorkItems > 0 ? Math.round((completedItems / totalWorkItems) * 100) : 0;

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
    <div className="space-y-6 animate-fade-in">
      {/* Manager Hero Command Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-950/40 via-indigo-950/30 to-blue-950/30 border border-purple-500/20 p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
              <span>Operations Hub • Department Manager</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-100 tracking-tight">
              {getGreeting()}, {user?.firstName || 'Manager'}! 👨‍💼
            </h1>
            <p className="text-xs sm:text-sm text-gray-400 max-w-2xl leading-relaxed">
              Coordinate client deliverables, monitor employee workloads across roles, and track live deliverable submissions.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href="/manager/tasks">
              <Button size="sm" className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold shadow-lg shadow-purple-600/30 rounded-xl flex items-center gap-2">
                <CheckSquare className="w-4 h-4" />
                <span>Assign Work Items</span>
              </Button>
            </Link>
            <Link href="/manager/projects">
              <Button variant="outline" size="sm" className="border-gray-700 bg-gray-900/80 hover:bg-gray-800 text-gray-200 rounded-xl flex items-center gap-2">
                <FolderKanban className="w-4 h-4 text-purple-400" />
                <span>Projects Roadmap</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Projects */}
        <div className="glass-card card-glow-purple rounded-2xl p-5 border border-purple-500/20 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Active Projects</span>
            <div className="w-10 h-10 rounded-xl bg-purple-600/15 border border-purple-500/30 text-purple-400 flex items-center justify-center shadow-inner">
              <FolderKanban className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <div>
              <p className="text-3xl font-extrabold text-gray-100 tracking-tight">{stats?.activeProjectsCount || 0}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">Ongoing Client Initiatives</p>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-400 border border-purple-500/25">
              Live
            </span>
          </div>
        </div>

        {/* Active Team Members */}
        <div className="glass-card card-glow-blue rounded-2xl p-5 border border-blue-500/20 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Team Capacity</span>
            <div className="w-10 h-10 rounded-xl bg-blue-600/15 border border-blue-500/30 text-blue-400 flex items-center justify-center shadow-inner">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <div>
              <p className="text-3xl font-extrabold text-gray-100 tracking-tight">{users.length}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">Assigned Specialists</p>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/15 text-blue-400 border border-blue-500/25">
              Ready
            </span>
          </div>
        </div>

        {/* Deliverables Completion */}
        <div className="glass-card card-glow-emerald rounded-2xl p-5 border border-emerald-500/20 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Deliverables Done</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-600/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shadow-inner">
              <CheckSquare className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <div>
              <p className="text-3xl font-extrabold text-emerald-400 tracking-tight">{completionRate}%</p>
              <p className="text-[11px] text-gray-400 mt-0.5">{completedItems} of {totalWorkItems} completed</p>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
              {openItems} Open
            </span>
          </div>
        </div>

        {/* Overdue Attention */}
        <div className="glass-card card-glow-rose rounded-2xl p-5 border border-rose-500/20 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Overdue Items</span>
            <div className="w-10 h-10 rounded-xl bg-rose-600/15 border border-rose-500/30 text-rose-400 flex items-center justify-center shadow-inner">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <div>
              <p className="text-3xl font-extrabold text-rose-400 tracking-tight">{stats?.overdueWorkItems?.length || 0}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">Requiring Follow-up</p>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/25">
              {stats?.overdueWorkItems?.length ? 'Alert' : 'Clear'}
            </span>
          </div>
        </div>
      </div>

      {/* 2-Column: Team Workload Grid & Overdue Watchlist */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Team Workload Snapshot */}
        <Card className="rounded-2xl overflow-hidden flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between border-b border-gray-800/80 p-5">
            <CardTitle className="flex items-center gap-2 text-sm font-bold">
              <Users className="w-4 h-4 text-purple-400" />
              <span>Specialist Workload Matrix</span>
            </CardTitle>
            <Link
              href="/manager/team"
              className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1 font-bold"
            >
              <span>Full Workload</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </CardHeader>
          <div className="divide-y divide-gray-800/60 text-xs flex-1 max-h-[380px] overflow-y-auto">
            {workload.map(({ member, openCount, totalCount }) => {
              const statusTag =
                openCount >= 6 ? { text: 'Heavy Load', color: 'bg-rose-500/15 text-rose-400 border-rose-500/25' }
                : openCount >= 3 ? { text: 'Balanced', color: 'bg-blue-500/15 text-blue-400 border-blue-500/25' }
                : { text: 'Optimal', color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25' };

              return (
                <div key={member.id} className="p-4 flex items-center justify-between hover:bg-gray-900/40 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center font-bold text-white text-xs shadow-sm">
                      {member.firstName[0]}
                    </div>
                    <div>
                      <p className="font-bold text-gray-200 text-xs">{member.firstName} {member.lastName}</p>
                      <p className="text-[10px] text-gray-400 font-medium">{member.jobTitle || 'Specialist'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusTag.color}`}>
                      {statusTag.text}
                    </span>
                    <span className="font-mono text-xs font-bold text-gray-300 bg-gray-900 px-2.5 py-1 rounded-lg border border-gray-800">
                      {openCount} Open
                    </span>
                  </div>
                </div>
              );
            })}
            {workload.length === 0 && (
              <p className="p-8 text-center text-gray-400">No active specialists found.</p>
            )}
          </div>
        </Card>

        {/* Overdue Work Items Attention */}
        <Card className="rounded-2xl overflow-hidden flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between border-b border-gray-800/80 p-5">
            <CardTitle className="flex items-center gap-2 text-sm font-bold">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span>Overdue Deliverables Attention</span>
            </CardTitle>
            <Link
              href="/manager/tasks"
              className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1 font-bold"
            >
              <span>Manage Work Items</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </CardHeader>
          <div className="divide-y divide-gray-800/60 text-xs flex-1 max-h-[380px] overflow-y-auto">
            {stats?.overdueWorkItems && stats.overdueWorkItems.length > 0 ? (
              stats.overdueWorkItems.map((item: any) => (
                <div key={item.id} className="p-4 flex items-center justify-between hover:bg-gray-900/40 transition-colors">
                  <div className="space-y-0.5">
                    <p className="font-bold text-gray-100 text-xs">{item.title}</p>
                    <p className="text-[11px] text-rose-400 font-medium flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>Due: {item.dueDate ? formatDate(item.dueDate) : '—'}</span>
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/25">
                    {item.status}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-400">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2 opacity-60" />
                <p className="font-bold text-gray-200">All Tasks On Track</p>
                <p className="text-xs text-gray-500 mt-0.5">No overdue deliverables in your team queue.</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
