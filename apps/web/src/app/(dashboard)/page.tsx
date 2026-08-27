'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../providers/AuthProvider';
import { Role } from '@arohon/shared';

export default function RootRedirectPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.replace('/login');
      } else if (user.role === Role.SUPER_ADMIN) {
        router.replace('/admin');
      } else if (user.role === Role.MANAGER) {
        router.replace('/manager');
      } else {
        router.replace('/my-tasks');
      }
    }
  }, [user, isLoading, router]);

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
        <p className="text-xs text-gray-400 font-medium">Navigating to your workspace...</p>
      </div>
    </div>
  );
}

