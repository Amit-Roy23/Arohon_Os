'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../../lib/api-client';
import { IUser, Role, DepartmentCode, EmployeeRole, ROLE_LABELS } from '@arohon/shared';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import {
  Users,
  Plus,
  Mail,
  Phone,
  Search,
  Globe,
  Smartphone,
  Code2,
  TrendingUp,
  Share2,
  PhoneCall,
  Filter,
} from 'lucide-react';
import Link from 'next/link';
import { DepartmentTeamModal } from '../../../components/dashboard/DepartmentTeamModal';

export default function TeamPage() {
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [modalDeptCode, setModalDeptCode] = useState<DepartmentCode | null>(null);
  const [modalDeptName, setModalDeptName] = useState<string>('');

  const { data: users = [], isLoading } = useQuery<IUser[]>({
    queryKey: ['users'],
    queryFn: () => apiClient<IUser[]>('/users'),
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
  });

  const departmentTabs = [
    { code: 'ALL', name: 'All Departments' },
    { code: DepartmentCode.WEB_DEV, name: 'Web Dev' },
    { code: DepartmentCode.APP_DEV, name: 'App Dev' },
    { code: DepartmentCode.SOFTWARE_DEV, name: 'Software Dev' },
    { code: DepartmentCode.DIGITAL_MARKETING, name: 'Digital Marketing' },
    { code: DepartmentCode.SOCIAL_MEDIA, name: 'Social Media' },
    { code: DepartmentCode.SALES_TELECALLING, name: 'Sales & Telecalling' },
  ];

  const filteredUsers = users.filter((user) => {
    // Department filter
    if (selectedDeptFilter !== 'ALL') {
      if (user.department?.code !== selectedDeptFilter) {
        return false;
      }
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
      const email = (user.email || '').toLowerCase();
      const phone = (user.phone || '').toLowerCase();
      const title = (user.jobTitle || '').toLowerCase();
      const roleLabel = user.jobRole ? (ROLE_LABELS[user.jobRole as EmployeeRole] || '').toLowerCase() : '';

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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-100 tracking-tight">Team & Workforce</h1>
          <p className="text-xs text-gray-400 mt-1">
            Directory of agency directors, department leads, and specialized engineers across all divisions.
          </p>
        </div>

        <Link href="/admin/team">
          <Button size="sm">
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            Manage Team
          </Button>
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="space-y-3">
        {/* Department Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-gray-500 flex items-center gap-1 text-[11px] mr-1 flex-shrink-0">
            <Filter className="w-3 h-3" />
            Department:
          </span>
          {departmentTabs.map((tab) => {
            const count =
              tab.code === 'ALL'
                ? users.length
                : users.filter((u) => u.department?.code === tab.code).length;
            const isSelected = selectedDeptFilter === tab.code;

            return (
              <button
                key={tab.code}
                onClick={() => setSelectedDeptFilter(tab.code)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 flex-shrink-0 ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                    : 'bg-gray-900 border border-gray-800 text-gray-300 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <span>{tab.name}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isSelected ? 'bg-blue-700 text-blue-100' : 'bg-gray-800 text-gray-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, role, email, phone number..."
            className="w-full bg-gray-950 border border-gray-800 rounded-lg pl-9 pr-3 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
          />
        </div>
      </div>

      {/* Team Cards Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="text-center py-16 rounded-xl bg-gray-950/60 border border-gray-800/80 space-y-2">
          <Users className="w-10 h-10 text-gray-600 mx-auto" />
          <p className="text-sm font-semibold text-gray-300">No employees found</p>
          <p className="text-xs text-gray-500">
            {selectedDeptFilter !== 'ALL'
              ? 'No active members currently enrolled in this department.'
              : 'No matching team members found for your search.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredUsers.map((member) => {
            const roleLabel = member.jobRole
              ? ROLE_LABELS[member.jobRole as EmployeeRole] || member.jobRole
              : member.jobTitle || 'Specialist';

            return (
              <Card key={member.id} className="flex flex-col justify-between hover:border-gray-700 transition-all">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-gray-800 border border-gray-700 flex items-center justify-center font-bold text-gray-200">
                      {member.firstName[0]}
                      {member.lastName[0]}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-100">
                        {member.firstName} {member.lastName}
                      </h3>
                      <p className="text-xs text-gray-400">{roleLabel}</p>
                    </div>
                  </div>

                  <div className="space-y-2 mt-4 text-xs text-gray-400">
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-gray-400" />
                      <a href={`mailto:${member.email}`} className="truncate hover:text-gray-200">
                        {member.email}
                      </a>
                    </div>
                    {member.phone ? (
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-cyan-400" />
                        <a
                          href={`tel:${member.phone}`}
                          className="font-mono text-cyan-400 hover:underline"
                        >
                          {member.phone}
                        </a>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-gray-500 text-[11px] italic">
                        <Phone className="w-3.5 h-3.5 text-gray-600" />
                        <span>No phone provided</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-800/80 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      if (member.department?.code) {
                        setModalDeptCode(member.department.code);
                        setModalDeptName(member.department.name);
                      }
                    }}
                    className="text-[10px] font-semibold px-2 py-0.5 rounded border hover:brightness-125 transition-all text-left"
                    style={{
                      borderColor: `${member.department?.color || '#3B82F6'}40`,
                      backgroundColor: `${member.department?.color || '#3B82F6'}15`,
                      color: member.department?.color || '#3B82F6',
                    }}
                  >
                    {member.department?.name || 'Executive (Global)'}
                  </button>
                  <Badge
                    variant={
                      member.role === Role.SUPER_ADMIN
                        ? 'danger'
                        : member.role === Role.MANAGER
                        ? 'purple'
                        : 'default'
                    }
                  >
                    {member.role === Role.SUPER_ADMIN
                      ? 'Super Admin'
                      : member.role === Role.MANAGER
                      ? 'Manager'
                      : 'Employee'}
                  </Badge>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Department Team Modal */}
      <DepartmentTeamModal
        isOpen={!!modalDeptCode}
        onClose={() => {
          setModalDeptCode(null);
          setModalDeptName('');
        }}
        departmentCode={modalDeptCode}
        departmentName={modalDeptName}
      />
    </div>
  );
}
