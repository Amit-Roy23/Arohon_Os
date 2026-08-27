'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../../lib/api-client';
import {
  IWorkItem,
  IProject,
  IUser,
  IDepartment,
  WorkItemType,
  WorkItemStatus,
  TaskPriority,
  VALID_STATUSES_PER_TYPE,
} from '@arohon/shared';
import { Card } from '../../../../components/ui/Card';
import { Button } from '../../../../components/ui/Button';
import { Plus, Edit2, Trash2, X, Filter, Code, Phone, Share2, Palette } from 'lucide-react';
import { formatDate } from '../../../../lib/utils';

export default function AdminTasksPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<IWorkItem | null>(null);

  // Filters
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterDept, setFilterDept] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Form State
  const [type, setType] = useState<WorkItemType>(WorkItemType.TASK);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [priority, setPriority] = useState<TaskPriority>(TaskPriority.MEDIUM);
  const [status, setStatus] = useState<WorkItemStatus>(WorkItemStatus.TODO);
  const [dueDate, setDueDate] = useState('');

  // Role-specific fields
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [callPurpose, setCallPurpose] = useState('');
  const [callNotes, setCallNotes] = useState('');
  const [platform, setPlatform] = useState('Instagram');
  const [requestedBy, setRequestedBy] = useState('');

  const [error, setError] = useState<string | null>(null);

  // Queries
  const { data: departments = [] } = useQuery<IDepartment[]>({
    queryKey: ['departments'],
    queryFn: () => apiClient<IDepartment[]>('/departments'),
  });

  const { data: workItems = [], isLoading } = useQuery<IWorkItem[]>({
    queryKey: ['work-items', 'admin', filterType, filterDept, filterStatus],
    queryFn: () => {
      let url = '/work-items?';
      if (filterType !== 'ALL') url += `type=${filterType}&`;
      if (filterDept !== 'ALL') url += `departmentId=${filterDept}&`;
      if (filterStatus !== 'ALL') url += `status=${filterStatus}&`;
      return apiClient<IWorkItem[]>(url);
    },
  });

  const { data: projects = [] } = useQuery<IProject[]>({
    queryKey: ['projects'],
    queryFn: () => apiClient<IProject[]>('/projects'),
  });

  const { data: users = [] } = useQuery<IUser[]>({
    queryKey: ['users'],
    queryFn: () => apiClient<IUser[]>('/users'),
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: any) => apiClient<IWorkItem>('/work-items', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['work-items'] });
      closeModal();
    },
    onError: (err: any) => setError(err.message || 'Failed to create work item'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiClient<IWorkItem>(`/work-items/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['work-items'] });
      closeModal();
    },
    onError: (err: any) => setError(err.message || 'Failed to update work item'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient(`/work-items/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['work-items'] }),
  });

  const openCreateModal = () => {
    setEditingItem(null);
    setType(WorkItemType.TASK);
    setTitle('');
    setDescription('');
    setDepartmentId(departments[0]?.id || '');
    setProjectId('');
    setAssigneeId('');
    setPriority(TaskPriority.MEDIUM);
    setStatus(WorkItemStatus.TODO);
    setDueDate('');
    setContactName('');
    setPhone('');
    setCallPurpose('');
    setCallNotes('');
    setPlatform('Instagram');
    setRequestedBy('');
    setError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (item: IWorkItem) => {
    setEditingItem(item);
    setType(item.type);
    setTitle(item.title);
    setDescription(item.description || '');
    setDepartmentId(item.departmentId);
    setProjectId(item.projectId || '');
    setAssigneeId(item.assigneeId || '');
    setPriority(item.priority || TaskPriority.MEDIUM);
    setStatus(item.status);
    setDueDate(item.dueDate ? new Date(item.dueDate).toISOString().split('T')[0] : '');
    setContactName(item.contactName || '');
    setPhone(item.phone || '');
    setCallPurpose(item.callPurpose || '');
    setCallNotes(item.callNotes || '');
    setPlatform(item.platform || 'Instagram');
    setRequestedBy(item.requestedBy || '');
    setError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setError(null);
  };

  const handleTypeChange = (newType: WorkItemType) => {
    setType(newType);
    const validStatuses = VALID_STATUSES_PER_TYPE[newType];
    setStatus(validStatuses[0]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: any = {
      type,
      title,
      description,
      departmentId,
      priority,
      status,
      dueDate: dueDate ? new Date(dueDate) : null,
      assigneeId: assigneeId || null,
      projectId: projectId || null,
      contactName: type === WorkItemType.CALL_TASK ? contactName : undefined,
      phone: type === WorkItemType.CALL_TASK ? phone : undefined,
      callPurpose: type === WorkItemType.CALL_TASK ? callPurpose : undefined,
      callNotes: type === WorkItemType.CALL_TASK ? callNotes : undefined,
      platform: type === WorkItemType.CONTENT_POST ? platform : undefined,
      requestedBy: type === WorkItemType.DESIGN_REQUEST ? requestedBy : undefined,
    };

    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const getTypeBadge = (itemType: WorkItemType) => {
    switch (itemType) {
      case WorkItemType.TASK:
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/15 text-blue-400 border border-blue-500/25">Dev Task</span>;
      case WorkItemType.CALL_TASK:
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-cyan-500/15 text-cyan-400 border border-cyan-500/25">Call Task</span>;
      case WorkItemType.CONTENT_POST:
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-pink-500/15 text-pink-400 border border-pink-500/25">Post</span>;
      case WorkItemType.DESIGN_REQUEST:
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/25">Design</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] bg-gray-800 text-gray-400">{itemType}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-100 tracking-tight">Company Work Items</h1>
          <p className="text-xs text-gray-400 mt-1">
            Global operational overview of all tasks, call leads, social posts, and design requests across departments.
          </p>
        </div>

        <Button onClick={openCreateModal} className="shrink-0 flex items-center gap-1.5">
          <Plus className="w-4 h-4" />
          <span>Create Work Item</span>
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <Filter className="w-3.5 h-3.5" />
          <span>Department:</span>
          <select
            value={filterDept}
            onChange={(e) => setFilterDept(e.target.value)}
            className="bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-1.5 text-gray-200 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.code})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <span>Type:</span>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-1.5 text-gray-200 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Types</option>
            <option value={WorkItemType.TASK}>Developer Tasks</option>
            <option value={WorkItemType.CALL_TASK}>Telecaller Calls</option>
            <option value={WorkItemType.CONTENT_POST}>Social Media Posts</option>
            <option value={WorkItemType.DESIGN_REQUEST}>Design Requests</option>
          </select>
        </div>

        <span className="text-xs text-gray-500 ml-auto">
          {workItems.length} items total
        </span>
      </div>

      {/* Work Items Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-900/60 text-gray-400 uppercase tracking-wider font-semibold border-b border-gray-800">
              <tr>
                <th className="px-4 py-3.5">Type</th>
                <th className="px-4 py-3.5">Work Item Title</th>
                <th className="px-4 py-3.5">Department</th>
                <th className="px-4 py-3.5">Assignee</th>
                <th className="px-4 py-3.5">Priority</th>
                <th className="px-4 py-3.5">Due Date</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-gray-300">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-400">
                    Loading all work items...
                  </td>
                </tr>
              ) : workItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-400">
                    No work items found.
                  </td>
                </tr>
              ) : (
                workItems.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-900/40 transition-colors">
                    <td className="px-4 py-3">
                      {getTypeBadge(item.type)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-gray-100">{item.title}</div>
                      {item.type === WorkItemType.CALL_TASK && item.phone && (
                        <div className="text-[11px] text-cyan-400 font-mono mt-0.5">📞 {item.phone}</div>
                      )}
                      {item.type === WorkItemType.CONTENT_POST && item.platform && (
                        <div className="text-[11px] text-pink-400 font-medium mt-0.5">📱 Platform: {item.platform}</div>
                      )}
                      {item.type === WorkItemType.DESIGN_REQUEST && item.requestedBy && (
                        <div className="text-[11px] text-amber-400 font-medium mt-0.5">🎨 Requester: {item.requestedBy}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-300">
                      {item.department?.name || item.departmentId}
                    </td>
                    <td className="px-4 py-3">
                      {item.assignee ? (
                        <div className="text-gray-200">
                          {item.assignee.firstName} {item.assignee.lastName}
                        </div>
                      ) : (
                        <span className="text-gray-500 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        item.priority === 'URGENT' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                        item.priority === 'HIGH' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                        item.priority === 'MEDIUM' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                        'bg-gray-800 text-gray-400'
                      }`}>
                        {item.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-400">
                      {item.dueDate ? formatDate(item.dueDate) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-gray-800 text-gray-300">
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(item)}
                        className="p-1.5 rounded-md hover:bg-gray-800 text-gray-400 hover:text-blue-400 transition-colors"
                        title="Edit Work Item"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Delete "${item.title}"?`)) {
                            deleteMutation.mutate(item.id);
                          }
                        }}
                        className="p-1.5 rounded-md hover:bg-gray-800 text-gray-400 hover:text-rose-400 transition-colors"
                        title="Delete Work Item"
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

      {/* Admin Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h2 className="text-base font-bold text-gray-100">
                {editingItem ? 'Edit Work Item' : 'Create Work Item (Super Admin Override)'}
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

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {!editingItem && (
                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-300">Role Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleTypeChange(WorkItemType.TASK)}
                      className={`p-2 rounded-lg border text-xs font-medium text-left flex items-center gap-2 ${
                        type === WorkItemType.TASK
                          ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                          : 'bg-gray-950 border-gray-800 text-gray-400 hover:text-gray-200'
                      }`}
                    >
                      <Code className="w-4 h-4" />
                      <span>Developer Task</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTypeChange(WorkItemType.CALL_TASK)}
                      className={`p-2 rounded-lg border text-xs font-medium text-left flex items-center gap-2 ${
                        type === WorkItemType.CALL_TASK
                          ? 'bg-cyan-600/20 border-cyan-500 text-cyan-400'
                          : 'bg-gray-950 border-gray-800 text-gray-400 hover:text-gray-200'
                      }`}
                    >
                      <Phone className="w-4 h-4" />
                      <span>Telecaller Call</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTypeChange(WorkItemType.CONTENT_POST)}
                      className={`p-2 rounded-lg border text-xs font-medium text-left flex items-center gap-2 ${
                        type === WorkItemType.CONTENT_POST
                          ? 'bg-pink-600/20 border-pink-500 text-pink-400'
                          : 'bg-gray-950 border-gray-800 text-gray-400 hover:text-gray-200'
                      }`}
                    >
                      <Share2 className="w-4 h-4" />
                      <span>Content Post</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTypeChange(WorkItemType.DESIGN_REQUEST)}
                      className={`p-2 rounded-lg border text-xs font-medium text-left flex items-center gap-2 ${
                        type === WorkItemType.DESIGN_REQUEST
                          ? 'bg-amber-600/20 border-amber-500 text-amber-400'
                          : 'bg-gray-950 border-gray-800 text-gray-400 hover:text-gray-200'
                      }`}
                    >
                      <Palette className="w-4 h-4" />
                      <span>Design Request</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-300">Department</label>
                <select
                  required
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="">Select Department</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-300">Title / Subject</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              {type === WorkItemType.CALL_TASK && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-cyan-300">Phone</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-cyan-300">Purpose</label>
                    <input
                      type="text"
                      value={callPurpose}
                      onChange={(e) => setCallPurpose(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-300">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-300">Assignee</label>
                  <select
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Unassigned</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.firstName} {u.lastName} ({u.jobTitle || u.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-300">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as WorkItemStatus)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-blue-500"
                  >
                    {VALID_STATUSES_PER_TYPE[type]?.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-800">
                <Button type="button" variant="outline" onClick={closeModal}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={createMutation.isPending || updateMutation.isPending}>
                  {editingItem ? 'Save Changes' : 'Create Item'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
