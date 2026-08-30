'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../../lib/api-client';
import { EmployeeRole, ROLE_LABELS, ROLE_DEPARTMENT_MAP, IPendingApprovalUser } from '@arohon/shared';
import { Card, CardHeader, CardTitle } from '../../../../components/ui/Card';
import { Button } from '../../../../components/ui/Button';
import { Plus, Edit2, Trash2, X, Search, CheckCircle2, Clock, UserCheck, UserX, Info, Mail } from 'lucide-react';
import { formatDate } from '../../../../lib/utils';

export default function AdminRosterPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<any | null>(null);

  // Reject Modal
  const [rejectTarget, setRejectTarget] = useState<IPendingApprovalUser | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  // Form State for Manual Roster Pre-Addition
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [expectedRole, setExpectedRole] = useState<EmployeeRole>(EmployeeRole.WEB_DEVELOPER);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Query Pending Approvals
  const { data: pendingUsers = [], isLoading: isPendingLoading } = useQuery<IPendingApprovalUser[]>({
    queryKey: ['approvals', 'pending'],
    queryFn: () => apiClient<IPendingApprovalUser[]>('/approvals/pending'),
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
  });

  // Query All Roster Entries
  const { data: roster = [], isLoading: isRosterLoading } = useQuery<any[]>({
    queryKey: ['roster'],
    queryFn: () => apiClient<any[]>('/roster'),
    refetchInterval: 20000,
    refetchOnWindowFocus: true,
  });

  // Mutations
  const approveMutation = useMutation({
    mutationFn: (userId: string) =>
      apiClient(`/approvals/${userId}/approve`, { method: 'POST', body: JSON.stringify({}) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
      queryClient.invalidateQueries({ queryKey: ['roster'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: (err: any) => setError(err.message || 'Failed to approve employee'),
  });

  const rejectMutation = useMutation({
    mutationFn: ({ userId, reason }: { userId: string; reason: string }) =>
      apiClient(`/approvals/${userId}/reject`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
      queryClient.invalidateQueries({ queryKey: ['roster'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setRejectTarget(null);
      setRejectionReason('');
    },
    onError: (err: any) => setError(err.message || 'Failed to reject signup'),
  });

  const createRosterMutation = useMutation({
    mutationFn: (data: any) => apiClient('/roster', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roster'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      closeModal();
    },
    onError: (err: any) => setError(err.message || 'Failed to add expected employee'),
  });

  const updateRosterMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiClient(`/roster/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roster'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      closeModal();
    },
    onError: (err: any) => setError(err.message || 'Failed to update roster entry'),
  });

  const deleteRosterMutation = useMutation({
    mutationFn: (id: string) => apiClient(`/roster/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roster'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const openCreateModal = () => {
    setEditingEntry(null);
    setName('');
    setEmail('');
    setExpectedRole(EmployeeRole.WEB_DEVELOPER);
    setNotes('');
    setError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (entry: any) => {
    setEditingEntry(entry);
    setName(entry.name);
    setEmail(entry.email);
    setExpectedRole(entry.expectedRole);
    setNotes(entry.notes || '');
    setError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingEntry(null);
    setError(null);
  };

  const handleRosterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingEntry) {
      updateRosterMutation.mutate({
        id: editingEntry.id,
        data: { name, email, expectedRole, notes },
      });
    } else {
      createRosterMutation.mutate({ name, email, expectedRole, notes });
    }
  };

  const filteredRoster = roster.filter(
    (r) =>
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.expectedRole.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-100 tracking-tight">Employee Approvals & Roster</h1>
          <p className="text-xs text-gray-400 mt-1">
            When employees sign up and select their role, they are automatically added to the roster below for Super Admin approval.
          </p>
        </div>

        <Button onClick={openCreateModal} className="shrink-0 flex items-center gap-1.5">
          <Plus className="w-4 h-4" />
          <span>Pre-add Expected Hire</span>
        </Button>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
          {error}
        </div>
      )}

      {/* SECTION 1: Pending Approvals Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-gray-100">Pending Employee Registrations</h2>
            {pendingUsers.length > 0 ? (
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                {pendingUsers.length} Pending
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                All Cleared
              </span>
            )}
          </div>
          <span className="text-xs text-gray-400">Direct Super Admin Decision</span>
        </div>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-900/60 text-gray-400 uppercase tracking-wider font-semibold border-b border-gray-800">
                <tr>
                  <th className="px-4 py-3.5">Employee Name & Email</th>
                  <th className="px-4 py-3.5">Selected Job Role</th>
                  <th className="px-4 py-3.5">Target Department</th>
                  <th className="px-4 py-3.5">Registration Date</th>
                  <th className="px-4 py-3.5 text-right">Admin Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60 text-gray-300">
                {isPendingLoading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-gray-400">
                      Loading pending registrations...
                    </td>
                  </tr>
                ) : pendingUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                      <CheckCircle2 className="w-7 h-7 text-emerald-500/60 mx-auto mb-2" />
                      <p className="font-semibold text-gray-200">No pending employee signups</p>
                      <p className="text-[11px] text-gray-500 mt-0.5">All registered team members have been processed.</p>
                    </td>
                  </tr>
                ) : (
                  pendingUsers.map((pUser) => (
                    <tr key={pUser.id} className="hover:bg-gray-900/40 transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-gray-100">
                          {pUser.firstName} {pUser.lastName}
                        </div>
                        <div className="text-[11px] text-gray-400 font-mono mt-0.5 flex items-center gap-1">
                          <Mail className="w-3 h-3 text-gray-500" />
                          <span>{pUser.email}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="px-2.5 py-1 rounded text-xs font-semibold bg-blue-500/15 text-blue-400 border border-blue-500/25">
                          {ROLE_LABELS[pUser.jobRole as EmployeeRole] || pUser.jobRole}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[11px] text-gray-300">
                        {pUser.department?.name || pUser.departmentId}
                      </td>
                      <td className="px-4 py-3.5 text-gray-400">
                        {formatDate(pUser.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 text-right space-x-2">
                        <Button
                          size="sm"
                          onClick={() => approveMutation.mutate(pUser.id)}
                          isLoading={approveMutation.isPending}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white"
                        >
                          <UserCheck className="w-3.5 h-3.5 mr-1" />
                          <span>Approve</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setRejectTarget(pUser);
                            setRejectionReason('');
                          }}
                          className="border-rose-900/60 text-rose-400 hover:bg-rose-950/30 hover:text-rose-300"
                        >
                          <UserX className="w-3.5 h-3.5 mr-1" />
                          <span>Reject</span>
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* SECTION 2: Employee Roster Record */}
      <div className="space-y-3 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-gray-100">Employee Roster Directory</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Live synchronized list of all pre-planned hires and self-registered employees.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search roster by name, email, or role..."
              className="w-full bg-gray-900 border border-gray-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-900/60 text-gray-400 uppercase tracking-wider font-semibold border-b border-gray-800">
                <tr>
                  <th className="px-4 py-3.5">Employee Name & Email</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Department</th>
                  <th className="px-4 py-3.5">Notes</th>
                  <th className="px-4 py-3.5">Account Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60 text-gray-300">
                {isRosterLoading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                      Loading employee roster...
                    </td>
                  </tr>
                ) : filteredRoster.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                      No roster entries found.
                    </td>
                  </tr>
                ) : (
                  filteredRoster.map((entry) => (
                    <tr key={entry.id} className="hover:bg-gray-900/40 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-gray-100">{entry.name}</div>
                        <div className="text-[11px] text-gray-400 font-mono mt-0.5">{entry.email}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-500/15 text-blue-400 border border-blue-500/25">
                          {ROLE_LABELS[entry.expectedRole as EmployeeRole] || entry.expectedRole}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-gray-300">
                        {entry.departmentCode}
                      </td>
                      <td className="px-4 py-3 text-gray-400 max-w-xs truncate">
                        {entry.notes || '—'}
                      </td>
                      <td className="px-4 py-3">
                        {entry.isClaimed || entry.isRegistered ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Active / Approved</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/15 text-amber-400 border border-amber-500/30">
                            <Clock className="w-3 h-3" />
                            <span>Pending / Unclaimed</span>
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          onClick={() => openEditModal(entry)}
                          className="p-1.5 rounded-md hover:bg-gray-800 text-gray-400 hover:text-blue-400 transition-colors"
                          title="Edit Entry"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Remove ${entry.name} (${entry.email}) from roster?`)) {
                              deleteRosterMutation.mutate(entry.id);
                            }
                          }}
                          className="p-1.5 rounded-md hover:bg-gray-800 text-gray-400 hover:text-rose-400 transition-colors"
                          title="Delete Entry"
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
      </div>

      {/* Reject Modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h2 className="text-base font-bold text-gray-100">Reject Employee Application</h2>
              <button onClick={() => setRejectTarget(null)} className="text-gray-400 hover:text-gray-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-gray-300 space-y-1">
              <p>
                Rejecting application for <span className="font-semibold text-gray-100">{rejectTarget.firstName} {rejectTarget.lastName}</span> ({rejectTarget.email}).
              </p>
              <p className="text-gray-400">
                The applicant will see this note and may re-apply with an alternate role if permitted.
              </p>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-300">Reason for Rejection</label>
              <textarea
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. Role unavailable. Please re-apply for Software Development."
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-gray-800">
              <Button variant="outline" onClick={() => setRejectTarget(null)}>
                Cancel
              </Button>
              <Button
                onClick={() => rejectMutation.mutate({ userId: rejectTarget.id, reason: rejectionReason })}
                isLoading={rejectMutation.isPending}
                className="bg-rose-600 hover:bg-rose-500 text-white"
              >
                <span>Confirm Rejection</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Pre-Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h2 className="text-base font-bold text-gray-100">
                {editingEntry ? 'Edit Expected Employee' : 'Pre-add Expected Hire to Roster'}
              </h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRosterSubmit} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-300">Employee Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Kavita Verma"
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-300">Expected Work Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-300">Expected Job Role</label>
                <select
                  value={expectedRole}
                  onChange={(e) => setExpectedRole(e.target.value as EmployeeRole)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-blue-500"
                >
                  <option value={EmployeeRole.WEB_DEVELOPER}>Web Developer (Web Dev)</option>
                  <option value={EmployeeRole.SOFTWARE_DEVELOPER}>Software Developer (Software Dev)</option>
                  <option value={EmployeeRole.FULL_STACK}>Full Stack Developer (Web Dev)</option>
                  <option value={EmployeeRole.TELECALLER}>Telecaller (Sales & Telecalling)</option>
                  <option value={EmployeeRole.SOCIAL_MEDIA_HANDLER}>Social Media Handler (Social Media)</option>
                  <option value={EmployeeRole.GRAPHICS_DESIGNER}>Graphics Designer (Digital Marketing)</option>
                </select>
                <p className="text-[10px] text-gray-400 mt-1">
                  Department: <span className="font-mono text-blue-400">{ROLE_DEPARTMENT_MAP[expectedRole]}</span>
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-300">Notes (Optional)</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Offer letter sent"
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-800">
                <Button type="button" variant="outline" onClick={closeModal}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={createRosterMutation.isPending || updateRosterMutation.isPending}>
                  {editingEntry ? 'Save Changes' : 'Add to Roster'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
