'use client';

import React, { useState } from 'react';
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

  // Queries
  const { data: workItems = [], isLoading } = useQuery<IWorkItem[]>({
    queryKey: ['work-items', 'my-work', filterStatus],
    queryFn: () => {
      const url = filterStatus !== 'ALL' ? `/work-items?status=${filterStatus}` : '/work-items';
      return apiClient<IWorkItem[]>(url);
    },
  });

  // Comments for selected item
  const { data: comments = [], isLoading: isCommentsLoading } = useQuery<IWorkItemComment[]>({
    queryKey: ['work-items', selectedItem?.id, 'comments'],
    queryFn: () => apiClient<IWorkItemComment[]>(`/work-items/${selectedItem?.id}/comments`),
    enabled: !!selectedItem?.id,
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
          body: JSON.stringify(uploadedFile),
        });
      } catch (err: any) {
        setCommentError(err.message || 'Failed to upload deliverable file');
      }
    }

    setIsUploadingDeliverable(false);
    queryClient.invalidateQueries({ queryKey: ['work-items'] });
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

      {/* Interactive Detail Drawer / Feedback Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end">
          <div className="bg-gray-900 border-l border-gray-800 w-full max-w-lg h-full p-6 shadow-2xl flex flex-col justify-between overflow-y-auto space-y-4">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-gray-800 pb-3">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-gray-400 tracking-wider uppercase">
                  {selectedItem.type}
                </span>
                <h2 className="text-base font-bold text-gray-100">{selectedItem.title}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                    selectedItem.priority === 'URGENT' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                    selectedItem.priority === 'HIGH' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                    selectedItem.priority === 'MEDIUM' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                    'bg-gray-800 text-gray-400'
                  }`}>
                    {selectedItem.priority}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-gray-800 text-gray-300">
                    {selectedItem.status}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-gray-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Description / Brief / Context */}
            {selectedItem.description && (
              <div className="p-3.5 rounded-lg bg-gray-950/80 border border-gray-800 text-xs text-gray-300">
                <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block mb-1">
                  Task Instructions & Brief
                </span>
                <p className="whitespace-pre-wrap leading-relaxed">{selectedItem.description}</p>
              </div>
            )}

            {/* 1. Manager / Admin Brief Files */}
            <div className="space-y-2 p-3.5 rounded-lg bg-gray-950/80 border border-gray-800">
              <span className="text-[11px] font-semibold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                <Paperclip className="w-3.5 h-3.5 text-blue-400" />
                <span>Manager & Admin Task Brief Files ({selectedItem.attachments?.filter((a: any) => a.uploader?.role !== 'EMPLOYEE' && a.uploaderId !== user?.id).length || 0})</span>
              </span>

              {(!selectedItem.attachments || selectedItem.attachments.filter((a: any) => a.uploader?.role !== 'EMPLOYEE' && a.uploaderId !== user?.id).length === 0) ? (
                <div className="text-xs text-gray-500 italic py-1">No brief files attached by manager/admin.</div>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {selectedItem.attachments
                    .filter((a: any) => a.uploader?.role !== 'EMPLOYEE' && a.uploaderId !== user?.id)
                    .map((att: any, idx: number) => {
                      const fullUrl = resolveFileUrl(att.fileUrl);
                      const isImg = att.mimeType?.startsWith('image/') || att.attachmentType === 'IMAGE';
                      const isAudio = att.mimeType?.startsWith('audio/') || att.attachmentType === 'AUDIO' || att.fileName?.match(/\.(mp3|wav|ogg|m4a)$/i);
                      const isPdfDoc = att.mimeType?.includes('pdf') || att.fileName?.match(/\.(pdf|docx?|xlsx?|txt)$/i);

                      return (
                        <div
                          key={idx}
                          className="p-2.5 rounded-lg bg-gray-900 border border-gray-800 flex flex-col gap-2"
                        >
                          <div className="flex items-center justify-between">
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
                                <span className="text-xs text-gray-200 font-medium truncate block">
                                  {att.fileName}
                                </span>
                                <span className="text-[10px] text-gray-500">
                                  {att.fileSize ? `${Math.round(att.fileSize / 1024)} KB` : 'Brief file'} • From Manager/Admin
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => triggerFileDownload(fullUrl, att.fileName, att.storageKey)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 text-[11px] font-semibold transition-colors shrink-0"
                            >
                              <Download className="w-3 h-3" />
                              <span>Download</span>
                            </button>
                          </div>

                          {/* Interactive Audio Player for voice clips / call recordings */}
                          {isAudio && (
                            <div className="pt-1">
                              <audio controls className="w-full h-8" src={fullUrl} />
                            </div>
                          )}

                          {/* Inline Image Preview */}
                          {isImg && (
                            <div className="mt-1 max-h-40 rounded overflow-hidden border border-gray-800 bg-black/40 flex items-center justify-center">
                              <img
                                src={fullUrl}
                                alt={att.fileName}
                                className="max-h-40 object-contain"
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </div>

            {/* 2. My Submitted Deliverables */}
            <div className="space-y-2 p-3.5 rounded-lg bg-emerald-950/20 border border-emerald-800/30">
              <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>My Submitted Work Deliverables ({selectedItem.attachments?.filter((a: any) => a.uploader?.role === 'EMPLOYEE' || a.uploaderId === user?.id).length || 0})</span>
              </span>

              {(!selectedItem.attachments || selectedItem.attachments.filter((a: any) => a.uploader?.role === 'EMPLOYEE' || a.uploaderId === user?.id).length === 0) ? (
                <div className="text-xs text-gray-500 italic py-1">No deliverables uploaded yet. Upload your completed work below.</div>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selectedItem.attachments
                    .filter((a: any) => a.uploader?.role === 'EMPLOYEE' || a.uploaderId === user?.id)
                    .map((att: any, idx: number) => {
                      const fullUrl = resolveFileUrl(att.fileUrl);
                      const isImg = att.mimeType?.startsWith('image/') || att.attachmentType === 'IMAGE';
                      const isAudio = att.mimeType?.startsWith('audio/') || att.attachmentType === 'AUDIO' || att.fileName?.match(/\.(mp3|wav|ogg|m4a)$/i);
                      const isPdfDoc = att.mimeType?.includes('pdf') || att.fileName?.match(/\.(pdf|docx?|xlsx?|txt)$/i);

                      return (
                        <div
                          key={idx}
                          className="p-2.5 rounded-lg bg-gray-900/90 border border-emerald-900/40 flex flex-col gap-2"
                        >
                          <div className="flex items-center justify-between">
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
                                <span className="text-xs text-gray-200 font-medium truncate block">
                                  {att.fileName}
                                </span>
                                <span className="text-[10px] text-emerald-400/80">
                                  {att.fileSize ? `${Math.round(att.fileSize / 1024)} KB` : 'Deliverable'} • Submitted by You
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => triggerFileDownload(fullUrl, att.fileName, att.storageKey)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 text-[11px] font-semibold transition-colors shrink-0"
                            >
                              <Download className="w-3 h-3" />
                              <span>Download</span>
                            </button>
                          </div>

                          {isAudio && (
                            <div className="pt-1">
                              <audio controls className="w-full h-8" src={fullUrl} />
                            </div>
                          )}

                          {isImg && (
                            <div className="mt-1 max-h-40 rounded overflow-hidden border border-gray-800 bg-black/40 flex items-center justify-center">
                              <img
                                src={fullUrl}
                                alt={att.fileName}
                                className="max-h-40 object-contain"
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </div>

            {/* Employee Deliverable Upload Zone */}
            <div className="p-3.5 rounded-lg bg-gray-950/80 border border-gray-800 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-200 font-semibold flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Upload Completed Deliverable / Proof</span>
                  </span>
                  <span className="text-[10px] text-gray-400 block mt-0.5">
                    Submit recording, finished graphic, code, or document for review
                  </span>
                </div>
                <label className="cursor-pointer text-xs px-3 py-1.5 rounded-lg bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 border border-emerald-500/30 font-semibold flex items-center gap-1.5 transition-colors">
                  {isUploadingDeliverable ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Work File</span>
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
            </div>

            {/* Comments List */}
            <div className="space-y-3">
              <span className="text-xs font-semibold text-gray-300 block">Notes & Updates History</span>
              <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                {isCommentsLoading ? (
                  <p className="text-xs text-gray-400 text-center py-4">Loading notes...</p>
                ) : comments.length === 0 ? (
                  <div className="p-4 rounded-lg bg-gray-950/50 border border-gray-800/80 text-center text-xs text-gray-400">
                    No notes recorded on this item yet. Post an update below.
                  </div>
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} className="p-3 rounded-lg bg-gray-950 border border-gray-800 text-xs space-y-1">
                      <div className="flex items-center justify-between text-gray-400 text-[11px]">
                        <span className="font-semibold text-gray-200">
                          {comment.author?.firstName} {comment.author?.lastName}
                          {comment.authorId === user?.id && ' (You)'}
                        </span>
                        <span>{formatDate(comment.createdAt)}</span>
                      </div>
                      <p className="text-gray-300">{comment.content}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Comment Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newComment.trim() || !selectedItem) return;
                addCommentMutation.mutate({ workItemId: selectedItem.id, content: newComment });
              }}
              className="space-y-2 pt-2 border-t border-gray-800"
            >
              {commentError && <p className="text-[11px] text-rose-400">{commentError}</p>}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Post progress update or blocker..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="flex-1 bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
                <Button type="submit" size="sm" disabled={!newComment.trim() || addCommentMutation.isPending}>
                  <Send className="w-3.5 h-3.5 mr-1" />
                  <span>Send</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
