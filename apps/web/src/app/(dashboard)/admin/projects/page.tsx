'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../../lib/api-client';
import { IProject, IClient, IDepartment, ProjectStatus } from '@arohon/shared';
import { Card } from '../../../../components/ui/Card';
import { Badge } from '../../../../components/ui/Badge';
import { Button } from '../../../../components/ui/Button';
import { Plus, Edit2, Trash2, FolderKanban, X, Calendar } from 'lucide-react';
import { formatCurrency, formatDate } from '../../../../lib/utils';

export default function AdminProjectsPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<IProject | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [clientId, setClientId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [status, setStatus] = useState<ProjectStatus>(ProjectStatus.PLANNING);
  const [dueDate, setDueDate] = useState('');
  const [budget, setBudget] = useState<number | ''>('');
  const [error, setError] = useState<string | null>(null);

  // Queries
  const { data: projects = [], isLoading } = useQuery<IProject[]>({
    queryKey: ['projects'],
    queryFn: () => apiClient<IProject[]>('/projects'),
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
  });

  const { data: clients = [] } = useQuery<IClient[]>({
    queryKey: ['clients'],
    queryFn: () => apiClient<IClient[]>('/clients'),
    refetchInterval: 30000,
    refetchOnWindowFocus: true,
  });

  const { data: departments = [] } = useQuery<IDepartment[]>({
    queryKey: ['departments'],
    queryFn: () => apiClient<IDepartment[]>('/departments'),
    refetchInterval: 30000,
    refetchOnWindowFocus: true,
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: any) => apiClient<IProject>('/projects', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['work-items'] });
      closeModal();
    },
    onError: (err: any) => setError(err.message || 'Failed to create project'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiClient<IProject>(`/projects/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['work-items'] });
      closeModal();
    },
    onError: (err: any) => setError(err.message || 'Failed to update project'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient(`/projects/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['work-items'] });
    },
  });

  const openCreateModal = () => {
    setEditingProject(null);
    setTitle('');
    setCode('');
    setDescription('');
    setClientId(clients[0]?.id || '');
    setDepartmentId(departments[0]?.id || '');
    setStatus(ProjectStatus.PLANNING);
    setDueDate('');
    setBudget('');
    setError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (project: IProject) => {
    setEditingProject(project);
    setTitle(project.title);
    setCode(project.code);
    setDescription(project.description || '');
    setClientId(project.clientId);
    setDepartmentId(project.departmentId);
    setStatus(project.status);
    setDueDate(project.dueDate ? new Date(project.dueDate).toISOString().split('T')[0] : '');
    setBudget(project.budget || '');
    setError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProject(null);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: any = {
      title,
      code,
      description,
      clientId,
      departmentId,
      status,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      budget: budget !== '' ? Number(budget) : null,
    };

    if (editingProject) {
      updateMutation.mutate({ id: editingProject.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-100 tracking-tight">Projects Management</h1>
          <p className="text-xs text-gray-400 mt-1">
            Global management of client projects across all 5 operational departments.
          </p>
        </div>
        <Button size="sm" onClick={openCreateModal}>
          <Plus className="w-3.5 h-3.5 mr-1.5" />
          Create Project
        </Button>
      </div>

      {/* Projects Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-900/60 text-gray-400 uppercase tracking-wider font-semibold border-b border-gray-800">
              <tr>
                <th className="px-4 py-3.5">Code</th>
                <th className="px-4 py-3.5">Project Title</th>
                <th className="px-4 py-3.5">Client</th>
                <th className="px-4 py-3.5">Department</th>
                <th className="px-4 py-3.5">Due Date</th>
                <th className="px-4 py-3.5">Budget</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-gray-300">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-400">Loading projects...</td>
                </tr>
              ) : projects.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-400">No projects found. Click &quot;Create Project&quot; to begin.</td>
                </tr>
              ) : (
                projects.map((project: any) => (
                  <tr key={project.id} className="hover:bg-gray-900/40 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-blue-400">{project.code}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-gray-100">{project.title}</div>
                      {project.description && (
                        <div className="text-gray-400 text-[11px] truncate max-w-xs">{project.description}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-200">{project.client?.companyName || project.client?.name || '—'}</td>
                    <td className="px-4 py-3">
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-semibold border"
                        style={{
                          borderColor: `${project.department?.color || '#3B82F6'}40`,
                          backgroundColor: `${project.department?.color || '#3B82F6'}15`,
                          color: project.department?.color || '#3B82F6',
                        }}
                      >
                        {project.department?.name || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-400">
                      {project.dueDate ? formatDate(project.dueDate) : '—'}
                    </td>
                    <td className="px-4 py-3 font-mono text-emerald-400">
                      {project.budget ? formatCurrency(project.budget) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <Badge status={project.status} />
                    </td>
                    <td className="px-4 py-3 text-right space-x-1">
                      <button
                        onClick={() => openEditModal(project)}
                        className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-gray-800 rounded transition-colors"
                        title="Edit Project"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Delete project "${project.title}"?`)) {
                            deleteMutation.mutate(project.id);
                          }
                        }}
                        className="p-1.5 text-gray-400 hover:text-rose-400 hover:bg-gray-800 rounded transition-colors"
                        title="Delete Project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h2 className="text-base font-bold text-gray-100">
                {editingProject ? 'Edit Project' : 'Create New Project'}
              </h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="p-2.5 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-400 block mb-1 font-medium">Project Title *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. NextGen SaaS Platform"
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-gray-400 block mb-1 font-medium">Project Code *</label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="e.g. WEB-101"
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500 font-mono uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="text-gray-400 block mb-1 font-medium">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Project scope and deliverables..."
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-400 block mb-1 font-medium">Client Account *</label>
                  <select
                    required
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="" disabled>Select Client</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.companyName || c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-gray-400 block mb-1 font-medium">Department *</label>
                  <select
                    required
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="" disabled>Select Department</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-gray-400 block mb-1 font-medium">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value={ProjectStatus.PLANNING}>PLANNING</option>
                    <option value={ProjectStatus.IN_PROGRESS}>IN_PROGRESS</option>
                    <option value={ProjectStatus.IN_REVIEW}>IN_REVIEW</option>
                    <option value={ProjectStatus.COMPLETED}>COMPLETED</option>
                    <option value={ProjectStatus.ON_HOLD}>ON_HOLD</option>
                    <option value={ProjectStatus.CANCELLED}>CANCELLED</option>
                  </select>
                </div>
                <div>
                  <label className="text-gray-400 block mb-1 font-medium">Due Date</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-gray-400 block mb-1 font-medium">Budget ($)</label>
                  <input
                    type="number"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value ? Number(e.target.value) : '')}
                    placeholder="e.g. 15000"
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-800">
                <Button type="button" variant="outline" size="sm" onClick={closeModal}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  isLoading={createMutation.isPending || updateMutation.isPending}
                >
                  {editingProject ? 'Save Changes' : 'Create Project'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
