'use client';

import React, { useState } from 'react';
import {
  Users,
  FolderKanban,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Globe,
  Smartphone,
  Code2,
  TrendingUp,
  Share2,
  PhoneCall,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import { StatCard } from '../ui/StatCard';
import { Card } from '../ui/Card';
import { IBossDashboardStats, DepartmentCode } from '@arohon/shared';
import { DEPARTMENT_CONFIG } from '../../lib/constants';
import { DepartmentTeamModal } from './DepartmentTeamModal';

interface BossCommandCenterProps {
  stats?: IBossDashboardStats;
  isLoading?: boolean;
}

export function BossCommandCenter({ stats, isLoading }: BossCommandCenterProps) {
  const [selectedDeptCode, setSelectedDeptCode] = useState<DepartmentCode | null>(null);
  const [selectedDeptName, setSelectedDeptName] = useState<string>('');

  const departmentIcons: Record<DepartmentCode, any> = {
    [DepartmentCode.WEB_DEV]: Globe,
    [DepartmentCode.APP_DEV]: Smartphone,
    [DepartmentCode.SOFTWARE_DEV]: Code2,
    [DepartmentCode.DIGITAL_MARKETING]: TrendingUp,
    [DepartmentCode.SOCIAL_MEDIA]: Share2,
    [DepartmentCode.SALES_TELECALLING]: PhoneCall,
  };

  const handleOpenDeptModal = (code: DepartmentCode, name: string) => {
    setSelectedDeptCode(code);
    setSelectedDeptName(name);
  };

  const handleCloseDeptModal = () => {
    setSelectedDeptCode(null);
    setSelectedDeptName('');
  };

  return (
    <div className="space-y-6">
      {/* Boss Command Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-100 tracking-tight">
              Boss Command Center
            </h1>
            <span className="px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-mono font-medium">
              Bird's-Eye View
            </span>
          </div>
          <p className="text-sm text-gray-400 mt-1">
            Real-time cross-department operations, project health, and workforce productivity.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/admin/tasks"
            className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium shadow-lg shadow-blue-500/20 transition-all inline-flex items-center gap-2"
          >
            <span>Assign New Work Item</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Workforce"
          value={stats?.totalEmployees || 0}
          subtitle="Across 6 departments"
          icon={Users}
          accentColor="#3B82F6"
        />
        <StatCard
          title="Expected Roster"
          value={stats?.totalRosterCount || 0}
          subtitle="Pre-configured hires"
          icon={FolderKanban}
          accentColor="#8B5CF6"
        />
        <StatCard
          title="Total Work Items"
          value={stats?.totalWorkItems || 0}
          subtitle="Assigned across teams"
          icon={CheckCircle2}
          accentColor="#10B981"
        />
        <StatCard
          title="Overdue Items"
          value={stats?.overdueWorkItemsCount || 0}
          subtitle="Requires attention"
          icon={AlertTriangle}
          accentColor="#F43F5E"
        />
      </div>

      {/* 6 Departments Workload Matrix */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-semibold text-gray-100 flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <span>Department Workload & Delivery Health</span>
            </h2>
            <p className="text-xs text-gray-400">
              Live capacity and active deliverables. Click any department to view its employee roster.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(stats?.departmentBreakdown || []).map((dept) => {
            const config = DEPARTMENT_CONFIG[dept.departmentCode] || {
              color: '#3B82F6',
              slug: 'web-development',
            };
            const Icon = departmentIcons[dept.departmentCode] || Globe;
            const completionRate =
              dept.totalWorkItems > 0 ? Math.round((dept.completedWorkItems / dept.totalWorkItems) * 100) : 0;

            return (
              <Card
                key={dept.departmentId}
                onClick={() => handleOpenDeptModal(dept.departmentCode, dept.departmentName)}
                className="relative overflow-hidden hover:border-gray-600 hover:shadow-xl hover:shadow-blue-500/5 transition-all flex flex-col justify-between cursor-pointer group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div
                      className="p-2 rounded-lg transition-transform group-hover:scale-110"
                      style={{ backgroundColor: `${config.color}15`, color: config.color }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-mono font-medium text-gray-400 group-hover:text-blue-400 flex items-center gap-1 transition-colors">
                      <span>{dept.activeMembers} Members</span>
                      <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-gray-100 group-hover:text-white transition-colors">
                    {dept.departmentName}
                  </h3>

                  <div className="mt-4 space-y-2 text-xs">
                    <div className="flex justify-between text-gray-400">
                      <span>Active Projects:</span>
                      <span className="font-semibold text-gray-200">{dept.activeProjects}</span>
                    </div>
                    <div className="flex justify-between text-gray-400">
                      <span>Total Work Items:</span>
                      <span className="font-semibold text-gray-200">{dept.totalWorkItems}</span>
                    </div>
                    <div className="flex justify-between text-gray-400">
                      <span>Overdue Items:</span>
                      <span
                        className={dept.overdueWorkItems > 0 ? 'font-bold text-rose-400' : 'text-emerald-400'}
                      >
                        {dept.overdueWorkItems}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-800/80">
                  <div className="flex justify-between text-[11px] text-gray-400 mb-1">
                    <span>Item Completion</span>
                    <span>{completionRate}%</span>
                  </div>
                  <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-1.5 rounded-full transition-all"
                      style={{ width: `${completionRate}%`, backgroundColor: config.color }}
                    />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Department Team Modal */}
      <DepartmentTeamModal
        isOpen={!!selectedDeptCode}
        onClose={handleCloseDeptModal}
        departmentCode={selectedDeptCode}
        departmentName={selectedDeptName}
      />
    </div>
  );
}
