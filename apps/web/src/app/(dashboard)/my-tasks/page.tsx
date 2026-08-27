'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../lib/api-client';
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
import { MessageSquare, CheckSquare, Clock, Filter, Send, X, Phone, Share2, Palette, Code, CheckCircle2 } from 'lucide-react';
import { formatDate } from '../../../lib/utils';

export default function MyTasksPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Selected item for comments modal/drawer
  const [selectedItem, setSelectedItem] = useState<IWorkItem | null>(null);
  const [newComment, setNewComment] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);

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

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem || !newComment.trim()) return;
    addCommentMutation.mutate({ workItemId: selectedItem.id, content: newComment.trim() });
  };

  const isTelecaller = user?.jobRole === EmployeeRole.TELECALLER;
  const isSocialMedia = user?.jobRole === EmployeeRole.SOCIAL_MEDIA_HANDLER;
  const isDesigner = user?.jobRole === EmployeeRole.GRAPHICS_DESIGNER;
  const isDeveloper = !isTelecaller && !isSocialMedia && !isDesigner;

  const roleLabel = user?.jobRole ? ROLE_LABELS[user.jobRole] : 'Employee';

  const openCount = workItems.filter(
    (w) => !['COMPLETED', 'CLOSED', 'POSTED', 'APPROVED'].includes(w.status),
  ).length;
  const completedCount = workItems.length - openCount;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-100 tracking-tight">My Assigned Work</h1>
            <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-blue-500/15 text-blue-400 border border-blue-500/25">
              {roleLabel} View
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            {isTelecaller && 'Manage outbound calling leads, record call outcomes, and schedule follow-ups.'}
            {isSocialMedia && 'Draft social media campaign posts, schedule publications, and update status.'}
            {isDesigner && 'Review creative design requests, briefs, and submit deliverables for approval.'}
            {isDeveloper && 'Focus on your active code deliverables, update progress, and post blocker notes.'}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <Filter className="w-3.5 h-3.5 text-gray-400" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-gray-900 border border-gray-800 rounded-lg px-2.5 py-1.5 text-gray-200 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Items ({workItems.length})</option>
            {isTelecaller && (
              <>
                <option value={WorkItemStatus.NOT_CALLED}>Not Called</option>
                <option value={WorkItemStatus.CALLED}>Called</option>
                <option value={WorkItemStatus.FOLLOW_UP_NEEDED}>Follow-up Needed</option>
                <option value={WorkItemStatus.CLOSED}>Closed</option>
              </>
            )}
            {isSocialMedia && (
              <>
                <option value={WorkItemStatus.DRAFT}>Draft</option>
                <option value={WorkItemStatus.SCHEDULED}>Scheduled</option>
                <option value={WorkItemStatus.POSTED}>Posted</option>
              </>
            )}
            {isDesigner && (
              <>
                <option value={WorkItemStatus.REQUESTED}>Requested</option>
                <option value={WorkItemStatus.IN_PROGRESS}>In Progress</option>
                <option value={WorkItemStatus.IN_REVIEW}>In Review</option>
                <option value={WorkItemStatus.APPROVED}>Approved</option>
              </>
            )}
            {isDeveloper && (
              <>
                <option value={WorkItemStatus.TODO}>To Do</option>
                <option value={WorkItemStatus.IN_PROGRESS}>In Progress</option>
                <option value={WorkItemStatus.IN_REVIEW}>In Review</option>
                <option value={WorkItemStatus.COMPLETED}>Completed</option>
              </>
            )}
          </select>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <Card className="p-4 bg-blue-950/20 border-blue-900/40">
          <p className="text-xs text-blue-400 font-medium">Open Deliverables</p>
          <p className="text-2xl font-bold text-blue-300 mt-0.5">{openCount}</p>
        </Card>
        <Card className="p-4 bg-emerald-950/20 border-emerald-900/40">
          <p className="text-xs text-emerald-400 font-medium">Completed / Done</p>
          <p className="text-2xl font-bold text-emerald-300 mt-0.5">{completedCount}</p>
        </Card>
        <Card className="p-4 bg-gray-900/60 border-gray-800 hidden sm:block">
          <p className="text-xs text-gray-400 font-medium">Total Work Items</p>
          <p className="text-2xl font-bold text-gray-100 mt-0.5">{workItems.length}</p>
        </Card>
      </div>

      {/* Role-Specific Work Items Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-900/60 text-gray-400 uppercase tracking-wider font-semibold border-b border-gray-800">
              <tr>
                {isTelecaller ? (
                  <>
                    <th className="px-4 py-3.5">Contact Name & Lead</th>
                    <th className="px-4 py-3.5">Phone Number</th>
                    <th className="px-4 py-3.5">Purpose & Context</th>
                    <th className="px-4 py-3.5">Follow-up Date</th>
                    <th className="px-4 py-3.5">Call Status</th>
                    <th className="px-4 py-3.5 text-right">Call Notes & Log</th>
                  </>
                ) : isSocialMedia ? (
                  <>
                    <th className="px-4 py-3.5">Content Topic & Caption</th>
                    <th className="px-4 py-3.5">Platform</th>
                    <th className="px-4 py-3.5">Scheduled Date</th>
                    <th className="px-4 py-3.5">Publish Status</th>
                    <th className="px-4 py-3.5 text-right">Notes & Copy</th>
                  </>
                ) : isDesigner ? (
                  <>
                    <th className="px-4 py-3.5">Design Request & Brief</th>
                    <th className="px-4 py-3.5">Requested By</th>
                    <th className="px-4 py-3.5">Linked Project</th>
                    <th className="px-4 py-3.5">Due Date</th>
                    <th className="px-4 py-3.5">Design Status</th>
                    <th className="px-4 py-3.5 text-right">Feedback & Notes</th>
                  </>
                ) : (
                  <>
                    <th className="px-4 py-3.5">Task Name & Details</th>
                    <th className="px-4 py-3.5">Project</th>
                    <th className="px-4 py-3.5">Priority</th>
                    <th className="px-4 py-3.5">Due Date</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Blockers & Notes</th>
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
                          <div className="font-semibold text-gray-100">{item.contactName || item.title}</div>
                          {item.description && (
                            <div className="text-gray-400 text-[11px] mt-0.5 truncate max-w-xs">{item.description}</div>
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
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-300 hover:text-cyan-400 transition-colors text-xs"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>{item._count?.comments || item.comments?.length || 0} Notes</span>
                          </button>
                        </td>
                      </>
                    )}

                    {/* Social Media Columns */}
                    {isSocialMedia && (
                      <>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-gray-100">{item.title}</div>
                          {item.description && (
                            <div className="text-gray-400 text-[11px] mt-0.5 truncate max-w-xs">{item.description}</div>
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
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-300 hover:text-pink-400 transition-colors text-xs"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>{item._count?.comments || item.comments?.length || 0} Notes</span>
                          </button>
                        </td>
                      </>
                    )}

                    {/* Graphics Designer Columns */}
                    {isDesigner && (
                      <>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-gray-100">{item.title}</div>
                          {item.description && (
                            <div className="text-gray-400 text-[11px] mt-0.5 truncate max-w-xs">{item.description}</div>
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
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-300 hover:text-amber-400 transition-colors text-xs"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>{item._count?.comments || item.comments?.length || 0} Notes</span>
                          </button>
                        </td>
                      </>
                    )}

                    {/* Developer Columns */}
                    {isDeveloper && (
                      <>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-gray-100">{item.title}</div>
                          {item.description && (
                            <div className="text-gray-400 text-[11px] mt-0.5 max-w-sm truncate">{item.description}</div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-gray-300">
                          <span className="font-mono text-blue-400 text-[11px] font-bold mr-1">
                            {item.project?.code}
                          </span>
                          <span>{item.project?.title || '—'}</span>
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
                            <option value={WorkItemStatus.BLOCKED}>Blocked</option>
                            <option value={WorkItemStatus.COMPLETED}>Done</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => setSelectedItem(item)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-300 hover:text-blue-400 transition-colors text-xs"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>{item._count?.comments || item.comments?.length || 0} Notes</span>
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

      {/* Item Comments & Notes Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <div>
                <h2 className="text-base font-bold text-gray-100">{selectedItem.title}</h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Category: <span className="text-blue-400 font-medium">{selectedItem.type}</span>
                </p>
              </div>
              <button onClick={() => setSelectedItem(null)} className="text-gray-400 hover:text-gray-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Description / Brief / Context */}
            {selectedItem.description && (
              <div className="p-3 rounded-lg bg-gray-950/80 border border-gray-800 text-xs text-gray-300">
                <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block mb-1">
                  Details & Brief
                </span>
                <p>{selectedItem.description}</p>
              </div>
            )}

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

            {/* Add Comment Form */}
            <form onSubmit={handleCommentSubmit} className="space-y-2 pt-3 border-t border-gray-800">
              {commentError && (
                <div className="p-2 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                  {commentError}
                </div>
              )}
              <div className="relative">
                <textarea
                  rows={2}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Record note, outcome, or progress update..."
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[11px] text-gray-400">
                  Shared directly with your Department Manager
                </span>
                <Button
                  type="submit"
                  size="sm"
                  disabled={!newComment.trim()}
                  isLoading={addCommentMutation.isPending}
                >
                  <Send className="w-3.5 h-3.5 mr-1.5" />
                  Post Note
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
