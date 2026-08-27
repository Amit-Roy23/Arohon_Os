'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient, uploadFile, triggerFileDownload } from '../../../../lib/api-client';
import { useAuth } from '../../../../providers/AuthProvider';
import {
  IWorkItem,
  IProject,
  IUser,
  WorkItemType,
  WorkItemStatus,
  TaskPriority,
  IWorkItemComment,
  VALID_STATUSES_PER_TYPE,
} from '@arohon/shared';
import { Card } from '../../../../components/ui/Card';
import { Badge } from '../../../../components/ui/Badge';
import { Button } from '../../../../components/ui/Button';
import {
  Plus,
  Edit2,
  Trash2,
  X,
  Filter,
  Phone,
  Share2,
  Palette,
  Code,
  CheckSquare,
  Paperclip,
  Upload,
  FileText,
  Music,
  Film,
  Image as ImageIcon,
  File,
  Loader2,
  Eye,
  Download,
  ExternalLink,
  MessageSquare,
  CheckCircle2,
} from 'lucide-react';
import { formatDate, resolveFileUrl } from '../../../../lib/utils';

interface IAttachmentUpload {
  fileName: string;
  fileSize: number;
  mimeType: string;
  fileUrl: string;
  storageKey?: string;
  attachmentType?: string;
}

export default function ManagerTasksPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<IWorkItem | null>(null);
  const [selectedDetailItem, setSelectedDetailItem] = useState<IWorkItem | null>(null);
  const [newComment, setNewComment] = useState('');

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

  // Attachments State
  const [attachments, setAttachments] = useState<IAttachmentUpload[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  // Role-specific fields
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [callPurpose, setCallPurpose] = useState('');
  const [callNotes, setCallNotes] = useState('');
  const [platform, setPlatform] = useState('Instagram');
  const [requestedBy, setRequestedBy] = useState('');

  const [error, setError] = useState<string | null>(null);

  // Queries
  const { data: departments = [] } = useQuery<any[]>({
    queryKey: ['departments'],
    queryFn: () => apiClient<any[]>('/departments'),
  });

  const { data: workItems = [], isLoading } = useQuery<IWorkItem[]>({
    queryKey: ['work-items', 'manager', filterType, filterDept, filterStatus],
    queryFn: () => {
      let url = '/work-items?';
      if (filterType !== 'ALL') url += `type=${filterType}&`;
      if (filterDept !== 'ALL') url += `departmentId=${filterDept}&`;
      if (filterStatus !== 'ALL') url += `status=${filterStatus}&`;
      return apiClient<IWorkItem[]>(url);
    },
  });

  const { data: projects = [] } = useQuery<IProject[]>({
    queryKey: ['projects', 'manager'],
    queryFn: () => apiClient<IProject[]>('/projects'),
  });

  const { data: deptEmployees = [] } = useQuery<IUser[]>({
    queryKey: ['users', 'all-members'],
    queryFn: () => apiClient<IUser[]>('/users'),
  });

  // Comments for detail modal
  const { data: detailComments = [] } = useQuery<IWorkItemComment[]>({
    queryKey: ['work-items', selectedDetailItem?.id, 'comments'],
    queryFn: () => apiClient<IWorkItemComment[]>(`/work-items/${selectedDetailItem?.id}/comments`),
    enabled: !!selectedDetailItem?.id,
  });

  const addCommentMutation = useMutation({
    mutationFn: ({ workItemId, content }: { workItemId: string; content: string }) =>
      apiClient<IWorkItemComment>(`/work-items/${workItemId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['work-items', selectedDetailItem?.id, 'comments'] });
      queryClient.invalidateQueries({ queryKey: ['work-items'] });
      setNewComment('');
    },
  });

  // File Upload Handler using central uploadFile
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setError(null);

    for (let i = 0; i < files.length; i++) {
      try {
        const uploadedData = await uploadFile(files[i]);
        setAttachments((prev) => [...prev, uploadedData]);
      } catch (err: any) {
        setError(err.message || 'File upload failed');
      }
    }
    setIsUploading(false);
    e.target.value = '';
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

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
    setDepartmentId(user?.departmentId || departments[0]?.id || '');
    setProjectId('');
    setAssigneeId('');
    setPriority(TaskPriority.MEDIUM);
    setStatus(WorkItemStatus.TODO);
    setDueDate('');
    setAttachments([]);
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
    setAttachments(item.attachments || []);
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
    setAttachments([]);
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
      departmentId: departmentId || user?.departmentId,
      priority,
      status,
      dueDate: dueDate ? new Date(dueDate) : null,
      assigneeId: assigneeId || null,
      projectId: projectId || null,
      attachments,
      contactName: type === WorkItemType.CALL_TASK ? contactName : null,
      phone: type === WorkItemType.CALL_TASK ? phone : null,
      callPurpose: type === WorkItemType.CALL_TASK ? callPurpose : null,
      callNotes: type === WorkItemType.CALL_TASK ? callNotes : null,
      platform: type === WorkItemType.CONTENT_POST ? platform : null,
      requestedBy: type === WorkItemType.DESIGN_REQUEST ? requestedBy : null,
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
          <h1 className="text-2xl font-bold text-gray-100">Department Work Items</h1>
          <p className="text-sm text-gray-400">
            Create, assign, inspect deliverables, and manage tasks across your agency team
          </p>
        </div>
        <Button onClick={openCreateModal} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          <span>Assign Work Item</span>
        </Button>
      </div>

      {/* Filters Bar */}
      <Card className="p-4 bg-gray-900/60 border-gray-800 backdrop-blur-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter By:</span>
          </div>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-gray-950 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Item Types</option>
            <option value={WorkItemType.TASK}>Development Tasks</option>
            <option value={WorkItemType.CALL_TASK}>Telecaller Tasks</option>
            <option value={WorkItemType.CONTENT_POST}>Social Media Posts</option>
            <option value={WorkItemType.DESIGN_REQUEST}>Design Requests</option>
          </select>

          <select
            value={filterDept}
            onChange={(e) => setFilterDept(e.target.value)}
            className="bg-gray-950 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-gray-950 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Statuses</option>
            <option value={WorkItemStatus.TODO}>To Do</option>
            <option value={WorkItemStatus.IN_PROGRESS}>In Progress</option>
            <option value={WorkItemStatus.IN_REVIEW}>In Review</option>
            <option value={WorkItemStatus.COMPLETED}>Completed</option>
            <option value={WorkItemStatus.CALLED}>Called</option>
            <option value={WorkItemStatus.POSTED}>Posted</option>
            <option value={WorkItemStatus.APPROVED}>Approved</option>
          </select>
        </div>
      </Card>

      {/* Tasks Table */}
      <Card className="bg-gray-900/60 border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-300">
            <thead className="bg-gray-950/80 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-800">
              <tr>
                <th className="px-4 py-3.5">Type</th>
                <th className="px-4 py-3.5">Task Title & Details</th>
                <th className="px-4 py-3.5">Assignee</th>
                <th className="px-4 py-3.5">Priority</th>
                <th className="px-4 py-3.5">Due Date</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                    Loading department tasks...
                  </td>
                </tr>
              ) : workItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                    No work items found matching your filters.
                  </td>
                </tr>
              ) : (
                workItems.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-900/40 transition-colors">
                    <td className="px-4 py-3">
                      {getTypeBadge(item.type)}
                    </td>
                    <td className="px-4 py-3">
                      <div
                        onClick={() => setSelectedDetailItem(item)}
                        className="font-semibold text-gray-100 cursor-pointer hover:text-blue-400 transition-colors"
                      >
                        {item.title}
                      </div>
                      {item.type === WorkItemType.CALL_TASK && item.phone && (
                        <div className="text-[11px] text-cyan-400 font-mono mt-0.5">📞 {item.phone}</div>
                      )}
                      {item.type === WorkItemType.CONTENT_POST && item.platform && (
                        <div className="text-[11px] text-pink-400 font-medium mt-0.5">📱 Platform: {item.platform}</div>
                      )}
                      {item.type === WorkItemType.DESIGN_REQUEST && item.requestedBy && (
                        <div className="text-[11px] text-amber-400 font-medium mt-0.5">🎨 Requester: {item.requestedBy}</div>
                      )}
                      {item.project && (
                        <div className="text-[11px] text-gray-400 mt-0.5">📁 Project: {item.project.title}</div>
                      )}
                      {item.attachments && item.attachments.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                          {item.attachments.map((att: any) => (
                            <button
                              key={att.id || att.fileUrl}
                              type="button"
                              onClick={() => setSelectedDetailItem(item)}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-colors"
                            >
                              <Paperclip className="w-2.5 h-2.5" />
                              <span className="max-w-[120px] truncate">{att.fileName}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {item.assignee ? (
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-blue-600/20 text-blue-400 flex items-center justify-center font-bold text-[10px]">
                            {item.assignee.firstName[0]}
                          </div>
                          <div>
                            <div className="font-medium text-gray-200">{item.assignee.firstName} {item.assignee.lastName}</div>
                            <div className="text-[10px] text-gray-500">{item.assignee.jobTitle || 'Member'}</div>
                          </div>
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
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-gray-800 text-gray-200 border border-gray-700">
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1.5">
                      <button
                        onClick={() => setSelectedDetailItem(item)}
                        className="p-1.5 rounded-md hover:bg-gray-800 text-gray-400 hover:text-cyan-400 transition-colors"
                        title="View Work Item Details & Media"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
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

      {/* Work Item Details & Media Modal */}
      {selectedDetailItem && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-gray-800 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  {getTypeBadge(selectedDetailItem.type)}
                  <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                    selectedDetailItem.priority === 'URGENT' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                    selectedDetailItem.priority === 'HIGH' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                    selectedDetailItem.priority === 'MEDIUM' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                    'bg-gray-800 text-gray-400'
                  }`}>
                    {selectedDetailItem.priority}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-gray-800 text-gray-200 border border-gray-700">
                    {selectedDetailItem.status}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-gray-100">{selectedDetailItem.title}</h2>
              </div>
              <button
                onClick={() => setSelectedDetailItem(null)}
                className="text-gray-400 hover:text-gray-200 p-1.5 rounded-lg hover:bg-gray-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Meta Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 rounded-lg bg-gray-950/70 border border-gray-800/80 text-xs">
              <div>
                <span className="text-gray-500 block text-[10px] uppercase font-semibold">Department</span>
                <span className="text-gray-200 font-medium">{selectedDetailItem.department?.name || '—'}</span>
              </div>
              <div>
                <span className="text-gray-500 block text-[10px] uppercase font-semibold">Assignee</span>
                <span className="text-gray-200 font-medium">
                  {selectedDetailItem.assignee
                    ? `${selectedDetailItem.assignee.firstName} ${selectedDetailItem.assignee.lastName}`
                    : 'Unassigned'}
                </span>
              </div>
              <div>
                <span className="text-gray-500 block text-[10px] uppercase font-semibold">Due Date</span>
                <span className="text-gray-200 font-medium">
                  {selectedDetailItem.dueDate ? formatDate(selectedDetailItem.dueDate) : 'No due date'}
                </span>
              </div>
              {selectedDetailItem.project && (
                <div>
                  <span className="text-gray-500 block text-[10px] uppercase font-semibold">Project</span>
                  <span className="text-gray-200 font-medium">{selectedDetailItem.project.title}</span>
                </div>
              )}
              {selectedDetailItem.phone && (
                <div>
                  <span className="text-gray-500 block text-[10px] uppercase font-semibold">Phone Number</span>
                  <span className="text-cyan-400 font-mono font-medium">{selectedDetailItem.phone}</span>
                </div>
              )}
              {selectedDetailItem.platform && (
                <div>
                  <span className="text-gray-500 block text-[10px] uppercase font-semibold">Platform</span>
                  <span className="text-pink-400 font-medium">{selectedDetailItem.platform}</span>
                </div>
              )}
              {selectedDetailItem.requestedBy && (
                <div>
                  <span className="text-gray-500 block text-[10px] uppercase font-semibold">Requested By</span>
                  <span className="text-amber-400 font-medium">{selectedDetailItem.requestedBy}</span>
                </div>
              )}
            </div>

            {/* Description / Creative Brief */}
            <div className="space-y-1.5 p-3.5 rounded-lg bg-gray-950/80 border border-gray-800">
              <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
                Description & Task Brief
              </span>
              <p className="text-xs text-gray-200 whitespace-pre-wrap leading-relaxed">
                {selectedDetailItem.description || 'No description provided for this work item.'}
              </p>
            </div>

            {/* 1. Manager / Admin Task Brief Files */}
            <div className="space-y-2.5 p-3.5 rounded-lg bg-gray-950/80 border border-gray-800">
              <span className="text-[11px] font-semibold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                <Paperclip className="w-3.5 h-3.5 text-blue-400" />
                <span>Task Brief Files ({selectedDetailItem.attachments?.filter((a: any) => a.uploader?.role !== 'EMPLOYEE').length || 0})</span>
              </span>

              {(!selectedDetailItem.attachments || selectedDetailItem.attachments.filter((a: any) => a.uploader?.role !== 'EMPLOYEE').length === 0) ? (
                <div className="text-xs text-gray-500 italic py-1">No brief files attached when task was created.</div>
              ) : (
                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                  {selectedDetailItem.attachments
                    .filter((a: any) => a.uploader?.role !== 'EMPLOYEE')
                    .map((att: any, idx: number) => {
                      const fullUrl = resolveFileUrl(att.fileUrl);
                      const isImg = att.mimeType?.startsWith('image/') || att.attachmentType === 'IMAGE';
                      const isAudio = att.mimeType?.startsWith('audio/') || att.attachmentType === 'AUDIO' || att.fileName?.match(/\.(mp3|wav|ogg|m4a)$/i);
                      const isPdfDoc = att.mimeType?.includes('pdf') || att.fileName?.match(/\.(pdf|docx?|xlsx?|txt)$/i);

                      return (
                        <div
                          key={idx}
                          className="p-3 rounded-lg bg-gray-900 border border-gray-800 flex flex-col gap-2"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5 overflow-hidden">
                              {isImg ? (
                                <ImageIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                              ) : isAudio ? (
                                <Music className="w-4 h-4 text-pink-400 shrink-0" />
                              ) : isPdfDoc ? (
                                <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                              ) : (
                                <File className="w-4 h-4 text-gray-400 shrink-0" />
                              )}
                              <div className="truncate">
                                <span className="text-xs text-gray-200 font-medium truncate block">
                                  {att.fileName}
                                </span>
                                <span className="text-[10px] text-gray-500">
                                  {att.fileSize ? `${Math.round(att.fileSize / 1024)} KB` : 'Brief file'}
                                  {att.uploader && ` • Uploaded by ${att.uploader.firstName} (${att.uploader.role})`}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => triggerFileDownload(fullUrl, att.fileName, att.storageKey)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 text-xs font-semibold transition-colors shrink-0"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Download</span>
                            </button>
                          </div>

                          {isAudio && (
                            <div className="pt-1">
                              <audio controls className="w-full h-8" src={fullUrl} />
                            </div>
                          )}

                          {isImg && (
                            <div className="mt-1 max-h-48 rounded overflow-hidden border border-gray-800 bg-black/40 flex items-center justify-center">
                              <img
                                src={fullUrl}
                                alt={att.fileName}
                                className="max-h-48 object-contain"
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </div>

            {/* 2. Employee Submitted Deliverables */}
            <div className="space-y-2.5 p-3.5 rounded-lg bg-emerald-950/20 border border-emerald-800/30">
              <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Employee Submitted Deliverables & Proof ({selectedDetailItem.attachments?.filter((a: any) => a.uploader?.role === 'EMPLOYEE').length || 0})</span>
              </span>

              {(!selectedDetailItem.attachments || selectedDetailItem.attachments.filter((a: any) => a.uploader?.role === 'EMPLOYEE').length === 0) ? (
                <div className="text-xs text-gray-500 italic py-1">No deliverables submitted by the employee yet.</div>
              ) : (
                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                  {selectedDetailItem.attachments
                    .filter((a: any) => a.uploader?.role === 'EMPLOYEE')
                    .map((att: any, idx: number) => {
                      const fullUrl = resolveFileUrl(att.fileUrl);
                      const isImg = att.mimeType?.startsWith('image/') || att.attachmentType === 'IMAGE';
                      const isAudio = att.mimeType?.startsWith('audio/') || att.attachmentType === 'AUDIO' || att.fileName?.match(/\.(mp3|wav|ogg|m4a)$/i);
                      const isPdfDoc = att.mimeType?.includes('pdf') || att.fileName?.match(/\.(pdf|docx?|xlsx?|txt)$/i);

                      return (
                        <div
                          key={idx}
                          className="p-3 rounded-lg bg-gray-900/90 border border-emerald-900/40 flex flex-col gap-2"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5 overflow-hidden">
                              {isImg ? (
                                <ImageIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                              ) : isAudio ? (
                                <Music className="w-4 h-4 text-pink-400 shrink-0" />
                              ) : isPdfDoc ? (
                                <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                              ) : (
                                <File className="w-4 h-4 text-gray-400 shrink-0" />
                              )}
                              <div className="truncate">
                                <span className="text-xs text-gray-200 font-medium truncate block">
                                  {att.fileName}
                                </span>
                                <span className="text-[10px] text-emerald-400/80">
                                  {att.fileSize ? `${Math.round(att.fileSize / 1024)} KB` : 'Deliverable'}
                                  {att.uploader && ` • Submitted by ${att.uploader.firstName} ${att.uploader.lastName}`}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => triggerFileDownload(fullUrl, att.fileName, att.storageKey)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 text-xs font-semibold transition-colors shrink-0"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Download</span>
                            </button>
                          </div>

                          {isAudio && (
                            <div className="pt-1">
                              <audio controls className="w-full h-8" src={fullUrl} />
                            </div>
                          )}

                          {isImg && (
                            <div className="mt-1 max-h-48 rounded overflow-hidden border border-gray-800 bg-black/40 flex items-center justify-center">
                              <img
                                src={fullUrl}
                                alt={att.fileName}
                                className="max-h-48 object-contain"
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </div>

            {/* Live Notes & Comments Feed */}
            <div className="space-y-3 p-3.5 rounded-lg bg-gray-950/80 border border-gray-800">
              <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-pink-400" />
                <span>Notes & Feedback Thread ({detailComments.length})</span>
              </span>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {detailComments.length === 0 ? (
                  <div className="text-xs text-gray-500 italic py-2">No comments or activity yet.</div>
                ) : (
                  detailComments.map((comment) => (
                    <div key={comment.id} className="p-2.5 rounded-lg bg-gray-900 border border-gray-800/80 text-xs space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-gray-200">
                          {comment.author?.firstName} {comment.author?.lastName}
                          <span className="text-gray-500 ml-1.5 font-normal">({comment.author?.role})</span>
                        </span>
                        <span className="text-gray-500">{formatDate(comment.createdAt)}</span>
                      </div>
                      <p className="text-gray-300 whitespace-pre-wrap">{comment.content}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Add Comment Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newComment.trim() || !selectedDetailItem) return;
                  addCommentMutation.mutate({ workItemId: selectedDetailItem.id, content: newComment });
                }}
                className="flex gap-2 pt-1"
              >
                <input
                  type="text"
                  placeholder="Post a manager note or feedback..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="flex-1 bg-gray-900 border border-gray-800 rounded-lg px-3 py-1.5 text-xs text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
                <Button type="submit" size="sm" disabled={!newComment.trim() || addCommentMutation.isPending}>
                  Post Note
                </Button>
              </form>
            </div>

            <div className="flex justify-end pt-2 border-t border-gray-800">
              <Button variant="outline" onClick={() => setSelectedDetailItem(null)}>
                Close Details
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Tailored Modal for Work Item Creation & Assignment */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h2 className="text-base font-bold text-gray-100">
                {editingItem ? 'Edit Work Item' : 'Assign Work Item'}
              </h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-400 mb-1 block">Work Item Type</label>
                  <select
                    value={type}
                    onChange={(e) => handleTypeChange(e.target.value as WorkItemType)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg p-2 text-gray-100 focus:outline-none focus:border-blue-500"
                  >
                    <option value={WorkItemType.TASK}>Development Task</option>
                    <option value={WorkItemType.CALL_TASK}>Telecaller Task</option>
                    <option value={WorkItemType.CONTENT_POST}>Social Media Post</option>
                    <option value={WorkItemType.DESIGN_REQUEST}>Design Request</option>
                  </select>
                </div>

                <div>
                  <label className="text-gray-400 mb-1 block">Department</label>
                  <select
                    value={departmentId}
                    onChange={(e) => setDepartmentId(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg p-2 text-gray-100 focus:outline-none focus:border-blue-500"
                    required
                  >
                    <option value="" disabled>Select Department</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-gray-400 mb-1 block">Task Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg p-2 text-gray-100 focus:outline-none focus:border-blue-500"
                  placeholder="Task title or summary"
                  required
                />
              </div>

              <div>
                <label className="text-gray-400 mb-1 block">Instructions & Brief</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg p-2 text-gray-100 focus:outline-none focus:border-blue-500"
                  placeholder="Provide instructions, requirements, or meeting notes..."
                />
              </div>

              {/* Dynamic Role-specific Form Blocks */}
              {type === WorkItemType.CALL_TASK && (
                <div className="grid grid-cols-2 gap-3 p-3 bg-gray-950/60 rounded-lg border border-cyan-500/20">
                  <div>
                    <label className="text-cyan-400 mb-1 block font-medium">Contact Name</label>
                    <input
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="w-full bg-gray-900 border border-gray-800 rounded-lg p-2 text-gray-100 focus:outline-none focus:border-cyan-500"
                      placeholder="e.g. Ramesh Kumar"
                    />
                  </div>
                  <div>
                    <label className="text-cyan-400 mb-1 block font-medium">Phone Number</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-gray-900 border border-gray-800 rounded-lg p-2 text-gray-100 focus:outline-none focus:border-cyan-500"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-cyan-400 mb-1 block font-medium">Call Objective / Purpose</label>
                    <input
                      type="text"
                      value={callPurpose}
                      onChange={(e) => setCallPurpose(e.target.value)}
                      className="w-full bg-gray-900 border border-gray-800 rounded-lg p-2 text-gray-100 focus:outline-none focus:border-cyan-500"
                      placeholder="e.g. Website development demo pitch"
                    />
                  </div>
                </div>
              )}

              {type === WorkItemType.CONTENT_POST && (
                <div className="p-3 bg-gray-950/60 rounded-lg border border-pink-500/20">
                  <label className="text-pink-400 mb-1 block font-medium">Social Media Platform</label>
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-800 rounded-lg p-2 text-gray-100 focus:outline-none focus:border-pink-500"
                  >
                    <option value="Instagram">Instagram</option>
                    <option value="Facebook">Facebook</option>
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="Twitter">Twitter / X</option>
                    <option value="YouTube">YouTube</option>
                  </select>
                </div>
              )}

              {type === WorkItemType.DESIGN_REQUEST && (
                <div className="p-3 bg-gray-950/60 rounded-lg border border-amber-500/20">
                  <label className="text-amber-400 mb-1 block font-medium">Requested By / Department</label>
                  <input
                    type="text"
                    value={requestedBy}
                    onChange={(e) => setRequestedBy(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-800 rounded-lg p-2 text-gray-100 focus:outline-none focus:border-amber-500"
                    placeholder="e.g. Digital Marketing / Social Team"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-400 mb-1 block">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg p-2 text-gray-100 focus:outline-none focus:border-blue-500"
                  >
                    <option value={TaskPriority.LOW}>Low</option>
                    <option value={TaskPriority.MEDIUM}>Medium</option>
                    <option value={TaskPriority.HIGH}>High</option>
                    <option value={TaskPriority.URGENT}>Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="text-gray-400 mb-1 block">Initial Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as WorkItemStatus)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg p-2 text-gray-100 focus:outline-none focus:border-blue-500"
                  >
                    {VALID_STATUSES_PER_TYPE[type]?.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-400 mb-1 block">Assign Employee</label>
                  <select
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg p-2 text-gray-100 focus:outline-none focus:border-blue-500"
                  >
                    <option value="">Unassigned</option>
                    {deptEmployees.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.firstName} {e.lastName} ({e.jobRole || e.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-gray-400 mb-1 block">Linked Project</label>
                  <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg p-2 text-gray-100 focus:outline-none focus:border-blue-500"
                  >
                    <option value="">No Project (General Task)</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-gray-400 mb-1 block">Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg p-2 text-gray-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Attachments Section */}
              <div className="p-3 bg-gray-950/80 rounded-lg border border-gray-800 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-gray-300 font-semibold flex items-center gap-1.5">
                    <Paperclip className="w-3.5 h-3.5 text-blue-400" />
                    <span>Attach Files (PDF, Image, Doc, Sounds/Audio, Video)</span>
                  </label>
                  <label className="cursor-pointer px-2.5 py-1 rounded bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 text-xs font-semibold flex items-center gap-1 transition-colors">
                    {isUploading ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-3 h-3" />
                        <span>Upload Files</span>
                      </>
                    )}
                    <input
                      type="file"
                      multiple
                      className="hidden"
                      onChange={handleFileUpload}
                      disabled={isUploading}
                    />
                  </label>
                </div>

                {attachments.length > 0 && (
                  <div className="space-y-1.5 pt-1 max-h-40 overflow-y-auto">
                    {attachments.map((att, idx) => {
                      const fullUrl = resolveFileUrl(att.fileUrl);
                      const isImg = att.mimeType?.startsWith('image/') || att.attachmentType === 'IMAGE';
                      const isAudio = att.mimeType?.startsWith('audio/') || att.attachmentType === 'AUDIO' || att.fileName?.match(/\.(mp3|wav|ogg|m4a)$/i);
                      const isPdfDoc = att.mimeType?.includes('pdf') || att.fileName?.match(/\.(pdf|docx?|xlsx?|txt)$/i);

                      return (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-2 rounded-lg bg-gray-900/80 border border-gray-800 text-xs"
                        >
                          <div className="flex items-center gap-2 overflow-hidden">
                            {isImg ? (
                              <ImageIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                            ) : isAudio ? (
                              <Music className="w-4 h-4 text-pink-400 shrink-0" />
                            ) : isPdfDoc ? (
                              <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                            ) : (
                              <File className="w-4 h-4 text-gray-400 shrink-0" />
                            )}
                            <div className="truncate">
                              <span className="text-gray-200 font-medium truncate block">
                                {att.fileName}
                              </span>
                              <span className="text-[10px] text-gray-500">
                                {att.fileSize ? `${Math.round(att.fileSize / 1024)} KB` : 'Uploaded'}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {isAudio && (
                              <audio controls className="h-6 w-28" src={fullUrl} />
                            )}
                            <button
                              type="button"
                              onClick={() => removeAttachment(idx)}
                              className="text-gray-400 hover:text-rose-400 p-1 rounded hover:bg-gray-800 transition-colors"
                              title="Remove file"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-800">
                <Button type="button" variant="outline" onClick={closeModal}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={createMutation.isPending || updateMutation.isPending}>
                  {editingItem ? 'Save Changes' : 'Create & Assign'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
