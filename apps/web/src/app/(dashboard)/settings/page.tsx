'use client';

import React from 'react';
import { useAuth } from '../../../providers/AuthProvider';
import { Card, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Role } from '@arohon/shared';
import { User, Shield, Key, Bell, Database } from 'lucide-react';

export default function SettingsPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-100 tracking-tight">System & Account Settings</h1>
        <p className="text-xs text-gray-400 mt-1">
          Manage your agency credentials, permissions, notifications, and environment connections.
        </p>
      </div>

      {/* User Profile Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-4 h-4 text-blue-400" />
            <span>Profile Information</span>
          </CardTitle>
        </CardHeader>
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-gray-400 block mb-1">Full Name</label>
              <p className="font-semibold text-gray-200">{user?.firstName} {user?.lastName}</p>
            </div>
            <div>
              <label className="text-gray-400 block mb-1">Email Address</label>
              <p className="font-semibold text-gray-200">{user?.email}</p>
            </div>
            <div>
              <label className="text-gray-400 block mb-1">Phone Number</label>
              <p className="font-semibold text-cyan-400 font-mono">{user?.phone || 'Not provided'}</p>
            </div>
            <div>
              <label className="text-gray-400 block mb-1">Job Title / Role</label>
              <p className="font-semibold text-gray-200">{user?.jobTitle || user?.jobRole || 'Specialist'}</p>
            </div>
            <div>
              <label className="text-gray-400 block mb-1">Assigned System Role</label>
              <Badge variant={user?.role === Role.SUPER_ADMIN ? 'danger' : user?.role === Role.MANAGER ? 'purple' : 'default'}>
                {user?.role}
              </Badge>
            </div>
            <div>
              <label className="text-gray-400 block mb-1">Department Scope</label>
              <p className="font-semibold text-gray-200">
                {user?.departmentCode || 'Global (All Departments)'}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Security & Access */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span>Security & RBAC Enforcement</span>
          </CardTitle>
        </CardHeader>
        <div className="text-xs text-gray-300 space-y-2">
          <p className="text-gray-400">
            ArohonOS enforces strict server-side and database-level query scoping. Managers are isolated to their own department queries at the database layer.
          </p>
          <div className="mt-3 p-3 rounded-lg bg-gray-950 border border-gray-800 flex items-center justify-between">
            <span className="text-gray-400">Session Status</span>
            <span className="text-emerald-400 font-mono font-semibold">JWT Bearer Active</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
