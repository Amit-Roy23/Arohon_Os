'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../providers/AuthProvider';
import { apiClient } from '../../lib/api-client';
import { Role, IBossDashboardStats, IManagerDepartmentStats } from '@arohon/shared';
import { BossCommandCenter } from '../../components/dashboard/BossCommandCenter';
import { ManagerDashboard } from '../../components/dashboard/ManagerDashboard';

export default function DashboardPage() {
  const { user } = useAuth();
  const isBoss = user?.role === Role.SUPER_ADMIN;

  const { data: bossStats, isLoading: isBossLoading } = useQuery<IBossDashboardStats>({
    queryKey: ['dashboard', 'boss'],
    queryFn: () => apiClient<IBossDashboardStats>('/dashboard/boss/overview'),
    enabled: isBoss,
  });

  const { data: managerStats, isLoading: isManagerLoading } = useQuery<IManagerDepartmentStats>({
    queryKey: ['dashboard', 'manager', user?.departmentId],
    queryFn: () => apiClient<IManagerDepartmentStats>('/dashboard/manager/overview'),
    enabled: !isBoss && !!user?.departmentId,
  });

  if (isBoss) {
    return <BossCommandCenter stats={bossStats} isLoading={isBossLoading} />;
  }

  return <ManagerDashboard stats={managerStats} isLoading={isManagerLoading} />;
}
