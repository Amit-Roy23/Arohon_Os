'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../../lib/api-client';
import { useAuth } from '../../../providers/AuthProvider';
import { IProject, Role } from '@arohon/shared';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Plus, Calendar, Layers } from 'lucide-react';
import { formatCurrency, formatDate } from '../../../lib/utils';

export default function ProjectsPage() {
  const { user } = useAuth();

  const { data: projects = [], isLoading } = useQuery<IProject[]>({
    queryKey: ['projects'],
    queryFn: () => apiClient<IProject[]>('/projects'),
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-100 tracking-tight">Active Projects</h1>
          <p className="text-xs text-gray-400 mt-1">
            {user?.role === Role.SUPER_ADMIN
              ? 'Multi-department client deliverables and milestones.'
              : `Projects assigned to ${user?.departmentCode || 'your department'}.`}
          </p>
        </div>

        <Button size="sm">
          <Plus className="w-3.5 h-3.5 mr-1.5" />
          New Project
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((project) => (
          <Card key={project.id} className="flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono font-semibold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                  {project.code}
                </span>
                <Badge status={project.status} />
              </div>

              <h3 className="text-base font-semibold text-gray-100 mt-2">{project.title}</h3>
              <p className="text-xs text-gray-400 mt-1 line-clamp-2">{project.description}</p>

              <div className="mt-4 pt-3 border-t border-gray-800/60 space-y-2 text-xs text-gray-300">
                <div className="flex justify-between">
                  <span className="text-gray-400">Client:</span>
                  <span className="font-semibold text-gray-200">{project.client?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Department:</span>
                  <span className="font-medium text-gray-300">{project.department?.name}</span>
                </div>
                {project.budget && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Budget:</span>
                    <span className="font-mono text-emerald-400">{formatCurrency(project.budget)}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-gray-800/80">
              <div className="flex justify-between text-[11px] text-gray-400 mb-1">
                <span>Progress</span>
                <span>{project.progress}%</span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
                <div
                  className="h-1.5 rounded-full bg-blue-500 transition-all"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
