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
            workItems: true,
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
        workItems: {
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

    return project;
  }

  async create(user: AuthUserContext, dto: CreateProjectDto) {
    let targetDepartmentId = dto.departmentId || user.departmentId;
    if (!targetDepartmentId) {
      const defaultDept = await this.prisma.department.findFirst();
      targetDepartmentId = defaultDept?.id!;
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
    await this.findById(user, id);

    return this.prisma.project.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status,
        clientId: dto.clientId,
        departmentId: dto.departmentId,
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
