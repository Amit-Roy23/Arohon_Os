import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import {
  IBossDashboardStats,
  IManagerDepartmentStats,
  Role,
  AccountStatus,
  WorkItemType,
  WorkItemStatus,
  DepartmentCode,
} from '@arohon/shared';
import { AuthUserContext } from '../../common/utils/department-scope.util';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  /**
   * Generates Boss / Super Admin Command Center real-time metrics across all 6 departments.
   */
  async getBossOverview(): Promise<IBossDashboardStats> {
    const [
      totalEmployees,
      totalProjects,
      activeProjects,
      totalWorkItems,
      totalRosterCount,
      pendingApprovalsCount,
      allWorkItems,
      overdueWorkItemsList,
      departments,
    ] = await Promise.all([
      this.prisma.user.count({ where: { isActive: true, role: { not: Role.SUPER_ADMIN } } }),
      this.prisma.project.count(),
      this.prisma.project.count({ where: { status: { in: ['IN_PROGRESS', 'PLANNING', 'IN_REVIEW'] } } }),
      this.prisma.workItem.count(),
      this.prisma.employeeRoster.count(),
      this.prisma.user.count({ where: { accountStatus: AccountStatus.PENDING_APPROVAL } }),
      this.prisma.workItem.findMany({ select: { status: true, type: true } }),
      this.prisma.workItem.findMany({
        where: {
          dueDate: { lt: new Date() },
          status: { notIn: [WorkItemStatus.COMPLETED, WorkItemStatus.CLOSED, WorkItemStatus.POSTED, WorkItemStatus.APPROVED] as any },
        },
        include: {
          project: { select: { id: true, title: true, code: true } },
          department: { select: { id: true, name: true, code: true, color: true } },
          assignee: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
        },
        orderBy: { dueDate: 'asc' },
        take: 10,
      }),
      this.prisma.department.findMany({
        include: {
          _count: {
            select: { users: true, projects: true, workItems: true },
          },
          workItems: {
            select: { status: true, dueDate: true },
          },
        },
      }),
    ]);

    const workItemsByStatus: Record<string, number> = {};
    const workItemsByType: Record<WorkItemType, number> = {
      [WorkItemType.TASK]: 0,
      [WorkItemType.CALL_TASK]: 0,
      [WorkItemType.CONTENT_POST]: 0,
      [WorkItemType.DESIGN_REQUEST]: 0,
    };

    for (const item of allWorkItems) {
      workItemsByStatus[item.status] = (workItemsByStatus[item.status] || 0) + 1;
      if (workItemsByType[item.type as WorkItemType] !== undefined) {
        workItemsByType[item.type as WorkItemType]++;
      }
    }

    const departmentBreakdown = departments.map((d) => {
      const completedWorkItems = d.workItems.filter((w) =>
        [WorkItemStatus.COMPLETED, WorkItemStatus.CLOSED, WorkItemStatus.POSTED, WorkItemStatus.APPROVED].includes(w.status as any),
      ).length;
      const overdueWorkItems = d.workItems.filter(
        (w) =>
          w.dueDate &&
          new Date(w.dueDate) < new Date() &&
          ![WorkItemStatus.COMPLETED, WorkItemStatus.CLOSED, WorkItemStatus.POSTED, WorkItemStatus.APPROVED].includes(w.status as any),
      ).length;

      return {
        departmentId: d.id,
        departmentName: d.name,
        departmentCode: d.code as DepartmentCode,
        activeProjects: d._count.projects,
        totalWorkItems: d._count.workItems,
        completedWorkItems,
        overdueWorkItems,
        activeMembers: d._count.users,
      };
    });

    return {
      totalEmployees,
      totalProjects,
      activeProjects,
      totalWorkItems,
      totalRosterCount,
      pendingApprovalsCount,
      overdueWorkItemsCount: overdueWorkItemsList.length,
      workItemsByStatus,
      workItemsByType,
      overdueWorkItems: overdueWorkItemsList as any,
      departmentBreakdown,
    };
  }

  /**
   * Generates Department-specific KPIs for Team Leads / Managers.
   */
  async getManagerDepartmentOverview(user: AuthUserContext): Promise<IManagerDepartmentStats> {
    const departmentId = user.departmentId;

    const [
      totalTeamMembers,
      activeProjects,
      allWorkItems,
      overdueWorkItemsList,
      deptRecord,
      pendingApprovalsCount,
    ] = await Promise.all([
      this.prisma.user.count({ where: { isActive: true, role: { not: Role.SUPER_ADMIN } } }),
      this.prisma.project.findMany({
        where: { status: { not: 'COMPLETED' } },
        include: { department: true, client: true },
      }),
      this.prisma.workItem.findMany({
        include: {
          assignee: { select: { id: true, firstName: true, lastName: true, avatarUrl: true, jobRole: true, jobTitle: true } },
          project: { select: { id: true, title: true, code: true } },
          department: { select: { id: true, name: true, code: true, color: true } },
        },
        orderBy: { dueDate: 'asc' },
      }),
      this.prisma.workItem.findMany({
        where: {
          dueDate: { lt: new Date() },
          status: { notIn: [WorkItemStatus.COMPLETED, WorkItemStatus.CLOSED, WorkItemStatus.POSTED, WorkItemStatus.APPROVED] as any },
        },
        include: {
          project: { select: { id: true, title: true, code: true } },
          department: { select: { id: true, name: true, code: true, color: true } },
          assignee: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
        },
        orderBy: { dueDate: 'asc' },
        take: 10,
      }),
      departmentId ? this.prisma.department.findUnique({ where: { id: departmentId } }) : null,
      this.prisma.user.count({ where: { accountStatus: AccountStatus.PENDING_APPROVAL } }),
    ]);

    const workItemsByStatus: Record<string, number> = {};
    const workItemsByType: Record<WorkItemType, number> = {
      [WorkItemType.TASK]: 0,
      [WorkItemType.CALL_TASK]: 0,
      [WorkItemType.CONTENT_POST]: 0,
      [WorkItemType.DESIGN_REQUEST]: 0,
    };

    const now = new Date();
    const upcomingDeadlines: any[] = [];

    const closedStatuses = [
      WorkItemStatus.COMPLETED,
      WorkItemStatus.CLOSED,
      WorkItemStatus.POSTED,
      WorkItemStatus.APPROVED,
    ];

    for (const item of allWorkItems) {
      workItemsByStatus[item.status] = (workItemsByStatus[item.status] || 0) + 1;
      if (workItemsByType[item.type as WorkItemType] !== undefined) {
        workItemsByType[item.type as WorkItemType]++;
      }

      if (item.dueDate && !closedStatuses.includes(item.status as any)) {
        const due = new Date(item.dueDate);
        if (due >= now) {
          upcomingDeadlines.push(item);
        }
      }
    }

    return {
      departmentId: deptRecord?.id || '',
      departmentName: deptRecord?.name || 'All Operations & Teams',
      departmentCode: (deptRecord?.code as DepartmentCode) || DepartmentCode.WEB_DEV,
      totalTeamMembers,
      pendingApprovalsCount,
      activeProjectsCount: activeProjects.length,
      workItemsByStatus,
      workItemsByType,
      upcomingDeadlines: upcomingDeadlines.slice(0, 5),
      overdueWorkItems: overdueWorkItemsList.slice(0, 5) as any,
    };
  }
}
