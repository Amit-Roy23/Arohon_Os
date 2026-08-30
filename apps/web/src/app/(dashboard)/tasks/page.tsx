'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../../lib/api-client';
import { useAuth } from '../../../providers/AuthProvider';
import { ITask, TaskStatus, Role, DepartmentCode } from '@arohon/shared';
import { KanbanBoard } from '../../../components/tasks/KanbanBoard';
import { Button } from '../../../components/ui/Button';
import { Plus, Filter, Kanban, List } from 'lucide-react';
import { DEPARTMENT_CONFIG } from '../../../lib/constants';

export default function TasksPage() {
  const { user } = useAuth();
  const [selectedStatus, setSelectedStatus] = useState<TaskStatus | 'ALL'>('ALL');
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');

  const { data: tasks = [], isLoading } = useQuery<ITask[]>({
    queryKey: ['tasks', selectedStatus],
    queryFn: () => {
      const endpoint = selectedStatus !== 'ALL' ? `/tasks?status=${selectedStatus}` : '/tasks';
      return apiClient<ITask[]>(endpoint);
    },
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-100 tracking-tight">Task Operations</h1>
          <p className="text-xs text-gray-400 mt-1">
            {user?.role === Role.SUPER_ADMIN
              ? 'Global agency task board across all 5 operational divisions.'
              : `Scoped to ${user?.departmentCode || 'your'} department tasks.`}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* View toggle */}
          <div className="flex items-center p-1 bg-gray-900 border border-gray-800 rounded-lg">
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded text-xs font-medium transition-colors ${
                viewMode === 'kanban' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded text-xs font-medium transition-colors ${
                viewMode === 'list' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>

          <Button size="sm">
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            Create Task
          </Button>
        </div>
      </div>

      {/* Board */}
      <KanbanBoard tasks={tasks} />
    </div>
  );
}
