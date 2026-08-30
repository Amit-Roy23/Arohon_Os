'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../../../lib/api-client';
import { DepartmentCode, IDepartment, IWorkItem, IProject } from '@arohon/shared';
import { DEPARTMENT_CONFIG } from '../../../../lib/constants';
import { Card, CardHeader, CardTitle } from '../../../../components/ui/Card';
import { Badge } from '../../../../components/ui/Badge';
import { Users, FolderKanban, CheckSquare, Globe, Smartphone, Code2, TrendingUp, Share2, PhoneCall } from 'lucide-react';

export default function DepartmentPage() {
  const params = useParams();
  const slug = params?.slug as string;

  // Map slug to department code
  const codeMapping: Record<string, DepartmentCode> = {
    'web-development': DepartmentCode.WEB_DEV,
    'app-development': DepartmentCode.APP_DEV,
    'software-development': DepartmentCode.SOFTWARE_DEV,
    'digital-marketing': DepartmentCode.DIGITAL_MARKETING,
    'social-media': DepartmentCode.SOCIAL_MEDIA,
    'sales-telecalling': DepartmentCode.SALES_TELECALLING,
  };

  const code = codeMapping[slug] || DepartmentCode.WEB_DEV;
  const config = DEPARTMENT_CONFIG[code];

  const { data: department, isLoading } = useQuery<any>({
    queryKey: ['department', code],
    queryFn: () => apiClient<any>(`/departments/code/${code}`),
    refetchInterval: 30000,
    refetchOnWindowFocus: true,
  });

  const { data: workItems = [] } = useQuery<IWorkItem[]>({
    queryKey: ['work-items', 'department', department?.id],
    queryFn: () => apiClient<IWorkItem[]>(`/work-items?departmentId=${department?.id}`),
    enabled: !!department?.id,
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
  });

  const icons: Record<DepartmentCode, any> = {
    [DepartmentCode.WEB_DEV]: Globe,
    [DepartmentCode.APP_DEV]: Smartphone,
    [DepartmentCode.SOFTWARE_DEV]: Code2,
    [DepartmentCode.DIGITAL_MARKETING]: TrendingUp,
    [DepartmentCode.SOCIAL_MEDIA]: Share2,
    [DepartmentCode.SALES_TELECALLING]: PhoneCall,
  };

  const Icon = icons[code] || Globe;

  return (
    <div className="space-y-6">
      {/* Department Header */}
      <div className="flex items-center justify-between pb-6 border-b border-gray-800/80">
        <div className="flex items-center gap-4">
          <div
            className="p-3.5 rounded-xl border"
            style={{
              backgroundColor: `${config?.color || '#3B82F6'}15`,
              borderColor: `${config?.color || '#3B82F6'}30`,
              color: config?.color || '#3B82F6',
            }}
          >
            <Icon className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-100">{config?.name || code}</h1>
              <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold border ${config?.badgeBg || ''} ${config?.badgeText || ''}`}>
                {code}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-1">{config?.description}</p>
          </div>
        </div>
      </div>

      {/* Grid: Team Members and Active Department Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Team Members */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-400" />
              <span>Department Specialists</span>
            </CardTitle>
          </CardHeader>
          <div className="divide-y divide-gray-800/60">
            {(department?.users || []).map((member: any) => (
              <div key={member.id} className="py-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center font-bold text-gray-200">
                    {member.firstName[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-200">{member.firstName} {member.lastName}</p>
                    <p className="text-gray-400 text-[11px]">{member.jobTitle || 'Team Member'}</p>
                  </div>
                </div>
                <Badge variant={member.role === 'MANAGER' ? 'purple' : 'default'}>
                  {member.role === 'MANAGER' ? 'Lead' : 'Member'}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Department Projects & Deliverables */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-purple-400" />
              <span>Active Department Deliverables</span>
            </CardTitle>
          </CardHeader>
          <div className="space-y-3">
            {(department?.projects || []).map((project: any) => (
              <div key={project.id} className="p-3.5 rounded-lg bg-gray-950/80 border border-gray-800 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] font-mono text-blue-400 font-bold">{project.code}</span>
                  <p className="font-semibold text-gray-200 text-sm mt-0.5">{project.title}</p>
                  <p className="text-gray-400 text-[11px] mt-0.5">Client: {project.client?.name}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge status={project.status} />
                  <span className="font-mono text-gray-400">{project._count?.workItems || 0} Items</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
