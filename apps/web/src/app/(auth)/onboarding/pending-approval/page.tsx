'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../../providers/AuthProvider';
import { apiClient } from '../../../../lib/api-client';
import { Card } from '../../../../components/ui/Card';
import { Button } from '../../../../components/ui/Button';
import { Clock, RefreshCw, LogOut, CheckCircle2 } from 'lucide-react';
import { AccountStatus, ROLE_LABELS } from '@arohon/shared';

export default function PendingApprovalPage() {
  const { user, updateUser, logout, getRoleRedirect } = useAuth();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const checkStatus = useCallback(async (isManual = false) => {
    if (isManual) setIsChecking(true);
    setStatusMessage(null);

    try {
      const refreshed = await apiClient<any>('/auth/me');
      updateUser(refreshed);

      if (refreshed.accountStatus === AccountStatus.ACTIVE) {
        setStatusMessage('🎉 Account approved! Redirecting to your workspace...');
        setTimeout(() => {
          router.push(getRoleRedirect(refreshed));
        }, 800);
      } else if (refreshed.accountStatus === AccountStatus.REJECTED) {
        router.push('/onboarding/rejected');
      } else if (isManual) {
        setStatusMessage('Your application is currently under review by the Super Admin.');
      }
    } catch (err: any) {
      if (isManual) {
        setStatusMessage('Unable to check status right now. Please try again.');
      }
    } finally {
      if (isManual) setIsChecking(false);
    }
  }, [updateUser, router, getRoleRedirect]);

  // Auto-poll approval status every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      checkStatus(false);
    }, 3000);

    return () => clearInterval(interval);
  }, [checkStatus]);

  const roleLabel = user?.jobRole ? ROLE_LABELS[user.jobRole] : 'Team Member';

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-background">
      <div className="w-full max-w-md relative z-10 space-y-6">
        {/* Waiting Card */}
        <Card className="p-6 border-gray-800/90 bg-gray-900/80 backdrop-blur-xl shadow-2xl text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-blue-600/15 border border-blue-500/30 text-blue-400 flex items-center justify-center mx-auto shadow-xl shadow-blue-500/10">
            <Clock className="w-7 h-7 animate-pulse" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl font-bold text-gray-100 tracking-tight">
              Application Under Review
            </h1>
            <p className="text-xs text-gray-400">
              Your signup request for <span className="text-blue-400 font-semibold">{roleLabel}</span> has been submitted for Super Admin approval.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-gray-950/70 border border-gray-800 text-left text-xs space-y-2">
            <div className="flex items-center justify-between text-gray-400">
              <span>Applicant:</span>
              <span className="text-gray-200 font-medium">{user?.firstName} {user?.lastName}</span>
            </div>
            <div className="flex items-center justify-between text-gray-400">
              <span>Work Email:</span>
              <span className="text-gray-200 font-mono text-[11px]">{user?.email}</span>
            </div>
            <div className="flex items-center justify-between text-gray-400">
              <span>Status:</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/25">
                PENDING APPROVAL
              </span>
            </div>
          </div>

          {statusMessage && (
            <div className="p-3 rounded-lg bg-gray-950 border border-gray-800 text-xs text-gray-300">
              {statusMessage}
            </div>
          )}

          <div className="space-y-2 pt-2">
            <Button
              onClick={() => checkStatus(true)}
              isLoading={isChecking}
              className="w-full flex items-center justify-center gap-2"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
              <span>Check Approval Status</span>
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
