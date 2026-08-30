'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../../../lib/api-client';
import { useAuth } from '../../../../providers/AuthProvider';
import { IUser, EmployeeRole, ROLE_LABELS, Role } from '@arohon/shared';
import { Card } from '../../../../components/ui/Card';
import { Button } from '../../../../components/ui/Button';
import { Users, Mail, Phone, CheckCircle2, Clock, Search, Plus, Filter } from 'lucide-react';
import Link from 'next/link';

const CLOSED_STATUSES = ['COMPLETED', 'CLOSED', 'POSTED', 'APPROVED'];

export default function ManagerTeamPage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRoleGroup, setSelectedRoleGroup] = useState<string>('ALL');

  const { data: users = [], isLoading: isUsersLoading } = useQuery<IUser[]>({
    queryKey: ['users', 'all-members'],
    queryFn: () => apiClient<IUser[]>('/users'),
    refetchInterval: 30000,
    refetchOnWindowFocus: true,
  });

  const { data: workItems = [], isLoading: isItemsLoading } = useQuery<any[]>({
    queryKey: ['work-items', 'manager-all'],
    queryFn: () => apiClient<any[]>('/work-items'),
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
  });

  const isLoading = isUsersLoading || isItemsLoading;

  // Filter out Super Admin from member workload list
  const activeMembers = users.filter((u) => u.role !== Role.SUPER_ADMIN);

  // Compute workload stats per team member
  const memberWorkload = activeMembers.map((member) => {
    const memberItems = workItems.filter((t) => t.assigneeId === member.id);
    const todo = memberItems.filter((t) => ['TODO', 'NOT_CALLED', 'DRAFT', 'REQUESTED'].includes(t.status)).length;
    const inProgress = memberItems.filter((t) => ['IN_PROGRESS', 'IN_REVIEW', 'CALLED', 'FOLLOW_UP_NEEDED', 'SCHEDULED'].includes(t.status)).length;
    const completed = memberItems.filter((t) => CLOSED_STATUSES.includes(t.status)).length;
    const total = memberItems.length;
    const open = todo + inProgress;

    return {
      member,
      todo,
      inProgress,
      completed,
      total,
      open,
    };
  });

  // Filter by search & role group
  const filteredWorkload = memberWorkload.filter(({ member }) => {
    const matchesSearch =
      `${member.firstName} ${member.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (member.phone && member.phone.includes(searchTerm)) ||
      (member.jobTitle && member.jobTitle.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (member.jobRole && member.jobRole.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!matchesSearch) return false;

    if (selectedRoleGroup === 'ALL') return true;
    if (selectedRoleGroup === 'DEVELOPERS') {
      return [EmployeeRole.WEB_DEVELOPER, EmployeeRole.SOFTWARE_DEVELOPER, EmployeeRole.FULL_STACK].includes(member.jobRole as any);
    }
    if (selectedRoleGroup === 'TELECALLING') {
      return member.jobRole === EmployeeRole.TELECALLER;
    }
    if (selectedRoleGroup === 'SOCIAL_MEDIA') {
      return member.jobRole === EmployeeRole.SOCIAL_MEDIA_HANDLER;
    }
    if (selectedRoleGroup === 'DESIGN') {
      return member.jobRole === EmployeeRole.GRAPHICS_DESIGNER;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-100 tracking-tight">Team Workload & Capacity</h1>
          <p className="text-xs text-gray-400 mt-1">
            Monitor team capacity across all roles (Developers, Telecallers, Social Media, Designers) and allocate work items.
          </p>
        </div>

        <Link href="/manager/tasks">
          <Button size="sm" className="flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            <span>Assign Work Item</span>
          </Button>
        </Link>
      </div>

      {/* Filter & Search Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSelectedRoleGroup('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              selectedRoleGroup === 'ALL'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                : 'bg-gray-900/80 text-gray-400 hover:text-gray-200 border border-gray-800'
            }`}
          >
            All Roles ({memberWorkload.length})
          </button>
          <button
            onClick={() => setSelectedRoleGroup('DEVELOPERS')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              selectedRoleGroup === 'DEVELOPERS'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                : 'bg-gray-900/80 text-gray-400 hover:text-gray-200 border border-gray-800'
            }`}
          >
            💻 Developers
          </button>
          <button
            onClick={() => setSelectedRoleGroup('TELECALLING')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              selectedRoleGroup === 'TELECALLING'
                ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-500/20'
                : 'bg-gray-900/80 text-gray-400 hover:text-gray-200 border border-gray-800'
            }`}
          >
            📞 Telecallers
          </button>
          <button
            onClick={() => setSelectedRoleGroup('SOCIAL_MEDIA')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              selectedRoleGroup === 'SOCIAL_MEDIA'
                ? 'bg-pink-600 text-white shadow-lg shadow-pink-500/20'
                : 'bg-gray-900/80 text-gray-400 hover:text-gray-200 border border-gray-800'
            }`}
          >
            📱 Social Media
          </button>
          <button
            onClick={() => setSelectedRoleGroup('DESIGN')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              selectedRoleGroup === 'DESIGN'
                ? 'bg-amber-600 text-white shadow-lg shadow-amber-500/20'
                : 'bg-gray-900/80 text-gray-400 hover:text-gray-200 border border-gray-800'
            }`}
          >
            🎨 Designers
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, role, email, phone..."
            className="w-full bg-gray-900 border border-gray-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Workload Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-900/60 text-gray-400 uppercase tracking-wider font-semibold border-b border-gray-800">
              <tr>
                <th className="px-4 py-3.5">Team Member</th>
                <th className="px-4 py-3.5">Designated Role</th>
                <th className="px-4 py-3.5">Department</th>
                <th className="px-4 py-3.5">Contact Info</th>
                <th className="px-4 py-3.5 text-center">To Do / Pending</th>
                <th className="px-4 py-3.5 text-center">In Progress</th>
                <th className="px-4 py-3.5 text-center">Completed</th>
                <th className="px-4 py-3.5 text-right">Open Workload</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-gray-300">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-400">Loading team members...</td>
                </tr>
              ) : filteredWorkload.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-400">No team members match this filter.</td>
                </tr>
              ) : (
                filteredWorkload.map(({ member, todo, inProgress, completed, open, total }) => (
                  <tr key={member.id} className="hover:bg-gray-900/40 transition-colors">
                    <td className="px-4 py-3 font-semibold text-gray-100 flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-xs font-bold text-blue-400">
                        {member.firstName[0]}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-100">{member.firstName} {member.lastName}</div>
                        <div className="text-[10px] text-gray-400 font-normal">{member.jobTitle || 'Team Member'}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-300">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/15 text-blue-400 border border-blue-500/25">
                        {member.jobRole ? ROLE_LABELS[member.jobRole as EmployeeRole] : member.jobTitle || member.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-300 font-medium">
                      {member.department?.name || <span className="text-gray-500 italic">Global</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-gray-300 font-mono text-[11px] flex items-center gap-1">
                        <Mail className="w-3 h-3 text-gray-500" />
                        <span>{member.email}</span>
                      </div>
                      {member.phone && (
                        <div className="text-[10px] text-cyan-400 font-mono flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3 text-cyan-500" />
                          <span>{member.phone}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center font-semibold text-gray-300">{todo}</td>
                    <td className="px-4 py-3 text-center font-semibold text-blue-400">{inProgress}</td>
                    <td className="px-4 py-3 text-center font-semibold text-emerald-400">{completed}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${
                        open > 4
                          ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                          : open > 0
                          ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                          : 'bg-gray-800 text-gray-400'
                      }`}>
                        {open} Open / {total} Total
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
