'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../../lib/api-client';
import { useAuth } from '../../../providers/AuthProvider';
import { IBossDashboardStats, DepartmentCode } from '@arohon/shared';
import { Card, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import {
  Users,
  CheckSquare,
  AlertTriangle,
  ArrowRight,
  UserPlus,
  UserCheck,
  ChevronRight,
  ShieldCheck,
  Layers,
} from 'lucide-react';
import Link from 'next/link';
import { formatDate } from '../../../lib/utils';
import { DepartmentTeamModal } from '../../../components/dashboard/DepartmentTeamModal';

export default function AdminOverviewPage() {
  const { user } = useAuth();
  const [selectedDeptCode, setSelectedDeptCode] = useState<DepartmentCode | null>(null);
  const [selectedDeptName, setSelectedDeptName] = useState<string>('');

  const { data: stats, isLoading } = useQuery<IBossDashboardStats>({
    queryKey: ['dashboard', 'boss'],
    queryFn: () => apiClient<IBossDashboardStats>('/dashboard/boss/overview'),
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
  });

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
        <p className="text-xs text-gray-400 font-medium tracking-wide">Assembling Command Center Telemetry...</p>
      </div>
    );
  }

  const handleOpenDeptModal = (code: DepartmentCode, name: string) => {
    setSelectedDeptCode(code);
    setSelectedDeptName(name);
  };

  const handleCloseDeptModal = () => {
    setSelectedDeptCode(null);
    setSelectedDeptName('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Clean Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-100 tracking-tight">Super Admin Command Center</h1>
            <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
              Admin
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Company-wide operational metrics across all 6 departments, real active workforce, and deliverables.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link href="/admin/tasks">
            <Button size="sm" className="bg-blue-600 hover:bg-blue-500 text-white font-bold shadow-lg shadow-blue-600/30 rounded-xl flex items-center gap-2">
              <CheckSquare className="w-4 h-4" />
              <span>Assign Work Item</span>
            </Button>
          </Link>
          <Link href="/admin/roster">
            <Button variant="outline" size="sm" className="border-gray-700 bg-gray-900/80 hover:bg-gray-800 text-gray-200 rounded-xl flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-cyan-400" />
              <span>Approvals & Roster</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Top Luminous Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Workforce */}
        <div className="glass-card card-glow-blue rounded-2xl p-5 border border-blue-500/20 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Active Workforce</span>
            <div className="w-10 h-10 rounded-xl bg-blue-600/15 border border-blue-500/30 text-blue-400 flex items-center justify-center shadow-inner">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <div>
              <p className="text-3xl font-extrabold text-gray-100 tracking-tight">{stats?.totalEmployees || 0}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">Verified Employees</p>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/15 text-blue-400 border border-blue-500/25">
              Live
            </span>
          </div>
        </div>

        {/* Expected Roster */}
        <div className="glass-card card-glow-cyan rounded-2xl p-5 border border-cyan-500/20 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Expected Roster</span>
            <div className="w-10 h-10 rounded-xl bg-cyan-600/15 border border-cyan-500/30 text-cyan-400 flex items-center justify-center shadow-inner">
              <UserPlus className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <div>
              <p className="text-3xl font-extrabold text-cyan-400 tracking-tight">{stats?.totalRosterCount || 0}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">Planned Capacity</p>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/15 text-cyan-400 border border-cyan-500/25">
              Target
            </span>
          </div>
        </div>

        {/* Total Deliverables */}
        <div className="glass-card card-glow-emerald rounded-2xl p-5 border border-emerald-500/20 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Work Items</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-600/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shadow-inner">
              <CheckSquare className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <div>
              <p className="text-3xl font-extrabold text-gray-100 tracking-tight">{stats?.totalWorkItems || 0}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">Across All Departments</p>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
              Active
            </span>
          </div>
        </div>

        {/* Overdue Items */}
        <div className="glass-card card-glow-rose rounded-2xl p-5 border border-rose-500/20 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Attention Required</span>
            <div className="w-10 h-10 rounded-xl bg-rose-600/15 border border-rose-500/30 text-rose-400 flex items-center justify-center shadow-inner">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <div>
              <p className="text-3xl font-extrabold text-rose-400 tracking-tight">{stats?.overdueWorkItemsCount || 0}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">Overdue Work Items</p>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/25">
              {stats?.overdueWorkItemsCount ? 'Urgent' : 'Clear'}
            </span>
          </div>
        </div>
      </div>

      {/* Pending Approvals Notice if any */}
      {(stats?.pendingApprovalsCount || 0) > 0 && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/40 via-amber-900/20 to-transparent border border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-lg">
          <div className="flex items-center gap-3 text-amber-300">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <strong className="text-white text-sm font-bold">{stats?.pendingApprovalsCount} Candidate Signups Pending</strong>
              <p className="text-gray-400 text-[11px] mt-0.5">
                New employees have registered and are awaiting manager review.
              </p>
            </div>
          </div>
          <Link href="/admin/roster">
            <Button size="sm" variant="outline" className="border-amber-500/40 text-amber-300 hover:bg-amber-500/20 rounded-xl text-xs">
              Review Roster &rarr;
            </Button>
          </Link>
        </div>
      )}

      {/* 6-Department Breakdown Grid */}
      <Card className="p-6 rounded-2xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-800/80 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-400" />
              <h2 className="text-base font-bold text-gray-100">6 Department Operations Matrix</h2>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Real-time member counts and deliverable completion rates across all divisions. Click any card to drill down into team rosters.
            </p>
          </div>
          <Link
            href="/admin/team"
            className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1.5 font-bold transition-colors"
          >
            <span>Manage All Teams</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {stats?.departmentBreakdown?.map((dept) => {
            const completionPercent =
              dept.totalWorkItems > 0
                ? Math.round((dept.completedWorkItems / dept.totalWorkItems) * 100)
                : 0;

            return (
              <div
                key={dept.departmentId}
                onClick={() => handleOpenDeptModal(dept.departmentCode, dept.departmentName)}
                className="group relative p-4 rounded-2xl bg-gray-950/80 border border-gray-800/90 hover:border-blue-500/40 hover:bg-gray-900/80 transition-all duration-200 cursor-pointer shadow-md hover:shadow-xl hover:shadow-blue-500/5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-blue-600/15 border border-blue-500/30 text-blue-400 font-bold text-xs flex items-center justify-center group-hover:scale-105 transition-transform">
                      {dept.departmentCode.slice(0, 2)}
                    </div>
                    <div>
                      <p className="font-bold text-gray-200 group-hover:text-blue-400 transition-colors text-xs">
                        {dept.departmentName}
                      </p>
                      <span className="text-[10px] text-gray-500 font-mono">{dept.departmentCode}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                </div>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-gray-400 font-medium">Completion Rate</span>
                    <span className="font-bold text-emerald-400 font-mono">{completionPercent}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-gray-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-emerald-400 rounded-full transition-all duration-500"
                      style={{ width: `${completionPercent}%` }}
                    />
                  </div>
                </div>

                {/* Metrics Breakdown */}
                <div className="grid grid-cols-3 gap-2 text-[11px] pt-1 border-t border-gray-800/60">
                  <div>
                    <span className="text-gray-500 block text-[10px]">Members</span>
                    <span className="font-bold text-gray-200">{dept.activeMembers}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px]">Tasks</span>
                    <span className="font-bold text-gray-200">{dept.totalWorkItems}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[10px]">Done</span>
                    <span className="font-bold text-emerald-400">{dept.completedWorkItems}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Overdue Deliverables Watchlist */}
      <Card className="rounded-2xl overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between border-b border-gray-800/80 p-5">
          <CardTitle className="flex items-center gap-2 text-sm font-bold">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <span>Overdue Deliverables Attention List</span>
          </CardTitle>
          <Link
            href="/admin/tasks"
            className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-bold"
          >
            <span>View All Work Items</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-950/60 text-gray-400 uppercase tracking-wider font-bold text-[10px] border-b border-gray-800/80">
              <tr>
                <th className="px-5 py-3.5">Work Item</th>
                <th className="px-5 py-3.5">Type</th>
                <th className="px-5 py-3.5">Department</th>
                <th className="px-5 py-3.5">Assignee</th>
                <th className="px-5 py-3.5">Due Date</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-gray-300">
              {stats?.overdueWorkItems && stats.overdueWorkItems.length > 0 ? (
                stats.overdueWorkItems.map((item: any) => (
                  <tr key={item.id} className="hover:bg-gray-900/50 transition-colors">
                    <td className="px-5 py-3.5 font-bold text-gray-100">{item.title}</td>
                    <td className="px-5 py-3.5 text-gray-400 font-medium">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-gray-800 text-gray-300">
                        {item.type}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/15 text-blue-400 border border-blue-500/25">
                        {item.department?.name || item.departmentId}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {item.assignee ? (
                        <span className="font-medium text-gray-200">{item.assignee.firstName} {item.assignee.lastName}</span>
                      ) : (
                        <span className="text-gray-500 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-rose-400 font-bold font-mono">
                      {item.dueDate ? formatDate(item.dueDate) : '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/25">
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-gray-400">
                    <ShieldCheck className="w-8 h-8 text-emerald-400 mx-auto mb-2 opacity-60" />
                    <p className="font-bold text-gray-200">Zero Overdue Items</p>
                    <p className="text-xs text-gray-500 mt-0.5">All company deliverables are running smoothly on schedule.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Department Team Modal */}
      <DepartmentTeamModal
        isOpen={!!selectedDeptCode}
        onClose={handleCloseDeptModal}
        departmentCode={selectedDeptCode}
        departmentName={selectedDeptName}
      />
    </div>
  );
}
