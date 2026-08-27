'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../../providers/AuthProvider';
import { apiClient } from '../../../../lib/api-client';
import { Card } from '../../../../components/ui/Card';
import { Button } from '../../../../components/ui/Button';
import { XCircle, RefreshCw, LogOut, Mail, ArrowRight } from 'lucide-react';
import { AccountStatus } from '@arohon/shared';

export default function RejectedPage() {
  const { user, updateUser, logout } = useAuth();
  const router = useRouter();
  const [isResetting, setIsResetting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleReapply = async () => {
    setIsResetting(true);
    setError(null);

    try {
      const res = await apiClient<any>('/auth/onboarding/reapply', {
        method: 'POST',
        body: JSON.stringify({}),
      });

      updateUser({
        accountStatus: AccountStatus.PENDING_ROLE_SELECTION,
        jobRole: null,
        departmentId: null,
        rejectionReason: null,
      });

      router.push('/onboarding/select-role');
    } catch (err: any) {
      setError(err.message || 'Failed to re-apply. Please try again.');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-background">
      <div className="w-full max-w-md relative z-10 space-y-6">
        <Card className="p-6 border-gray-800/90 bg-gray-900/80 backdrop-blur-xl shadow-2xl text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-rose-600/15 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto shadow-xl shadow-rose-500/10">
            <XCircle className="w-7 h-7" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl font-bold text-gray-100 tracking-tight">
              Application Not Approved
            </h1>
            <p className="text-xs text-gray-400">
              Your signup request was rejected by the department lead.
            </p>
          </div>

          {/* Rejection Note */}
          <div className="p-4 rounded-xl bg-gray-950/80 border border-gray-800 text-left text-xs space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block">
              Reason / Admin Note
            </span>
            <p className="text-rose-300/90 leading-relaxed font-medium">
              {user?.rejectionReason || 'Registration details did not match expected onboarding roster or department capacity.'}
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
              {error}
            </div>
          )}

          <div className="p-3 rounded-lg bg-blue-950/20 border border-blue-900/40 text-left text-xs text-gray-400">
            <div className="flex items-center gap-2 text-blue-400 font-semibold mb-1">
              <Mail className="w-3.5 h-3.5" />
              <span>Contact Administrator</span>
            </div>
            <p className="text-[11px]">
              If you believe this is a mistake, contact your administrator at{' '}
              <span className="text-gray-200 font-mono">boss@arohon.com</span> or re-apply with an updated role below.
            </p>
          </div>

          <div className="space-y-2 pt-2">
            <Button
              onClick={handleReapply}
              isLoading={isResetting}
              className="w-full flex items-center justify-center gap-2"
            >
              <span>Re-apply with another Role</span>
              <ArrowRight className="w-4 h-4" />
            </Button>

            <button
              onClick={logout}
              className="w-full py-2 px-3 rounded-lg text-xs text-gray-400 hover:text-gray-200 hover:bg-gray-800/50 transition-colors flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}
