'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../../lib/api-client';
import { IUser, IDepartment, Role, DepartmentCode } from '@arohon/shared';
import { Card } from '../../../../components/ui/Card';
import { Badge } from '../../../../components/ui/Badge';
import { Button } from '../../../../components/ui/Button';
import { Plus, Edit2, Trash2, UserPlus, Users, Building2, X, Shield, UserCheck, Eye } from 'lucide-react';
import { DepartmentTeamModal } from '../../../../components/dashboard/DepartmentTeamModal';

export default function AdminTeamAndDeptsPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'users' | 'departments'>('departments');

  // Department Team Modal State
  const [viewDeptCode, setViewDeptCode] = useState<DepartmentCode | null>(null);
  const [viewDeptName, setViewDeptName] = useState<string>('');

  // Department Modal State
  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<IDepartment | null>(null);
  const [deptName, setDeptName] = useState('');
  const [deptCode, setDeptCode] = useState<DepartmentCode>(DepartmentCode.WEB_DEV);
  const [deptDesc, setDeptDesc] = useState('');
  const [deptColor, setDeptColor] = useState('#3B82F6');

  // Assign Manager Modal State
  const [isAssignManagerOpen, setIsAssignManagerOpen] = useState(false);
  const [targetDeptForManager, setTargetDeptForManager] = useState<IDepartment | null>(null);
  const [selectedManagerId, setSelectedManagerId] = useState('');

  // User Modal State
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<IUser | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [userRole, setUserRole] = useState<Role>(Role.EMPLOYEE);
  const [userDeptId, setUserDeptId] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [phone, setPhone] = useState('');

  const [error, setError] = useState<string | null>(null);

  // Queries
  const { data: departments = [], isLoading: isDeptsLoading } = useQuery<any[]>({
    queryKey: ['departments'],
    queryFn: () => apiClient<any[]>('/departments'),
    refetchInterval: 30000,
    refetchOnWindowFocus: true,
  });

  const { data: users = [], isLoading: isUsersLoading } = useQuery<IUser[]>({
    queryKey: ['users'],
    queryFn: () => apiClient<IUser[]>('/users'),
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
  });

  // Department Mutations
  const createDeptMutation = useMutation({
    mutationFn: (data: any) => apiClient('/departments', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      closeDeptModal();
    },
    onError: (err: any) => setError(err.message || 'Failed to create department'),
  });

  const updateDeptMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiClient(`/departments/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      closeDeptModal();
    },
    onError: (err: any) => setError(err.message || 'Failed to update department'),
  });

  const deleteDeptMutation = useMutation({
    mutationFn: (id: string) => apiClient(`/departments/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const assignManagerMutation = useMutation({
    mutationFn: ({ deptId, managerId }: { deptId: string; managerId: string }) =>
      apiClient(`/departments/${deptId}/manager`, { method: 'POST', body: JSON.stringify({ managerId }) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setIsAssignManagerOpen(false);
    },
    onError: (err: any) => setError(err.message || 'Failed to assign manager'),
  });

  // User Mutations
  const createUserMutation = useMutation({
    mutationFn: (data: any) => apiClient<IUser>('/users', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['roster'] });
      closeUserModal();
    },
    onError: (err: any) => setError(err.message || 'Failed to create user'),
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiClient<IUser>(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      closeUserModal();
    },
    onError: (err: any) => setError(err.message || 'Failed to update user'),
  });

  const deleteUserMutation = useMutation({
    mutationFn: (id: string) => apiClient(`/users/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['roster'] });
    },
  });

  // Department Modal Helpers
  const openCreateDeptModal = () => {
    setEditingDept(null);
    setDeptName('');
    setDeptCode(DepartmentCode.WEB_DEV);
    setDeptDesc('');
    setDeptColor('#3B82F6');
    setError(null);
    setIsDeptModalOpen(true);
  };

  const openEditDeptModal = (dept: IDepartment) => {
    setEditingDept(dept);
    setDeptName(dept.name);
    setDeptCode(dept.code);
    setDeptDesc(dept.description || '');
    setDeptColor(dept.color || '#3B82F6');
    setError(null);
    setIsDeptModalOpen(true);
  };

  const closeDeptModal = () => {
    setIsDeptModalOpen(false);
    setEditingDept(null);
    setError(null);
  };

  const handleDeptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingDept) {
      updateDeptMutation.mutate({
        id: editingDept.id,
        data: { name: deptName, description: deptDesc, color: deptColor },
      });
    } else {
      createDeptMutation.mutate({
        name: deptName,
        code: deptCode,
        description: deptDesc,
        color: deptColor,
      });
    }
  };

  // User Modal Helpers
  const openCreateUserModal = () => {
    setEditingUser(null);
    setEmail('');
    setPassword('Arohon2026!');
    setFirstName('');
    setLastName('');
    setUserRole(Role.EMPLOYEE);
    setUserDeptId(departments[0]?.id || '');
    setJobTitle('');
    setPhone('');
    setError(null);
    setIsUserModalOpen(true);
  };

  const openEditUserModal = (user: IUser) => {
    setEditingUser(user);
    setEmail(user.email);
    setPassword('');
    setFirstName(user.firstName);
    setLastName(user.lastName);
    setUserRole(user.role);
    setUserDeptId(user.departmentId || '');
    setJobTitle(user.jobTitle || '');
    setPhone(user.phone || '');
    setError(null);
    setIsUserModalOpen(true);
  };

  const closeUserModal = () => {
    setIsUserModalOpen(false);
    setEditingUser(null);
    setError(null);
  };

  const handleUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: any = {
      email,
      firstName,
      lastName,
      role: userRole,
      departmentId: userDeptId || null,
      jobTitle,
      phone,
    };
    if (password) payload.password = password;

    if (editingUser) {
      updateUserMutation.mutate({ id: editingUser.id, data: payload });
    } else {
      createUserMutation.mutate(payload);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-100 tracking-tight">Team & Departments</h1>
          <p className="text-xs text-gray-400 mt-1">
            Organize agency departments, assign department leads, and manage all employee credentials.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'departments' ? (
            <Button size="sm" onClick={openCreateDeptModal}>
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Add Department
            </Button>
          ) : (
            <Button size="sm" onClick={openCreateUserModal}>
              <UserPlus className="w-3.5 h-3.5 mr-1.5" />
              Add User / Member
            </Button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-800 gap-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab('departments')}
          className={`pb-3 transition-colors relative ${
            activeTab === 'departments'
              ? 'text-blue-400 font-semibold'
              : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          <span>Departments ({departments.length})</span>
          {activeTab === 'departments' && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 transition-colors relative ${
            activeTab === 'users'
              ? 'text-blue-400 font-semibold'
              : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          <span>Employees & Managers ({users.length})</span>
          {activeTab === 'users' && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-full" />
          )}
        </button>
      </div>

      {/* Tab Content: Departments */}
      {activeTab === 'departments' && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-900/60 text-gray-400 uppercase tracking-wider font-semibold border-b border-gray-800">
                <tr>
                  <th className="px-4 py-3.5">Department Name</th>
                  <th className="px-4 py-3.5">Code</th>
                  <th className="px-4 py-3.5">Description</th>
                  <th className="px-4 py-3.5">Assigned Manager</th>
                  <th className="px-4 py-3.5">Members</th>
                  <th className="px-4 py-3.5">Projects</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60 text-gray-300">
                {departments.map((dept: any) => {
                  const manager = users.find((u) => u.departmentId === dept.id && u.role === Role.MANAGER);
                  return (
                    <tr key={dept.id} className="hover:bg-gray-900/40 transition-colors">
                      <td className="px-4 py-3 font-semibold text-gray-100">
                        <button
                          type="button"
                          onClick={() => {
                            setViewDeptCode(dept.code);
                            setViewDeptName(dept.name);
                          }}
                          className="flex items-center gap-2 hover:text-blue-400 transition-colors text-left group"
                          title="Click to view employees"
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full transition-transform group-hover:scale-125"
                            style={{ backgroundColor: dept.color || '#3B82F6' }}
                          />
                          <span className="group-hover:underline">{dept.name}</span>
                        </button>
                      </td>
                      <td className="px-4 py-3 font-mono text-blue-400 font-bold">{dept.code}</td>
                      <td className="px-4 py-3 text-gray-400 max-w-xs truncate">{dept.description || '—'}</td>
                      <td className="px-4 py-3">
                        {manager ? (
                          <span className="font-semibold text-purple-400">
                            👨‍💼 {manager.firstName} {manager.lastName}
                          </span>
                        ) : (
                          <button
                            onClick={() => {
                              setTargetDeptForManager(dept);
                              setSelectedManagerId('');
                              setIsAssignManagerOpen(true);
                            }}
                            className="text-[11px] text-blue-400 hover:underline flex items-center gap-1"
                          >
                            <UserCheck className="w-3 h-3" />
                            <span>Assign Manager</span>
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-200">
                        <button
                          type="button"
                          onClick={() => {
                            setViewDeptCode(dept.code);
                            setViewDeptName(dept.name);
                          }}
                          className="px-2 py-0.5 rounded bg-gray-800/80 hover:bg-blue-600/20 hover:text-blue-400 border border-gray-700/60 text-gray-200 transition-colors font-mono text-xs"
                          title="View Members"
                        >
                          {dept._count?.users || 0} Members
                        </button>
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-200">{dept._count?.projects || 0}</td>
                      <td className="px-4 py-3 text-right space-x-1">
                        <button
                          onClick={() => {
                            setViewDeptCode(dept.code);
                            setViewDeptName(dept.name);
                          }}
                          className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-gray-800 rounded transition-colors"
                          title="View Employee Roster"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setTargetDeptForManager(dept);
                            setSelectedManagerId(manager?.id || '');
                            setIsAssignManagerOpen(true);
                          }}
                          className="p-1.5 text-gray-400 hover:text-purple-400 hover:bg-gray-800 rounded transition-colors"
                          title="Change Manager"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => openEditDeptModal(dept)}
                          className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-gray-800 rounded transition-colors"
                          title="Edit Department"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete department "${dept.name}"?`)) {
                              deleteDeptMutation.mutate(dept.id);
                            }
                          }}
                          className="p-1.5 text-gray-400 hover:text-rose-400 hover:bg-gray-800 rounded transition-colors"
                          title="Delete Department"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Tab Content: Users */}
      {activeTab === 'users' && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-900/60 text-gray-400 uppercase tracking-wider font-semibold border-b border-gray-800">
                <tr>
                  <th className="px-4 py-3.5">User</th>
                  <th className="px-4 py-3.5">Email</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Department</th>
                  <th className="px-4 py-3.5">Job Title</th>
                  <th className="px-4 py-3.5">Phone</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60 text-gray-300">
                {users.map((user: any) => (
                  <tr key={user.id} className="hover:bg-gray-900/40 transition-colors">
                    <td className="px-4 py-3 font-semibold text-gray-100 flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-xs font-bold text-gray-300">
                        {user.firstName[0]}
                      </div>
                      <span>{user.firstName} {user.lastName}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-400">{user.email}</td>
                    <td className="px-4 py-3">
                      <Badge variant={user.role === Role.SUPER_ADMIN ? 'danger' : user.role === Role.MANAGER ? 'purple' : 'default'}>
                        {user.role === Role.SUPER_ADMIN ? 'Super Admin' : user.role === Role.MANAGER ? 'Manager' : 'Employee'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-300">
                      {user.department ? user.department.name : <span className="text-gray-400 italic">Global</span>}
                    </td>
                    <td className="px-4 py-3 text-gray-300">{user.jobTitle || '—'}</td>
                    <td className="px-4 py-3 text-gray-400">{user.phone || '—'}</td>
                    <td className="px-4 py-3 text-right space-x-1">
                      <button
                        onClick={() => openEditUserModal(user)}
                        className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-gray-800 rounded transition-colors"
                        title="Edit User"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Deactivate user "${user.firstName} ${user.lastName}"?`)) {
                            deleteUserMutation.mutate(user.id);
                          }
                        }}
                        className="p-1.5 text-gray-400 hover:text-rose-400 hover:bg-gray-800 rounded transition-colors"
                        title="Deactivate User"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Assign Manager Modal */}
      {isAssignManagerOpen && targetDeptForManager && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h2 className="text-base font-bold text-gray-100">
                Assign Manager to {targetDeptForManager.name}
              </h2>
              <button onClick={() => setIsAssignManagerOpen(false)} className="text-gray-400 hover:text-gray-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="p-2.5 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                {error}
              </div>
            )}

            <div className="space-y-3 text-xs">
              <p className="text-gray-400">
                Select an employee or manager to lead the <strong>{targetDeptForManager.name}</strong> department. Their role will be updated to Manager.
              </p>

              <div>
                <label className="text-gray-400 block mb-1 font-medium">Select Lead / Manager</label>
                <select
                  value={selectedManagerId}
                  onChange={(e) => setSelectedManagerId(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="" disabled>Choose team member</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.firstName} {u.lastName} ({u.email}) - {u.role}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-800">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsAssignManagerOpen(false)}>
                  Cancel
                </Button>
                <Button
                  size="sm"
                  disabled={!selectedManagerId}
                  isLoading={assignManagerMutation.isPending}
                  onClick={() =>
                    assignManagerMutation.mutate({
                      deptId: targetDeptForManager.id,
                      managerId: selectedManagerId,
                    })
                  }
                >
                  Assign as Manager
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Department Modal */}
      {isDeptModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h2 className="text-base font-bold text-gray-100">
                {editingDept ? 'Edit Department' : 'Create Department'}
              </h2>
              <button onClick={closeDeptModal} className="text-gray-400 hover:text-gray-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="p-2.5 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleDeptSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="text-gray-400 block mb-1 font-medium">Department Name *</label>
                <input
                  type="text"
                  required
                  value={deptName}
                  onChange={(e) => setDeptName(e.target.value)}
                  placeholder="e.g. AI & Cloud Solutions"
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              {!editingDept && (
                <div>
                  <label className="text-gray-400 block mb-1 font-medium">Department Code *</label>
                  <select
                    value={deptCode}
                    onChange={(e) => setDeptCode(e.target.value as DepartmentCode)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value={DepartmentCode.WEB_DEV}>WEB_DEV</option>
                    <option value={DepartmentCode.APP_DEV}>APP_DEV</option>
                    <option value={DepartmentCode.SOFTWARE_DEV}>SOFTWARE_DEV</option>
                    <option value={DepartmentCode.DIGITAL_MARKETING}>DIGITAL_MARKETING</option>
                    <option value={DepartmentCode.SOCIAL_MEDIA}>SOCIAL_MEDIA</option>
                  </select>
                </div>
              )}

              <div>
                <label className="text-gray-400 block mb-1 font-medium">Description</label>
                <textarea
                  rows={2}
                  value={deptDesc}
                  onChange={(e) => setDeptDesc(e.target.value)}
                  placeholder="Core service mandate..."
                  className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-gray-400 block mb-1 font-medium">Brand Theme Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={deptColor}
                    onChange={(e) => setDeptColor(e.target.value)}
                    className="w-8 h-8 rounded border border-gray-800 bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={deptColor}
                    onChange={(e) => setDeptColor(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-1.5 text-gray-200 font-mono text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-800">
                <Button type="button" variant="outline" size="sm" onClick={closeDeptModal}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  isLoading={createDeptMutation.isPending || updateDeptMutation.isPending}
                >
                  {editingDept ? 'Save Changes' : 'Create Department'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Modal */}
      {isUserModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h2 className="text-base font-bold text-gray-100">
                {editingUser ? 'Edit User / Member' : 'Onboard New Employee or Manager'}
              </h2>
              <button onClick={closeUserModal} className="text-gray-400 hover:text-gray-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="p-2.5 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleUserSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-400 block mb-1 font-medium">First Name *</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-gray-400 block mb-1 font-medium">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-400 block mb-1 font-medium">Work Email *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@arohon.com"
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-gray-400 block mb-1 font-medium">
                    {editingUser ? 'New Password (Optional)' : 'Password *'}
                  </label>
                  <input
                    type="password"
                    required={!editingUser}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-400 block mb-1 font-medium">Role *</label>
                  <select
                    value={userRole}
                    onChange={(e) => setUserRole(e.target.value as Role)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value={Role.EMPLOYEE}>Employee</option>
                    <option value={Role.MANAGER}>Manager</option>
                    <option value={Role.SUPER_ADMIN}>Super Admin</option>
                  </select>
                </div>
                <div>
                  <label className="text-gray-400 block mb-1 font-medium">Department</label>
                  <select
                    value={userDeptId}
                    onChange={(e) => setUserDeptId(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="">None (Global)</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-400 block mb-1 font-medium">Job Title</label>
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="e.g. Senior Frontend Dev"
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-gray-400 block mb-1 font-medium">Phone</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 555-0100"
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-gray-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-800">
                <Button type="button" variant="outline" size="sm" onClick={closeUserModal}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  isLoading={createUserMutation.isPending || updateUserMutation.isPending}
                >
                  {editingUser ? 'Save Changes' : 'Onboard User'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Department Team Modal */}
      <DepartmentTeamModal
        isOpen={!!viewDeptCode}
        onClose={() => {
          setViewDeptCode(null);
          setViewDeptName('');
        }}
        departmentCode={viewDeptCode}
        departmentName={viewDeptName}
      />
    </div>
  );
}
