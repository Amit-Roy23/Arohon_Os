'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../../lib/api-client';
import { IBossDashboardStats, DepartmentCode } from '@arohon/shared';
import { Card, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Users, CheckSquare, AlertTriangle, ArrowRight, UserPlus, UserCheck, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { formatDate } from '../../../lib/utils';
import { DepartmentTeamModal } from '../../../components/dashboard/DepartmentTeamModal';

export default function AdminOverviewPage() {
  const [selectedDeptCode, setSelectedDeptCode] = useState<DepartmentCode | null>(null);
  const [selectedDeptName, setSelectedDeptName] = useState<string>('');

  const { data: stats, isLoading } = useQuery<IBossDashboardStats>({
    queryKey: ['dashboard', 'boss'],
    queryFn: () => apiClient<IBossDashboardStats>('/dashboard/boss/overview'),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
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
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-100 tracking-tight">Super Admin Command Center</h1>
        <p className="text-xs text-gray-400 mt-1">
          Company-wide operational metrics across all 6 departments, real active workforce, and deliverables.
        </p>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-blue-600/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-medium">Active Employees</p>
            <p className="text-2xl font-bold text-gray-100 mt-0.5">{stats?.totalEmployees || 0}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-cyan-600/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-medium">Expected Roster</p>
            <p className="text-2xl font-bold text-cyan-400 mt-0.5">{stats?.totalRosterCount || 0}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-emerald-600/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <CheckSquare className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-medium">Total Work Items</p>
            <p className="text-2xl font-bold text-gray-100 mt-0.5">{stats?.totalWorkItems || 0}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-rose-600/10 border border-rose-500/20 text-rose-400 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-medium">Overdue Items</p>
            <p className="text-2xl font-bold text-rose-400 mt-0.5">{stats?.overdueWorkItemsCount || 0}</p>
          </div>
        </Card>
      </div>

      {/* Pending Approvals Notice if any */}
      {(stats?.pendingApprovalsCount || 0) > 0 && (
        <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/30 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-amber-300">
            <UserCheck className="w-4 h-4 text-amber-400" />
            <span>
              <strong className="text-gray-100">{stats?.pendingApprovalsCount}</strong> pending employee signup(s) are currently under review by Department Managers.
            </span>
          </div>
        </div>
      )}

      {/* 6-Department Breakdown Grid */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-gray-200">Department Overview</h2>
            <p className="text-xs text-gray-400 mt-0.5">Click any department card to view its real employee roster</p>
          </div>
          <Link
            href="/admin/team"
            className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium"
          >
            <span>Manage Departments</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {stats?.departmentBreakdown?.map((dept) => (
            <div
              key={dept.departmentId}
              onClick={() => handleOpenDeptModal(dept.departmentCode, dept.departmentName)}
              className="p-3.5 rounded-xl bg-gray-950 border border-gray-800 hover:border-gray-600 hover:shadow-lg hover:shadow-blue-500/5 transition-all space-y-2 cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <p className="font-semibold text-gray-200 group-hover:text-blue-400 transition-colors text-xs">
                  {dept.departmentName}
                </p>
                <div className="flex items-center gap-1 text-[10px] text-gray-400 font-mono">
                  <span className="text-blue-400 font-bold">{dept.departmentCode}</span>
                  <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[11px] pt-1">
                <div>
                  <span className="text-gray-500 block">Members</span>
                  <span className="font-bold text-gray-200">{dept.activeMembers}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Work Items</span>
                  <span className="font-bold text-gray-200">{dept.totalWorkItems}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Completed</span>
                  <span className="font-bold text-emerald-400">{dept.completedWorkItems}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Overdue Items List */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <span>Overdue Items Attention List</span>
          </CardTitle>
          <Link
            href="/admin/tasks"
            className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium"
          >
            <span>View All Work Items</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-900/50 text-gray-400 uppercase tracking-wider font-semibold border-y border-gray-800/80">
              <tr>
                <th className="px-4 py-3">Work Item</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Assignee</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-gray-300">
              {stats?.overdueWorkItems && stats.overdueWorkItems.length > 0 ? (
                stats.overdueWorkItems.map((item: any) => (
                  <tr key={item.id} className="hover:bg-gray-900/40 transition-colors">
                    <td className="px-4 py-3 font-semibold text-gray-100">{item.title}</td>
                    <td className="px-4 py-3 text-gray-400 font-medium">{item.type}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/15 text-blue-400 border border-blue-500/25">
                        {item.department?.name || item.departmentId}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {item.assignee ? `${item.assignee.firstName} ${item.assignee.lastName}` : (
                        <span className="text-gray-500 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-rose-400 font-medium">
                      {item.dueDate ? formatDate(item.dueDate) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-gray-800 text-gray-300">
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                    No overdue deliverables across any department!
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
