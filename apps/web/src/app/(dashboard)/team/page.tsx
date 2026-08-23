'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../../lib/api-client';
import { IUser, Role } from '@arohon/shared';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Users, Plus, Mail, Phone, ShieldCheck } from 'lucide-react';

export default function TeamPage() {
  const { data: users = [], isLoading } = useQuery<IUser[]>({
    queryKey: ['users'],
    queryFn: () => apiClient<IUser[]>('/users'),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-100 tracking-tight">Team & Workforce</h1>
          <p className="text-xs text-gray-400 mt-1">
            Directory of agency directors, department leads, and specialized engineers across all 5 divisions.
          </p>
        </div>

        <Button size="sm">
          <Plus className="w-3.5 h-3.5 mr-1.5" />
          Onboard Employee
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.map((member) => (
          <Card key={member.id} className="flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center font-bold text-gray-200">
                  {member.firstName[0]}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-100">{member.firstName} {member.lastName}</h3>
                  <p className="text-xs text-gray-400">{member.jobTitle || 'Team Member'}</p>
                </div>
              </div>

              <div className="space-y-2 mt-4 text-xs text-gray-400">
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-gray-400" />
                  <span className="truncate">{member.email}</span>
                </div>
                {member.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    <span>{member.phone}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-gray-800/80 flex items-center justify-between">
              <span
                className="text-[10px] font-semibold px-2 py-0.5 rounded border"
                style={{
                  borderColor: `${member.department?.color || '#3B82F6'}40`,
                  backgroundColor: `${member.department?.color || '#3B82F6'}15`,
                  color: member.department?.color || '#3B82F6',
                }}
              >
                {member.department?.name || 'Executive (Global)'}
              </span>
              <Badge variant={member.role === Role.SUPER_ADMIN ? 'danger' : member.role === Role.MANAGER ? 'purple' : 'default'}>
                {member.role === Role.SUPER_ADMIN ? 'Super Admin' : member.role === Role.MANAGER ? 'Manager' : 'Employee'}
              </Badge>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
