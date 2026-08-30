'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient, uploadFile, triggerFileDownload } from '../../../lib/api-client';
import { useAuth } from '../../../providers/AuthProvider';
import {
  IWorkItem,
  WorkItemType,
  WorkItemStatus,
  IWorkItemComment,
  EmployeeRole,
  ROLE_LABELS,
  VALID_STATUSES_PER_TYPE,
} from '@arohon/shared';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import {
  MessageSquare,
  CheckSquare,
  Clock,
  Filter,
  Send,
  X,
  Phone,
  Share2,
  Palette,
  Code,
  CheckCircle2,
  Paperclip,
  Upload,
  FileText,
  Music,
  Film,
  Image as ImageIcon,
  File,
  Download,
  ExternalLink,
  Loader2,
  Eye,
  Calendar,
  User,
  Folder,
  Copy,
  Check,
  Briefcase,
} from 'lucide-react';
import { formatDate, resolveFileUrl } from '../../../lib/utils';

export default function MyTasksPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Selected item for details & comments modal/drawer
  const [selectedItem, setSelectedItem] = useState<IWorkItem | null>(null);
  const [newComment, setNewComment] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [isUploadingDeliverable, setIsUploadingDeliverable] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedItem(null);
      }
    };
    if (selectedItem) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [selectedItem]);

  // Queries
  const { data: workItems = [], isLoading } = useQuery<IWorkItem[]>({
    queryKey: ['work-items', 'my-work', filterStatus],
    queryFn: () => {
      const url = filterStatus !== 'ALL' ? `/work-items?status=${filterStatus}` : '/work-items';
      return apiClient<IWorkItem[]>(url);
    },
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
  });

  // Real-time live query for selected item (auto-polls every 3s so files/status sync instantly)
  const { data: liveWorkItem } = useQuery<IWorkItem>({
    queryKey: ['work-item-detail', selectedItem?.id],
    queryFn: () => apiClient<IWorkItem>(`/work-items/${selectedItem?.id}`),
    enabled: !!selectedItem?.id,
    refetchInterval: 3000,
  });

  const activeItem = liveWorkItem || selectedItem;

  // Real-time live comments for selected item (auto-polls every 3s so new messages appear without reload)
  const { data: comments = [], isLoading: isCommentsLoading } = useQuery<IWorkItemComment[]>({
    queryKey: ['work-items', selectedItem?.id, 'comments'],
    queryFn: () => apiClient<IWorkItemComment[]>(`/work-items/${selectedItem?.id}/comments`),
    enabled: !!selectedItem?.id,
    refetchInterval: 3000,
  });

  // Mutations
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status, callNotes }: { id: string; status: WorkItemStatus; callNotes?: string }) =>
      apiClient<IWorkItem>(`/work-items/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, callNotes }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['work-items'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      if (selectedItem?.id) {
        queryClient.invalidateQueries({ queryKey: ['work-item-detail', selectedItem.id] });
      }
    },
  });

  const addCommentMutation = useMutation({
    mutationFn: ({ workItemId, content }: { workItemId: string; content: string }) =>
      apiClient<IWorkItemComment>(`/work-items/${workItemId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['work-items', selectedItem?.id, 'comments'] });
      queryClient.invalidateQueries({ queryKey: ['work-items'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      if (selectedItem?.id) {
        queryClient.invalidateQueries({ queryKey: ['work-item-detail', selectedItem.id] });
      }
      setNewComment('');
      setCommentError(null);
    },
    onError: (err: any) => setCommentError(err.message || 'Failed to post note'),
  });

  const handleDeliverableUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedItem) return;
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingDeliverable(true);
    setCommentError(null);

    for (let i = 0; i < files.length; i++) {
      try {
        const uploadedFile = await uploadFile(files[i]);

        await apiClient(`/work-items/${selectedItem.id}/attachments`, {
          method: 'POST',
          body: JSON.stringify({
            fileName: uploadedFile.fileName || files[i].name,
            fileSize: uploadedFile.fileSize || files[i].size,
            mimeType: uploadedFile.mimeType || files[i].type,
            fileUrl: uploadedFile.fileUrl,
            storageKey: uploadedFile.storageKey || uploadedFile.fileName,
            attachmentType: files[i].type.startsWith('image/')
              ? 'IMAGE'
              : files[i].type.startsWith('audio/')
              ? 'AUDIO'
              : 'DOCUMENT',
          }),
        });
      } catch (err: any) {
        setCommentError(err.message || 'Failed to upload deliverable file');
      }
    }

    setIsUploadingDeliverable(false);
    queryClient.invalidateQueries({ queryKey: ['work-items'] });
    queryClient.invalidateQueries({ queryKey: ['work-item-detail', selectedItem.id] });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    e.target.value = '';
  };

  const isTelecaller = user?.jobRole === EmployeeRole.TELECALLER;
  const isSocialMedia = user?.jobRole === EmployeeRole.SOCIAL_MEDIA_HANDLER;
  const isDesigner = user?.jobRole === EmployeeRole.GRAPHICS_DESIGNER;
  const isDeveloper = !isTelecaller && !isSocialMedia && !isDesigner;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Workspace Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-950/40 via-indigo-950/30 to-slate-900/40 border border-blue-500/20 p-6 backdrop-blur-xl shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/15 text-blue-400 border border-blue-500/30">
              {user?.jobRole ? `👨‍💻 ${ROLE_LABELS[user.jobRole]}` : 'Specialist Workspace'}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-gray-100 tracking-tight">My Workspace & Deliverables</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Track your assigned deliverables, upload proof of work, log call notes, and review manager feedback.
          </p>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2 bg-gray-900/90 border border-gray-800 p-1.5 rounded-xl shrink-0">
          <Filter className="w-4 h-4 text-gray-400 ml-1.5" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-transparent border-0 text-xs text-gray-200 font-semibold focus:outline-none pr-2 cursor-pointer"
          >
            <option value="ALL" className="bg-gray-900 text-gray-200">All Assigned Work</option>
            {isTelecaller ? (
              <>
                <option value={WorkItemStatus.NOT_CALLED} className="bg-gray-900 text-gray-200">Not Called</option>
                <option value={WorkItemStatus.CALLED} className="bg-gray-900 text-gray-200">Called</option>
                <option value={WorkItemStatus.FOLLOW_UP_NEEDED} className="bg-gray-900 text-gray-200">Follow-up Needed</option>
                <option value={WorkItemStatus.CLOSED} className="bg-gray-900 text-gray-200">Closed</option>
              </>
            ) : isSocialMedia ? (
              <>
                <option value={WorkItemStatus.DRAFT} className="bg-gray-900 text-gray-200">Drafts</option>
                <option value={WorkItemStatus.SCHEDULED} className="bg-gray-900 text-gray-200">Scheduled</option>
                <option value={WorkItemStatus.POSTED} className="bg-gray-900 text-gray-200">Posted</option>
              </>
            ) : isDesigner ? (
              <>
                <option value={WorkItemStatus.REQUESTED} className="bg-gray-900 text-gray-200">Requested</option>
                <option value={WorkItemStatus.IN_PROGRESS} className="bg-gray-900 text-gray-200">In Progress</option>
                <option value={WorkItemStatus.IN_REVIEW} className="bg-gray-900 text-gray-200">In Review</option>
                <option value={WorkItemStatus.APPROVED} className="bg-gray-900 text-gray-200">Approved</option>
              </>
            ) : (
              <>
                <option value={WorkItemStatus.TODO} className="bg-gray-900 text-gray-200">To Do</option>
                <option value={WorkItemStatus.IN_PROGRESS} className="bg-gray-900 text-gray-200">In Progress</option>
                <option value={WorkItemStatus.IN_REVIEW} className="bg-gray-900 text-gray-200">In Review</option>
                <option value={WorkItemStatus.COMPLETED} className="bg-gray-900 text-gray-200">Completed</option>
              </>
            )}
          </select>
        </div>
      </div>

      {/* Role-tailored Workspace Cards / Metric Banners */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {isTelecaller && (
          <>
            <div className="glass-card card-glow-cyan rounded-2xl p-5 border border-cyan-500/20 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-cyan-600/15 border border-cyan-500/30 text-cyan-400 flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-extrabold text-gray-100 tracking-tight">
                  {workItems.filter((i) => i.status === WorkItemStatus.NOT_CALLED).length}
                </div>
                <div className="text-xs text-gray-400 font-medium">Pending Calls in Queue</div>
              </div>
            </div>
            <div className="glass-card card-glow-blue rounded-2xl p-5 border border-blue-500/20 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-blue-600/15 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
                <CheckSquare className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-extrabold text-gray-100 tracking-tight">
                  {workItems.filter((i) => i.status === WorkItemStatus.CALLED).length}
                </div>
                <div className="text-xs text-gray-400 font-medium">Calls Completed Today</div>
              </div>
            </div>
            <div className="glass-card card-glow-amber rounded-2xl p-5 border border-amber-500/20 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-amber-600/15 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-extrabold text-gray-100 tracking-tight">
                  {workItems.filter((i) => i.status === WorkItemStatus.FOLLOW_UP_NEEDED).length}
                </div>
                <div className="text-xs text-gray-400 font-medium">Follow-ups Scheduled</div>
              </div>
            </div>
          </>
        )}

        {isSocialMedia && (
          <>
            <div className="glass-card card-glow-purple rounded-2xl p-5 border border-purple-500/20 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-purple-600/15 border border-purple-500/30 text-purple-400 flex items-center justify-center shrink-0">
                <Share2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-extrabold text-gray-100 tracking-tight">
                  {workItems.filter((i) => i.status === WorkItemStatus.SCHEDULED).length}
                </div>
                <div className="text-xs text-gray-400 font-medium">Scheduled for Publishing</div>
              </div>
            </div>
            <div className="glass-card card-glow-amber rounded-2xl p-5 border border-amber-500/20 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-amber-600/15 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-extrabold text-gray-100 tracking-tight">
                  {workItems.filter((i) => i.status === WorkItemStatus.DRAFT).length}
                </div>
                <div className="text-xs text-gray-400 font-medium">Drafts Pending Copy</div>
              </div>
            </div>
            <div className="glass-card card-glow-emerald rounded-2xl p-5 border border-emerald-500/20 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-emerald-600/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-extrabold text-emerald-400 tracking-tight">
                  {workItems.filter((i) => i.status === WorkItemStatus.POSTED).length}
                </div>
                <div className="text-xs text-gray-400 font-medium">Live Published Posts</div>
              </div>
            </div>
          </>
        )}

        {isDesigner && (
          <>
            <div className="glass-card card-glow-amber rounded-2xl p-5 border border-amber-500/20 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-amber-600/15 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
                <Palette className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-extrabold text-gray-100 tracking-tight">
                  {workItems.filter((i) => i.status === WorkItemStatus.IN_PROGRESS).length}
                </div>
                <div className="text-xs text-gray-400 font-medium">Active Design Briefs</div>
              </div>
            </div>
            <div className="glass-card card-glow-blue rounded-2xl p-5 border border-blue-500/20 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-blue-600/15 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-extrabold text-gray-100 tracking-tight">
                  {workItems.filter((i) => i.status === WorkItemStatus.IN_REVIEW).length}
                </div>
                <div className="text-xs text-gray-400 font-medium">In Review with Requester</div>
              </div>
            </div>
            <div className="glass-card card-glow-emerald rounded-2xl p-5 border border-emerald-500/20 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-emerald-600/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-extrabold text-emerald-400 tracking-tight">
                  {workItems.filter((i) => i.status === WorkItemStatus.APPROVED).length}
                </div>
                <div className="text-xs text-gray-400 font-medium">Approved Deliverables</div>
              </div>
            </div>
          </>
        )}

        {isDeveloper && (
          <>
            <div className="glass-card card-glow-blue rounded-2xl p-5 border border-blue-500/20 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-blue-600/15 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
                <Code className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-extrabold text-gray-100 tracking-tight">
                  {workItems.filter((i) => i.status === WorkItemStatus.IN_PROGRESS).length}
                </div>
                <div className="text-xs text-gray-400 font-medium">Active Development Tasks</div>
              </div>
            </div>
            <div className="glass-card card-glow-amber rounded-2xl p-5 border border-amber-500/20 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-amber-600/15 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-extrabold text-gray-100 tracking-tight">
                  {workItems.filter((i) => i.status === WorkItemStatus.IN_REVIEW).length}
                </div>
                <div className="text-xs text-gray-400 font-medium">Code Reviews Pending</div>
              </div>
            </div>
            <div className="glass-card card-glow-emerald rounded-2xl p-5 border border-emerald-500/20 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-emerald-600/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-extrabold text-emerald-400 tracking-tight">
                  {workItems.filter((i) => i.status === WorkItemStatus.COMPLETED).length}
                </div>
                <div className="text-xs text-gray-400 font-medium">Completed & Deployed</div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Main Workspace Interactive Table */}
      <Card className="bg-gray-900/60 border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-300">
            <thead className="bg-gray-950/80 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-800">
              <tr>
                {isTelecaller ? (
                  <>
                    <th className="px-4 py-3.5">Lead / Contact</th>
                    <th className="px-4 py-3.5">Phone Number</th>
                    <th className="px-4 py-3.5">Call Objective / Purpose</th>
                    <th className="px-4 py-3.5">Follow-up Date</th>
                    <th className="px-4 py-3.5">Call Outcome Status</th>
                    <th className="px-4 py-3.5 text-right">Details & Notes</th>
                  </>
                ) : isSocialMedia ? (
                  <>
                    <th className="px-4 py-3.5">Post Title & Copy</th>
                    <th className="px-4 py-3.5">Platform</th>
                    <th className="px-4 py-3.5">Scheduled Date</th>
                    <th className="px-4 py-3.5">Publish Status</th>
                    <th className="px-4 py-3.5 text-right">Details & Notes</th>
                  </>
                ) : isDesigner ? (
                  <>
                    <th className="px-4 py-3.5">Design Request & Brief</th>
                    <th className="px-4 py-3.5">Requested By</th>
                    <th className="px-4 py-3.5">Linked Project</th>
                    <th className="px-4 py-3.5">Due Date</th>
                    <th className="px-4 py-3.5">Design Status</th>
                    <th className="px-4 py-3.5 text-right">Details & Notes</th>
                  </>
                ) : (
                  <>
                    <th className="px-4 py-3.5">Task Name & Details</th>
                    <th className="px-4 py-3.5">Project</th>
                    <th className="px-4 py-3.5">Priority</th>
                    <th className="px-4 py-3.5">Due Date</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Details & Notes</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60 text-gray-300">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400">Loading your work items...</td>
                </tr>
              ) : workItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                    🎉 You have no work items assigned in this status view!
                  </td>
                </tr>
              ) : (
                workItems.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-900/40 transition-colors">
                    {/* Telecaller Columns */}
                    {isTelecaller && (
                      <>
                        <td className="px-4 py-3">
                          <div
                            onClick={() => setSelectedItem(item)}
                            className="font-semibold text-gray-100 cursor-pointer hover:text-cyan-400 transition-colors"
                          >
                            {item.contactName || item.title}
                          </div>
                          {item.description && (
                            <div className="text-gray-400 text-[11px] mt-0.5 truncate max-w-xs">{item.description}</div>
                          )}
                          {item.attachments && item.attachments.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1 mt-1.5">
                              {item.attachments.map((att: any) => (
                                <button
                                  key={att.id || att.fileUrl}
                                  type="button"
                                  onClick={() => setSelectedItem(item)}
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/20 transition-colors"
                                >
                                  <Paperclip className="w-2.5 h-2.5" />
                                  <span className="max-w-[100px] truncate">{att.fileName}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono text-cyan-400 text-xs">
                          {item.phone || '—'}
                        </td>
                        <td className="px-4 py-3 text-gray-300">
                          {item.callPurpose || item.description || 'General Inquiry'}
                        </td>
                        <td className="px-4 py-3 text-gray-400">
                          {item.dueDate ? formatDate(item.dueDate) : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={item.status}
                            onChange={(e) =>
                              updateStatusMutation.mutate({
                                id: item.id,
                                status: e.target.value as WorkItemStatus,
                              })
                            }
                            className="bg-gray-950 border border-gray-800 rounded px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-cyan-500 font-medium"
                          >
                            <option value={WorkItemStatus.NOT_CALLED}>Not Called</option>
                            <option value={WorkItemStatus.CALLED}>Called</option>
                            <option value={WorkItemStatus.FOLLOW_UP_NEEDED}>Follow-up Needed</option>
                            <option value={WorkItemStatus.CLOSED}>Closed</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => setSelectedItem(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/25 transition-colors text-xs font-semibold"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Brief ({item.attachments?.length || 0} Files)</span>
                          </button>
                        </td>
                      </>
                    )}

                    {/* Social Media Columns */}
                    {isSocialMedia && (
                      <>
                        <td className="px-4 py-3">
                          <div
                            onClick={() => setSelectedItem(item)}
                            className="font-semibold text-gray-100 cursor-pointer hover:text-pink-400 transition-colors"
                          >
                            {item.title}
                          </div>
                          {item.description && (
                            <div className="text-gray-400 text-[11px] mt-0.5 truncate max-w-xs">{item.description}</div>
                          )}
                          {item.attachments && item.attachments.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1 mt-1.5">
                              {item.attachments.map((att: any) => (
                                <button
                                  key={att.id || att.fileUrl}
                                  type="button"
                                  onClick={() => setSelectedItem(item)}
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-pink-500/10 text-pink-400 border border-pink-500/20 hover:bg-pink-500/20 transition-colors"
                                >
                                  <Paperclip className="w-2.5 h-2.5" />
                                  <span className="max-w-[100px] truncate">{att.fileName}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-pink-500/15 text-pink-400 border border-pink-500/25">
                            {item.platform || 'Instagram'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-400">
                          {item.dueDate ? formatDate(item.dueDate) : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={item.status}
                            onChange={(e) =>
                              updateStatusMutation.mutate({
                                id: item.id,
                                status: e.target.value as WorkItemStatus,
                              })
                            }
                            className="bg-gray-950 border border-gray-800 rounded px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-pink-500 font-medium"
                          >
                            <option value={WorkItemStatus.DRAFT}>Draft</option>
                            <option value={WorkItemStatus.SCHEDULED}>Scheduled</option>
                            <option value={WorkItemStatus.POSTED}>Posted</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => setSelectedItem(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-pink-500/15 text-pink-400 border border-pink-500/30 hover:bg-pink-500/25 transition-colors text-xs font-semibold"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Brief ({item.attachments?.length || 0} Files)</span>
                          </button>
                        </td>
                      </>
                    )}

                    {/* Graphics Designer Columns */}
                    {isDesigner && (
                      <>
                        <td className="px-4 py-3">
                          <div
                            onClick={() => setSelectedItem(item)}
                            className="font-semibold text-gray-100 cursor-pointer hover:text-amber-400 transition-colors"
                          >
                            {item.title}
                          </div>
                          {item.description && (
                            <div className="text-gray-400 text-[11px] mt-0.5 truncate max-w-xs">{item.description}</div>
                          )}
                          {item.attachments && item.attachments.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1 mt-1.5">
                              {item.attachments.map((att: any) => (
                                <button
                                  key={att.id || att.fileUrl}
                                  type="button"
                                  onClick={() => setSelectedItem(item)}
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20 transition-colors"
                                >
                                  <Paperclip className="w-2.5 h-2.5" />
                                  <span className="max-w-[100px] truncate">{att.fileName}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 font-medium text-amber-300">
                          {item.requestedBy || 'Marketing Team'}
                        </td>
                        <td className="px-4 py-3 text-gray-400">
                          {item.project?.title || '—'}
                        </td>
                        <td className="px-4 py-3 text-gray-400">
                          {item.dueDate ? formatDate(item.dueDate) : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={item.status}
                            onChange={(e) =>
                              updateStatusMutation.mutate({
                                id: item.id,
                                status: e.target.value as WorkItemStatus,
                              })
                            }
                            className="bg-gray-950 border border-gray-800 rounded px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-amber-500 font-medium"
                          >
                            <option value={WorkItemStatus.REQUESTED}>Requested</option>
                            <option value={WorkItemStatus.IN_PROGRESS}>In Progress</option>
                            <option value={WorkItemStatus.IN_REVIEW}>In Review</option>
                            <option value={WorkItemStatus.APPROVED}>Approved</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => setSelectedItem(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500/25 transition-colors text-xs font-semibold"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Brief ({item.attachments?.length || 0} Files)</span>
                          </button>
                        </td>
                      </>
                    )}

                    {/* Developer Columns */}
                    {isDeveloper && (
                      <>
                        <td className="px-4 py-3">
                          <div
                            onClick={() => setSelectedItem(item)}
                            className="font-semibold text-gray-100 cursor-pointer hover:text-blue-400 transition-colors"
                          >
                            {item.title}
                          </div>
                          {item.description && (
                            <div className="text-gray-400 text-[11px] mt-0.5 max-w-sm truncate">{item.description}</div>
                          )}
                          {item.attachments && item.attachments.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1 mt-1.5">
                              {item.attachments.map((att: any) => (
                                <button
                                  key={att.id || att.fileUrl}
                                  type="button"
                                  onClick={() => setSelectedItem(item)}
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-colors"
                                >
                                  <Paperclip className="w-2.5 h-2.5" />
                                  <span className="max-w-[100px] truncate">{att.fileName}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-gray-400 font-medium">
                          {item.project?.title || 'General Tasks'}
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
                          <select
                            value={item.status}
                            onChange={(e) =>
                              updateStatusMutation.mutate({
                                id: item.id,
                                status: e.target.value as WorkItemStatus,
                              })
                            }
                            className="bg-gray-950 border border-gray-800 rounded px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-blue-500 font-medium"
                          >
                            <option value={WorkItemStatus.TODO}>To Do</option>
                            <option value={WorkItemStatus.IN_PROGRESS}>In Progress</option>
                            <option value={WorkItemStatus.IN_REVIEW}>In Review</option>
                            <option value={WorkItemStatus.COMPLETED}>Completed</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => setSelectedItem(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30 hover:bg-blue-600/30 transition-colors text-xs font-semibold"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Brief ({item.attachments?.length || 0} Files)</span>
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Work Item Details & Work Brief (Full-Screen Studio Workspace) */}
      {mounted && activeItem && createPortal(
        <div 
          className="fixed inset-0 z-[99999] w-screen h-screen min-h-screen bg-gradient-to-b from-gray-900 via-gray-900/98 to-gray-950 flex flex-col overflow-hidden animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          {/* Top Accent Gradient Bar */}
          <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-blue-500 to-indigo-500 shrink-0" />

          {/* Pinned Modal Header - Permanently visible cross icon & metadata */}
          <div className="sticky top-0 z-20 bg-gray-900/95 backdrop-blur-xl px-6 sm:px-10 py-4 border-b border-gray-800 flex items-center justify-between gap-4 shrink-0">
            <div className="space-y-1.5 max-w-[85%]">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="text-[10px] font-extrabold text-blue-400 tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20">
                  {activeItem.type}
                </span>

                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide ${
                  activeItem.priority === 'URGENT' ? 'bg-rose-500/15 text-rose-300 border border-rose-500/40 shadow-sm shadow-rose-500/10' :
                  activeItem.priority === 'HIGH' ? 'bg-amber-500/15 text-amber-300 border border-amber-500/40 shadow-sm shadow-amber-500/10' :
                  activeItem.priority === 'MEDIUM' ? 'bg-blue-500/15 text-blue-300 border border-blue-500/40' :
                  'bg-gray-800/80 text-gray-400 border border-gray-700'
                }`}>
                  {activeItem.priority === 'URGENT' && <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />}
                  {activeItem.priority === 'HIGH' && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
                  <span>{activeItem.priority} PRIORITY</span>
                </span>

                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-gray-800/90 text-gray-200 border border-gray-700/80 tracking-wide">
                  {activeItem.status}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight leading-snug break-words" title={activeItem.title}>
                {activeItem.title}
              </h2>
            </div>

            <button
              onClick={() => setSelectedItem(null)}
              className="text-gray-400 hover:text-white p-3 rounded-xl bg-gray-800/90 hover:bg-gray-700 border border-gray-700 hover:border-gray-500 transition-all shrink-0 shadow-sm cursor-pointer"
              title="Close Fullscreen (Esc)"
              aria-label="Close Work Brief"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Scrollable Full-Screen Studio Content Body */}
          <div className="p-6 sm:p-10 overflow-y-auto flex-1 min-h-0 space-y-8 max-w-7xl mx-auto w-full">
            {/* Top Quick Metadata Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-gray-950/70 border border-gray-800/80 hover:border-gray-700/80 transition-colors flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0 mt-0.5">
                  <Folder className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider block">Department</span>
                  <span className="text-xs sm:text-sm text-gray-100 font-medium truncate block">
                    {activeItem.department?.name || 'Assigned Division'}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-gray-950/70 border border-gray-800/80 hover:border-gray-700/80 transition-colors flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider block">Project</span>
                  <span className="text-xs sm:text-sm text-gray-100 font-medium truncate block">
                    {activeItem.project?.title || 'Standalone Work'}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-gray-950/70 border border-gray-800/80 hover:border-gray-700/80 transition-colors flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
                  <Calendar className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider block">Due Date</span>
                  <span className="text-xs sm:text-sm text-gray-100 font-medium truncate block">
                    {activeItem.dueDate ? formatDate(activeItem.dueDate) : 'No due date'}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-gray-950/70 border border-gray-800/80 hover:border-gray-700/80 transition-colors flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider block">Assignee</span>
                  <span className="text-xs sm:text-sm text-gray-100 font-medium truncate block">
                    {user?.firstName} {user?.lastName} (You)
                  </span>
                </div>
              </div>
            </div>

            {/* Two-Column Studio Layout for Large Screens */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column (7 cols): Brief, Management Files, My Deliverables */}
              <div className="lg:col-span-7 space-y-6">
                {/* Description & Creative Brief Card */}
                <div className="rounded-2xl bg-gradient-to-b from-gray-950 to-gray-950/80 border border-gray-800/90 overflow-hidden shadow-lg">
                  <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 bg-gray-900/60 border-b border-gray-800/80">
                    <span className="text-xs sm:text-sm font-bold text-gray-200 uppercase tracking-wider flex items-center gap-2">
                      <span className="w-6 h-6 rounded-md bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                        <FileText className="w-3.5 h-3.5" />
                      </span>
                      Task Instructions & Creative Brief
                    </span>
                    {activeItem.description && (
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(activeItem.description || '');
                          setCopiedBrief(true);
                          setTimeout(() => setCopiedBrief(false), 2000);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800/70 hover:bg-gray-800 text-gray-300 hover:text-white text-xs font-semibold border border-gray-700/60 transition-colors cursor-pointer"
                      >
                        {copiedBrief ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-400 font-semibold">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-gray-400" />
                            <span>Copy Brief</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                  <div className="p-6 sm:p-7">
                    <p className="text-sm sm:text-base text-gray-100 whitespace-pre-wrap leading-7 select-text font-normal break-words">
                      {activeItem.description || 'No description provided for this work item.'}
                    </p>
                  </div>
                </div>

                {/* 1. Manager / Admin Task Brief Files */}
                <div className="rounded-2xl bg-gradient-to-b from-blue-950/10 to-gray-950/60 border border-blue-900/30 overflow-hidden shadow-md">
                  <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 bg-blue-950/30 border-b border-blue-900/30">
                    <span className="text-xs sm:text-sm font-bold text-blue-300 uppercase tracking-wider flex items-center gap-2">
                      <Paperclip className="w-4 h-4 text-blue-400" />
                      <span>Task Brief Attachments & Reference Assets</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      {activeItem.attachments?.filter((a: any) => a.uploader?.role !== 'EMPLOYEE' && a.uploaderId !== user?.id).length || 0} Files
                    </span>
                  </div>

                  <div className="p-5 sm:p-6">
                    {(!activeItem.attachments || activeItem.attachments.filter((a: any) => a.uploader?.role !== 'EMPLOYEE' && a.uploaderId !== user?.id).length === 0) ? (
                      <div className="p-6 rounded-xl bg-gray-900/40 border border-dashed border-gray-800 text-center text-xs text-gray-400">
                        No reference files attached by manager/admin.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {activeItem.attachments
                          .filter((a: any) => a.uploader?.role !== 'EMPLOYEE' && a.uploaderId !== user?.id)
                          .map((att: any, idx: number) => {
                            const fullUrl = resolveFileUrl(att.fileUrl);
                            const isImg = att.mimeType?.startsWith('image/') || att.attachmentType === 'IMAGE';
                            const isAudio = att.mimeType?.startsWith('audio/') || att.attachmentType === 'AUDIO' || att.fileName?.match(/\.(mp3|wav|ogg|m4a)$/i);
                            const isPdfDoc = att.mimeType?.includes('pdf') || att.fileName?.match(/\.(pdf|docx?|xlsx?|txt)$/i);

                            return (
                              <div
                                key={idx}
                                className="p-4 rounded-xl bg-gray-900/90 border border-gray-800/90 hover:border-blue-500/40 hover:shadow-lg transition-all flex flex-col justify-between gap-3"
                              >
                                <div className="flex items-start justify-between gap-2.5">
                                  <div className="flex items-start gap-2.5 min-w-0">
                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                                      isImg ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' :
                                      isAudio ? 'bg-pink-500/10 border border-pink-500/20 text-pink-400' :
                                      isPdfDoc ? 'bg-blue-500/10 border border-blue-500/20 text-blue-400' :
                                      'bg-gray-800 border border-gray-700 text-gray-400'
                                    }`}>
                                      {isImg ? <ImageIcon className="w-4 h-4" /> :
                                       isAudio ? <Music className="w-4 h-4" /> :
                                       isPdfDoc ? <FileText className="w-4 h-4" /> :
                                       <File className="w-4 h-4" />}
                                    </div>
                                    <div className="min-w-0">
                                      <span className="text-xs sm:text-sm text-gray-100 font-bold truncate block" title={att.fileName}>
                                        {att.fileName}
                                      </span>
                                      <div className="flex items-center gap-1.5 text-[10px] text-gray-400 mt-0.5">
                                        <span>{att.fileSize ? `${Math.round(att.fileSize / 1024)} KB` : 'Asset'}</span>
                                        <span>•</span>
                                        <span className="truncate">From Management</span>
                                      </div>
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => triggerFileDownload(fullUrl, att.fileName, att.storageKey)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600/20 text-blue-300 hover:bg-blue-600/30 border border-blue-500/30 text-xs font-semibold transition-colors shrink-0 cursor-pointer"
                                    title="Download Brief Asset"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                    <span>Get</span>
                                  </button>
                                </div>

                                {/* Media Preview Player */}
                                {isAudio && (
                                  <div className="rounded-lg bg-gray-950 p-2 border border-gray-800">
                                    <audio controls className="w-full h-8" src={fullUrl} />
                                  </div>
                                )}

                                {isImg && (
                                  <div className="rounded-lg overflow-hidden border border-gray-800 bg-black/50 max-h-52 flex items-center justify-center group relative">
                                    <img
                                      src={fullUrl}
                                      alt={att.fileName}
                                      className="max-h-52 w-full object-contain group-hover:scale-105 transition-transform duration-300"
                                    />
                                    <a
                                      href={fullUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="absolute bottom-2 right-2 p-1.5 rounded-md bg-black/70 text-white hover:bg-black/90 opacity-0 group-hover:opacity-100 transition-opacity"
                                      title="Open in new tab"
                                    >
                                      <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                </div>

                {/* 2. My Submitted Deliverables */}
                <div className="rounded-2xl bg-gradient-to-b from-emerald-950/15 to-gray-950/60 border border-emerald-900/40 overflow-hidden shadow-md">
                  <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 bg-emerald-950/30 border-b border-emerald-900/30">
                    <span className="text-xs sm:text-sm font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>My Submitted Work Deliverables</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {activeItem.attachments?.filter((a: any) => a.uploader?.role === 'EMPLOYEE' || a.uploaderId === user?.id).length || 0} Submissions
                    </span>
                  </div>

                  <div className="p-5 sm:p-6">
                    {(!activeItem.attachments || activeItem.attachments.filter((a: any) => a.uploader?.role === 'EMPLOYEE' || a.uploaderId === user?.id).length === 0) ? (
                      <div className="p-6 rounded-xl bg-gray-900/40 border border-dashed border-gray-800 text-center text-xs text-gray-400">
                        No deliverables uploaded yet. Upload your completed work on the right.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {activeItem.attachments
                          .filter((a: any) => a.uploader?.role === 'EMPLOYEE' || a.uploaderId === user?.id)
                          .map((att: any, idx: number) => {
                            const fullUrl = resolveFileUrl(att.fileUrl);
                            const isImg = att.mimeType?.startsWith('image/') || att.attachmentType === 'IMAGE';
                            const isAudio = att.mimeType?.startsWith('audio/') || att.attachmentType === 'AUDIO' || att.fileName?.match(/\.(mp3|wav|ogg|m4a)$/i);
                            const isPdfDoc = att.mimeType?.includes('pdf') || att.fileName?.match(/\.(pdf|docx?|xlsx?|txt)$/i);

                            return (
                              <div
                                key={idx}
                                className="p-4 rounded-xl bg-gray-900/90 border border-emerald-900/40 hover:border-emerald-500/50 hover:shadow-lg transition-all flex flex-col justify-between gap-3"
                              >
                                <div className="flex items-start justify-between gap-2.5">
                                  <div className="flex items-start gap-2.5 min-w-0">
                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                                      isImg ? 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-400' :
                                      isAudio ? 'bg-pink-500/20 border border-pink-500/30 text-pink-400' :
                                      isPdfDoc ? 'bg-blue-500/20 border border-blue-500/30 text-blue-400' :
                                      'bg-emerald-900/40 border border-emerald-800 text-emerald-300'
                                    }`}>
                                      {isImg ? <ImageIcon className="w-4 h-4" /> :
                                       isAudio ? <Music className="w-4 h-4" /> :
                                       isPdfDoc ? <FileText className="w-4 h-4" /> :
                                       <File className="w-4 h-4" />}
                                    </div>
                                    <div className="min-w-0">
                                      <span className="text-xs sm:text-sm text-gray-100 font-bold truncate block" title={att.fileName}>
                                        {att.fileName}
                                      </span>
                                      <div className="flex items-center gap-1.5 text-[10px] text-emerald-400/80 mt-0.5">
                                        <span>{att.fileSize ? `${Math.round(att.fileSize / 1024)} KB` : 'Deliverable'}</span>
                                        <span>•</span>
                                        <span className="truncate">Submitted by You</span>
                                      </div>
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => triggerFileDownload(fullUrl, att.fileName, att.storageKey)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30 border border-emerald-500/30 text-xs font-semibold transition-colors shrink-0 cursor-pointer"
                                    title="Download Deliverable"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                    <span>Get</span>
                                  </button>
                                </div>

                                {/* Media Preview */}
                                {isAudio && (
                                  <div className="rounded-lg bg-gray-950 p-2 border border-gray-800">
                                    <audio controls className="w-full h-8" src={fullUrl} />
                                  </div>
                                )}

                                {isImg && (
                                  <div className="rounded-lg overflow-hidden border border-gray-800 bg-black/50 max-h-52 flex items-center justify-center group relative">
                                    <img
                                      src={fullUrl}
                                      alt={att.fileName}
                                      className="max-h-52 w-full object-contain group-hover:scale-105 transition-transform duration-300"
                                    />
                                    <a
                                      href={fullUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="absolute bottom-2 right-2 p-1.5 rounded-md bg-black/70 text-white hover:bg-black/90 opacity-0 group-hover:opacity-100 transition-opacity"
                                      title="Open in new tab"
                                    >
                                      <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column (5 cols): Status Updater, Upload Deliverables Dropzone, Discussion Thread */}
              <div className="lg:col-span-5 space-y-6">
                {/* Status Action Card */}
                <div className="rounded-2xl bg-gradient-to-b from-gray-950 to-gray-950/80 border border-gray-800/90 p-5 space-y-4 shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-xs sm:text-sm font-bold text-gray-200 uppercase tracking-wider flex items-center gap-2">
                      <CheckSquare className="w-4 h-4 text-emerald-400" />
                      <span>Update Task Status</span>
                    </span>
                    <span className="text-xs font-semibold text-emerald-400 font-mono">
                      Current: {activeItem.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={activeItem.status}
                      onChange={(e) => {
                        const newSt = e.target.value as WorkItemStatus;
                        updateStatusMutation.mutate({ id: activeItem.id, status: newSt });
                        setSelectedItem({ ...activeItem, status: newSt });
                      }}
                      className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-gray-100 font-semibold focus:outline-none focus:border-emerald-500 transition-all cursor-pointer"
                    >
                      {VALID_STATUSES_PER_TYPE[activeItem.type]?.map((st) => (
                        <option key={st} value={st}>
                          {st.replace(/_/g, ' ')}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Employee Deliverable Upload Zone */}
                <div className="p-5 rounded-2xl bg-gradient-to-b from-gray-950 to-gray-950/80 border border-emerald-900/30 space-y-3 shadow-lg">
                  <div>
                    <span className="text-xs sm:text-sm text-gray-200 font-bold flex items-center gap-2">
                      <Upload className="w-4 h-4 text-emerald-400" />
                      <span>Upload Proof & Deliverables</span>
                    </span>
                    <span className="text-[11px] text-gray-400 block mt-1">
                      Upload finish renders, voice recordings, code ZIPs, PDFs, and screenshots for manager review.
                    </span>
                  </div>

                  <label className="cursor-pointer text-xs px-4 py-3.5 rounded-xl bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30 border border-emerald-500/30 font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm w-full">
                    {isUploadingDeliverable ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                        <span>Uploading Files...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 text-emerald-400" />
                        <span>Select File to Submit</span>
                      </>
                    )}
                    <input
                      type="file"
                      multiple
                      onChange={handleDeliverableUpload}
                      disabled={isUploadingDeliverable}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Discussion & Progress Updates */}
                <div className="rounded-2xl bg-gray-950/70 border border-gray-800/90 overflow-hidden space-y-3 p-5 shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-xs sm:text-sm font-bold text-gray-300 uppercase tracking-wider flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-blue-400" />
                      <span>Discussion & Progress Updates</span>
                    </span>
                    <span className="text-xs text-gray-500 font-medium font-mono">
                      {comments.length} messages
                    </span>
                  </div>

                  <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                    {isCommentsLoading ? (
                      <p className="text-xs text-gray-400 text-center py-4">Loading notes...</p>
                    ) : comments.length === 0 ? (
                      <div className="p-4 rounded-xl bg-gray-900/40 border border-dashed border-gray-800 text-center text-xs text-gray-500">
                        No notes recorded on this task yet. Post an update below.
                      </div>
                    ) : (
                      comments.map((comment) => {
                        const isMe = comment.authorId === user?.id;
                        const isSuperAdmin = comment.author?.role === 'SUPER_ADMIN';
                        const isManager = comment.author?.role === 'MANAGER';

                        return (
                          <div
                            key={comment.id}
                            className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                              isMe ? 'bg-gray-900/90 border-emerald-900/30' : 'bg-gray-900/90 border-gray-800/80'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                                  isSuperAdmin ? 'bg-blue-600 text-white' :
                                  isManager ? 'bg-amber-600 text-white' :
                                  'bg-emerald-600 text-white'
                                }`}>
                                  {comment.author?.firstName?.[0] || 'U'}
                                </div>
                                <span className="font-semibold text-gray-200">
                                  {comment.author?.firstName} {comment.author?.lastName}
                                  {isMe && ' (You)'}
                                </span>
                                <span className={`px-1.5 py-0.2 rounded text-[9px] font-semibold uppercase ${
                                  isSuperAdmin ? 'bg-blue-500/20 text-blue-300' :
                                  isManager ? 'bg-amber-500/20 text-amber-300' :
                                  'bg-emerald-500/20 text-emerald-300'
                                }`}>
                                  {comment.author?.role}
                                </span>
                              </div>
                              <span className="text-[10px] text-gray-500 font-mono">{formatDate(comment.createdAt)}</span>
                            </div>
                            <p className="text-gray-300 whitespace-pre-wrap pl-7 leading-relaxed">{comment.content}</p>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Add Comment Input Bar */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newComment.trim() || !activeItem) return;
                      addCommentMutation.mutate({ workItemId: activeItem.id, content: newComment });
                    }}
                    className="flex gap-2 pt-1"
                  >
                    <input
                      type="text"
                      placeholder="Post progress update or report a blocker..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="flex-1 bg-gray-900 border border-gray-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all"
                    />
                    <Button
                      type="submit"
                      size="sm"
                      disabled={!newComment.trim() || addCommentMutation.isPending}
                      className="gap-1.5 rounded-xl font-semibold shadow-sm cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send</span>
                    </Button>
                  </form>
                </div>
              </div>
            </div>
          </div>

          {/* Pinned Modal Footer */}
          <div className="sticky bottom-0 z-20 bg-gray-900/95 backdrop-blur-xl px-6 sm:px-10 py-3.5 border-t border-gray-800 flex items-center justify-between shrink-0">
            <div className="text-xs text-gray-400 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Full Screen Work Brief Studio Workspace Active</span>
            </div>
            <Button
              variant="outline"
              onClick={() => setSelectedItem(null)}
              className="rounded-xl px-6 border-gray-700 hover:bg-gray-800 text-xs font-semibold cursor-pointer"
            >
              Close Fullscreen
            </Button>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
