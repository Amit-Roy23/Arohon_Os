'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../lib/api-client';
import { DepartmentCode, Role, EmployeeRole, ROLE_LABELS, ROLE_DEPARTMENT_MAP } from '@arohon/shared';
import { DEPARTMENT_CONFIG } from '../../lib/constants';
import {
  X,
  Users,
  Mail,
  Phone,
  Search,
  Globe,
  Smartphone,
  Code2,
  TrendingUp,
  Share2,
  PhoneCall,
  Calendar,
  ExternalLink,
  Briefcase,
  UserCheck,
  Filter,
} from 'lucide-react';
import Link from 'next/link';
import { formatDate } from '../../lib/utils';

interface DepartmentTeamModalProps {
  isOpen: boolean;
  onClose: () => void;
  departmentCode: DepartmentCode | null;
  departmentId?: string;
  departmentName?: string;
}

export function DepartmentTeamModal({
  isOpen,
  onClose,
  departmentCode,
  departmentId,
  departmentName,
}: DepartmentTeamModalProps) {
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const { data: department, isLoading } = useQuery<any>({
    queryKey: ['department-modal', departmentCode],
    queryFn: () => apiClient<any>(`/departments/code/${departmentCode}`),
    enabled: isOpen && !!departmentCode,
  });

  if (!isOpen || !departmentCode) return null;

  const config = DEPARTMENT_CONFIG[departmentCode] || {
    name: departmentName || departmentCode,
    color: '#3B82F6',
    description: 'Agency operations division',
    slug: 'web-development',
  };

  const icons: Record<DepartmentCode, any> = {
    [DepartmentCode.WEB_DEV]: Globe,
    [DepartmentCode.APP_DEV]: Smartphone,
    [DepartmentCode.SOFTWARE_DEV]: Code2,
    [DepartmentCode.DIGITAL_MARKETING]: TrendingUp,
    [DepartmentCode.SOCIAL_MEDIA]: Share2,
    [DepartmentCode.SALES_TELECALLING]: PhoneCall,
  };

  const Icon = icons[departmentCode] || Globe;

  const allUsers: any[] = department?.users || [];
  const manager = allUsers.find((u) => u.role === Role.MANAGER);
  const teamMembers = allUsers.filter((u) => u.role !== Role.SUPER_ADMIN);

  // Expected roles for this department
  const expectedRoles: EmployeeRole[] = Object.entries(ROLE_DEPARTMENT_MAP)
    .filter(([_, deptCode]) => deptCode === departmentCode)
    .map(([role]) => role as EmployeeRole);

  // Filter team members based on selected role tab and search query
  const filteredMembers = teamMembers.filter((member) => {
    // Role filter
    if (selectedRoleFilter !== 'ALL') {
      if (selectedRoleFilter === 'MANAGER') {
        if (member.role !== Role.MANAGER) return false;
      } else {
        if (member.jobRole !== selectedRoleFilter) return false;
      }
    }

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const fullName = `${member.firstName} ${member.lastName}`.toLowerCase();
      const email = (member.email || '').toLowerCase();
      const phone = (member.phone || '').toLowerCase();
      const title = (member.jobTitle || '').toLowerCase();
      const roleLabel = member.jobRole ? (ROLE_LABELS[member.jobRole as EmployeeRole] || '').toLowerCase() : '';

      return (
        fullName.includes(q) ||
        email.includes(q) ||
        phone.includes(q) ||
        title.includes(q) ||
        roleLabel.includes(q)
      );
    }

    return true;
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Header with Department Brand Color Accent */}
        <div
          className="p-5 sm:p-6 border-b border-gray-800 relative"
          style={{
            background: `linear-gradient(135deg, ${config.color}18 0%, rgba(17, 24, 39, 0.98) 100%)`,
          }}
        >
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 text-gray-400 hover:text-gray-100 hover:bg-gray-800/80 rounded-xl transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-start gap-4 pr-10">
            <div
              className="p-3.5 rounded-xl border flex-shrink-0"
              style={{
                backgroundColor: `${config.color}25`,
                borderColor: `${config.color}50`,
                color: config.color,
              }}
            >
              <Icon className="w-6 h-6" />
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-bold text-gray-100 tracking-tight">
                  {department?.name || config.name}
                </h2>
                <span
                  className="px-2.5 py-0.5 rounded-md text-xs font-mono font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor: `${config.color}20`,
                    color: config.color,
                    border: `1px solid ${config.color}40`,
                  }}
                >
                  {departmentCode}
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                {department?.description || config.description}
              </p>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 mt-4 pt-3.5 border-t border-gray-800/80 text-xs">
            <div className="bg-gray-950/60 p-2.5 rounded-lg border border-gray-800/60">
              <span className="text-gray-500 block text-[11px]">Enrolled Members</span>
              <span className="font-bold text-gray-100 text-sm">{teamMembers.length}</span>
            </div>
            <div className="bg-gray-950/60 p-2.5 rounded-lg border border-gray-800/60">
              <span className="text-gray-500 block text-[11px]">Active Projects</span>
              <span className="font-bold text-gray-100 text-sm">{department?.projects?.length || 0}</span>
            </div>
            <div className="bg-gray-950/60 p-2.5 rounded-lg border border-gray-800/60">
              <span className="text-gray-500 block text-[11px]">Department Lead</span>
              <span className="font-semibold text-purple-400 text-xs truncate block">
                {manager ? `${manager.firstName} ${manager.lastName}` : 'Unassigned'}
              </span>
            </div>
          </div>
        </div>

        {/* Search & Role Filter Bar */}
        <div className="px-5 sm:px-6 pt-4 pb-2 border-b border-gray-800/80 bg-gray-950/40 space-y-3">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search employees by name, role, email, phone..."
              className="w-full bg-gray-900 border border-gray-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 text-xs"
              >
                Clear
              </button>
            )}
          </div>

          {/* Role Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            <span className="text-[11px] text-gray-500 flex items-center gap-1 mr-1 flex-shrink-0">
              <Filter className="w-3 h-3" />
              Role:
            </span>

            <button
              onClick={() => setSelectedRoleFilter('ALL')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors flex-shrink-0 ${
                selectedRoleFilter === 'ALL'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-gray-800/80 text-gray-300 hover:bg-gray-700'
              }`}
            >
              All Roles ({teamMembers.length})
            </button>

            {manager && (
              <button
                onClick={() => setSelectedRoleFilter('MANAGER')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors flex-shrink-0 ${
                  selectedRoleFilter === 'MANAGER'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-gray-800/80 text-gray-300 hover:bg-gray-700'
                }`}
              >
                Lead / Manager (1)
              </button>
            )}

            {expectedRoles.map((role) => {
              const count = teamMembers.filter((m) => m.jobRole === role).length;
              const roleLabel = ROLE_LABELS[role] || role;
              const isSelected = selectedRoleFilter === role;

              return (
                <button
                  key={role}
                  onClick={() => setSelectedRoleFilter(role)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors flex-shrink-0 ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-gray-800/80 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  {roleLabel} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Body: Employee List */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-3">
              <div className="w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
              <p className="text-xs text-gray-400">Loading department team members...</p>
            </div>
          ) : filteredMembers.length === 0 ? (
            /* Empty State */
            <div className="py-10 px-6 text-center rounded-xl bg-gray-950/50 border border-gray-800/80 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-gray-800/60 border border-gray-700/60 text-gray-400 flex items-center justify-center mx-auto">
                <Users className="w-6 h-6" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h3 className="text-sm font-semibold text-gray-200">
                  {selectedRoleFilter !== 'ALL'
                    ? `No employees matching "${ROLE_LABELS[selectedRoleFilter as EmployeeRole] || selectedRoleFilter}"`
                    : `No employees enrolled in ${config.name} yet`}
                </h3>
                <p className="text-xs text-gray-400">
                  {selectedRoleFilter !== 'ALL'
                    ? `When an employee chooses the role ${ROLE_LABELS[selectedRoleFilter as EmployeeRole] || selectedRoleFilter} during registration, they will be listed here.`
                    : `Newly registered employees who select roles matching this department will appear here automatically.`}
                </p>
              </div>
              {selectedRoleFilter !== 'ALL' ? (
                <button
                  onClick={() => setSelectedRoleFilter('ALL')}
                  className="text-xs text-blue-400 hover:underline inline-block pt-1 font-medium"
                >
                  Show all roles in this department
                </button>
              ) : (
                <div className="pt-2">
                  <Link
                    href="/admin/roster"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/10 border border-blue-500/20 text-blue-400 hover:bg-blue-600/20 text-xs font-medium transition-colors"
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>Configure Expected Roster</span>
                  </Link>
                </div>
              )}
            </div>
          ) : (
            /* Real Active Employees List */
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span className="font-semibold text-gray-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-blue-400" />
                  <span>
                    Matching Employees ({filteredMembers.length})
                  </span>
                </span>
                <Link
                  href="/admin/team"
                  className="text-[11px] text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium"
                >
                  <span>Manage in Team Center</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>

              <div className="divide-y divide-gray-800/60 rounded-xl border border-gray-800 bg-gray-950/60 overflow-hidden">
                {filteredMembers.map((member) => {
                  const isManager = member.role === Role.MANAGER;
                  const isPending = member.accountStatus === 'PENDING_APPROVAL';
                  const roleLabel = member.jobRole
                    ? ROLE_LABELS[member.jobRole as EmployeeRole] || member.jobRole
                    : member.jobTitle || 'Specialist';

                  return (
                    <div
                      key={member.id}
                      className="p-3.5 sm:p-4 hover:bg-gray-900/60 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      {/* Left Employee Info */}
                      <div className="flex items-start sm:items-center gap-3">
                        <div className="relative">
                          <div
                            className={`w-10 h-10 rounded-xl font-bold flex items-center justify-center text-sm border ${
                              isManager
                                ? 'bg-purple-950/60 border-purple-500/40 text-purple-300'
                                : 'bg-gray-800 border-gray-700 text-gray-200'
                            }`}
                          >
                            {member.firstName[0]}
                            {member.lastName[0]}
                          </div>
                          <span
                            className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-gray-950 bg-emerald-500"
                            title="Active Member"
                          />
                        </div>

                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-gray-100 text-sm">
                              {member.firstName} {member.lastName}
                            </span>
                            {isManager ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/15 border border-purple-500/30 text-purple-300">
                                Team Lead / Manager
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-blue-500/10 border border-blue-500/20 text-blue-400">
                                Employee
                              </span>
                            )}
                            {isPending && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-amber-500/10 border border-amber-500/20 text-amber-400">
                                Pending Approval
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 text-gray-400 text-xs mt-0.5 flex-wrap">
                            <span className="px-2 py-0.5 rounded bg-gray-800/90 border border-gray-700/60 text-gray-300 font-medium text-[11px]">
                              {roleLabel}
                            </span>
                            {member.createdAt && (
                              <span className="text-gray-500 text-[11px] flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                Joined {formatDate(member.createdAt)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right Contact Details */}
                      <div className="flex flex-wrap sm:flex-col sm:items-end gap-2 sm:gap-1 pl-13 sm:pl-0 pt-1 sm:pt-0">
                        {member.phone ? (
                          <a
                            href={`tel:${member.phone}`}
                            className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 font-mono font-medium hover:underline bg-cyan-950/30 px-2 py-1 rounded border border-cyan-500/20"
                            title="Call or WhatsApp"
                          >
                            <Phone className="w-3 h-3 text-cyan-400" />
                            <span>{member.phone}</span>
                          </a>
                        ) : (
                          <span className="text-[11px] text-gray-500 italic flex items-center gap-1">
                            <Phone className="w-3 h-3 text-gray-600" />
                            No phone provided
                          </span>
                        )}

                        <a
                          href={`mailto:${member.email}`}
                          className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-200 transition-colors"
                          title="Send Email"
                        >
                          <Mail className="w-3 h-3 text-gray-500" />
                          <span className="truncate max-w-[180px]">{member.email}</span>
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-gray-800 bg-gray-950/60 flex items-center justify-between text-xs">
          <span className="text-gray-500 text-[11px] hidden sm:inline">
            Clicking employee email or phone starts direct communication.
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 font-medium transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
