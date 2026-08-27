'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../../providers/AuthProvider';
import { Role } from '@arohon/shared';

export default function ManagerApprovalsRedirect() {
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    if (user?.role === Role.SUPER_ADMIN) {
      router.replace('/admin/roster');
    } else {
      router.replace('/manager');
    }
  }, [user, router]);

  return (
    <div className="flex items-center justify-center min-h-[40vh] text-xs text-gray-400">
      Redirecting to approvals dashboard...
    </div>
  );
}
