import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { IBossDashboardStats, IManagerDepartmentStats, Role, TaskStatus, TaskPriority, DepartmentCode } from '@arohon/shared';
import { AuthUserContext } from '../../common/utils/department-scope.util';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  /**
   * Generates Boss / Super Admin Command Center real-time metrics across all 5 departments.
   */
  async getBossOverview(): Promise<IBossDashboardStats> {
    const [
      totalEmployees,
      activeProjects,
      totalTasksToday,
      overdueTasksCount,
      departments,
      recentAuditLogs,
    ] = await Promise.all([
      this.prisma.user.count({ where: { isActive: true, role: { not: Role.SUPER_ADMIN } } }),
      this.prisma.project.count({ where: { status: { in: ['IN_PROGRESS', 'PLANNING', 'IN_REVIEW'] } } }),
      this.prisma.task.count({ where: { status: { not: TaskStatus.COMPLETED } } }),
      this.prisma.task.count({
        where: {
          dueDate: { lt: new Date() },
          status: { not: TaskStatus.COMPLETED },
        },
      }),
      this.prisma.department.findMany({
        include: {
          _count: {
            select: { users: true, projects: true, tasks: true },
          },
          tasks: {
            select: { status: true, dueDate: true },
          },
        },
      }),
      this.prisma.auditLog.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { firstName: true, lastName: true, avatarUrl: true } },
        },
      }),
    ]);

    const departmentBreakdown = departments.map((d) => {
      const completedTasks = d.tasks.filter((t) => t.status === TaskStatus.COMPLETED).length;
      const overdueTasks = d.tasks.filter(
        (t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== TaskStatus.COMPLETED,
      ).length;

      return {
        departmentId: d.id,
        departmentName: d.name,
        departmentCode: d.code as DepartmentCode,
        activeProjects: d._count.projects,
        totalTasks: d._count.tasks,
        completedTasks,
        overdueTasks,
        activeMembers: d._count.users,
      };
    });

    const recentActivity = recentAuditLogs.map((log) => ({
      id: log.id,
      action: log.action,
      entity: log.entity,
      entityId: log.entityId,
      userName: log.user ? `${log.user.firstName} ${log.user.lastName}` : 'System',
      userAvatar: log.user?.avatarUrl,
      timestamp: log.createdAt,
    }));

    return {
      totalEmployees,
      activeProjects,
      totalTasksToday,
      overdueTasksCount,
      departmentBreakdown,
      recentActivity,
    };
  }

  /**
   * Generates Department-specific KPIs for Team Leads / Managers.
   */
  async getManagerDepartmentOverview(user: AuthUserContext): Promise<IManagerDepartmentStats> {
    const departmentId = user.departmentId;
    const department = await this.prisma.department.findUnique({
      where: { id: departmentId || undefined },
      include: {
        users: true,
        projects: { where: { status: { not: 'COMPLETED' } } },
        tasks: {
          include: {
            assignee: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
            project: { select: { id: true, title: true, code: true } },
          },
        },
      },
    });

    if (!department) {
      throw new Error('Department not found for manager');
    }

    const tasksByStatus: Record<TaskStatus, number> = {
      [TaskStatus.TODO]: 0,
      [TaskStatus.IN_PROGRESS]: 0,
      [TaskStatus.IN_REVIEW]: 0,
      [TaskStatus.BLOCKED]: 0,
      [TaskStatus.COMPLETED]: 0,
    };

    const tasksByPriority: Record<TaskPriority, number> = {
      [TaskPriority.LOW]: 0,
      [TaskPriority.MEDIUM]: 0,
      [TaskPriority.HIGH]: 0,
      [TaskPriority.URGENT]: 0,
    };

    const now = new Date();
    const upcomingDeadlines: any[] = [];
    const overdueTasks: any[] = [];

    for (const t of department.tasks) {
      if (tasksByStatus[t.status as TaskStatus] !== undefined) {
        tasksByStatus[t.status as TaskStatus]++;
      }
      if (tasksByPriority[t.priority as TaskPriority] !== undefined) {
        tasksByPriority[t.priority as TaskPriority]++;
      }

      if (t.dueDate && t.status !== TaskStatus.COMPLETED) {
        const due = new Date(t.dueDate);
        if (due < now) {
          overdueTasks.push(t);
        } else {
          upcomingDeadlines.push(t);
        }
      }
    }

    return {
      departmentId: department.id,
      departmentName: department.name,
      departmentCode: department.code as DepartmentCode,
      totalTeamMembers: department.users.length,
      activeProjectsCount: department.projects.length,
      tasksByStatus,
      tasksByPriority,
      upcomingDeadlines: upcomingDeadlines.slice(0, 5),
      overdueTasks: overdueTasks.slice(0, 5),
    };
  }
}
