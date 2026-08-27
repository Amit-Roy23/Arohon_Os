'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../../providers/AuthProvider';
import { apiClient } from '../../../../lib/api-client';
import { EmployeeRole, ROLE_DEPARTMENT_MAP } from '@arohon/shared';
import { Card } from '../../../../components/ui/Card';
import { Button } from '../../../../components/ui/Button';
import { Code, Terminal, Layers, PhoneCall, Share2, Palette, CheckCircle2, ArrowRight, LogOut } from 'lucide-react';

const ROLES_LIST = [
  {
    role: EmployeeRole.WEB_DEVELOPER,
    title: 'Web Developer',
    departmentName: 'Web Development',
    desc: 'Frontend web applications, Next.js portals, component libraries, and Jamstack builds.',
    icon: Code,
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
  },
  {
    role: EmployeeRole.SOFTWARE_DEVELOPER,
    title: 'Software Developer',
    departmentName: 'Software Development',
    desc: 'Backend APIs, NestJS services, databases, microservices, and system architecture.',
    icon: Terminal,
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
  },
  {
    role: EmployeeRole.FULL_STACK,
    title: 'Full Stack Developer',
    departmentName: 'Web Development',
    desc: 'End-to-end full stack web platforms, database schema to dynamic user interfaces.',
    icon: Layers,
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/10',
    border: 'border-indigo-500/30',
  },
  {
    role: EmployeeRole.TELECALLER,
    title: 'Telecaller',
    departmentName: 'Sales & Telecalling',
    desc: 'Outbound sales leads, client discovery calls, demo follow-ups, and pipeline updates.',
    icon: PhoneCall,
    color: 'text-cyan-400',
    bg: 'bg-cyan-500/10',
    border: 'border-cyan-500/30',
  },
  {
    role: EmployeeRole.SOCIAL_MEDIA_HANDLER,
    title: 'Social Media Handler',
    departmentName: 'Social Media Handling',
    desc: 'Content calendar posts, reel ideas, brand caption drafts, and platform engagement.',
    icon: Share2,
    color: 'text-pink-400',
    bg: 'bg-pink-500/10',
    border: 'border-pink-500/30',
  },
  {
    role: EmployeeRole.GRAPHICS_DESIGNER,
    title: 'Graphics Designer',
    departmentName: 'Digital Marketing',
    desc: 'Creative ad visual banners, branding assets, vector illustrations, and UI mockups.',
    icon: Palette,
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
  },
];

export default function SelectRolePage() {
  const { user, updateUser, logout } = useAuth();
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<EmployeeRole>(EmployeeRole.WEB_DEVELOPER);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await apiClient<any>('/auth/onboarding/select-role', {
        method: 'POST',
        body: JSON.stringify({ role: selectedRole }),
      });

      updateUser({
        jobRole: res.jobRole,
        accountStatus: res.accountStatus,
        departmentId: res.departmentId,
        departmentCode: res.departmentCode,
        jobTitle: res.jobTitle,
      });

      router.push('/onboarding/pending-approval');
    } catch (err: any) {
      setError(err.message || 'Failed to select role. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-background">
      <div className="w-full max-w-2xl relative z-10 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-xs">
                A
              </div>
              <h1 className="text-xl font-bold text-gray-100 tracking-tight">Select Your Job Role</h1>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Welcome, <span className="text-gray-200 font-semibold">{user?.firstName || 'Employee'}</span>! Choose your designated role to submit for manager approval.
            </p>
          </div>

          <button
            onClick={logout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-xs text-gray-400 hover:text-gray-200 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
            {error}
          </div>
        )}

        {/* Roles Selection Grid */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {ROLES_LIST.map((item) => {
              const Icon = item.icon;
              const isSelected = selectedRole === item.role;

              return (
                <div
                  key={item.role}
                  onClick={() => setSelectedRole(item.role)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all relative ${
                    isSelected
                      ? `${item.bg} ${item.border} ring-1 ring-blue-500`
                      : 'bg-gray-900/60 border-gray-800/80 hover:bg-gray-900 hover:border-gray-700'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${item.bg} ${item.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-100">{item.title}</p>
                        <span className="text-[10px] text-gray-400 font-medium">
                          Dept: {item.departmentName}
                        </span>
                      </div>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-2.5 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="p-4 rounded-xl bg-gray-900/40 border border-gray-800 flex items-center justify-between">
            <div className="text-xs text-gray-400">
              Selected Role routes to the designated <span className="text-gray-200 font-medium">Department Manager</span> for verification.
            </div>
            <Button type="submit" isLoading={isLoading}>
              <span>Submit for Approval</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
