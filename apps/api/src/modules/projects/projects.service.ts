import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateProjectDto, ProjectStatus, Role } from '@arohon/shared';
import { applyDepartmentScope, AuthUserContext } from '../../common/utils/department-scope.util';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Fetches projects with database query-level scoping applied for Managers.
   */
  async findAll(user: AuthUserContext, status?: ProjectStatus, departmentId?: string) {
    let baseWhere: any = {};
    if (status) baseWhere.status = status;
    if (departmentId) baseWhere.departmentId = departmentId;

    // Database-level query scoping: Manager is strictly locked to their departmentId
    const scopedWhere = applyDepartmentScope(user, baseWhere);

    return this.prisma.project.findMany({
      where: scopedWhere,
      include: {
        department: true,
        client: true,
        _count: {
          select: {
            tasks: true,
            members: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(user: AuthUserContext, id: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        department: true,
        client: true,
        milestones: { orderBy: { dueDate: 'asc' } },
        members: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                avatarUrl: true,
                role: true,
                jobTitle: true,
              },
            },
          },
        },
        tasks: {
          include: {
            assignee: {
              select: { id: true, firstName: true, lastName: true, avatarUrl: true },
            },
          },
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    // Database query security check: Manager cannot view projects outside their department
    if (user.role === Role.MANAGER && project.departmentId !== user.departmentId) {
      throw new ForbiddenException(
        `Access denied: Manager of department '${user.departmentId}' cannot access project in department '${project.departmentId}'`,
      );
    }

    return project;
  }

  async create(user: AuthUserContext, dto: CreateProjectDto) {
    // If user is Manager, force target department to their assigned department
    let targetDepartmentId = dto.departmentId;
    if (user.role === Role.MANAGER) {
      targetDepartmentId = user.departmentId!;
    }

    return this.prisma.project.create({
      data: {
        title: dto.title,
        code: dto.code.toUpperCase(),
        description: dto.description,
        status: dto.status || ProjectStatus.PLANNING,
        clientId: dto.clientId,
        departmentId: targetDepartmentId,
        startDate: dto.startDate ? new Date(dto.startDate) : new Date(),
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        budget: dto.budget,
      },
      include: {
        department: true,
        client: true,
      },
    });
  }

  async update(user: AuthUserContext, id: string, dto: Partial<CreateProjectDto>) {
    // 1. Verify existence and enforce department scoping on single-resource lookup
    const project = await this.findById(user, id);

    // 2. Prevent Manager from attempting cross-department reassignments
    if (user.role === Role.MANAGER && dto.departmentId && dto.departmentId !== user.departmentId) {
      throw new ForbiddenException('Managers cannot transfer projects to another department');
    }

    return this.prisma.project.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status,
        clientId: dto.clientId,
        departmentId: user.role === Role.SUPER_ADMIN ? dto.departmentId : undefined,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        dueDate: dto.dueDate !== undefined ? (dto.dueDate ? new Date(dto.dueDate) : null) : undefined,
        budget: dto.budget,
      },
      include: {
        department: true,
        client: true,
      },
    });
  }

  async delete(user: AuthUserContext, id: string) {
    // 1. Verify existence & department scoping
    const project = await this.findById(user, id);

    if (user.role !== Role.SUPER_ADMIN && user.role !== Role.MANAGER) {
      throw new ForbiddenException('Only Super Admin (Boss) or Department Manager can delete projects');
    }

    return this.prisma.project.delete({
      where: { id },
    });
  }
}
