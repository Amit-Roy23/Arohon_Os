import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { RealtimeGateway } from '../../gateway/realtime.gateway';
import {
  CreateWorkItemDto,
  UpdateWorkItemDto,
  WorkItemType,
  WorkItemStatus,
  TaskPriority,
  Role,
  VALID_STATUSES_PER_TYPE,
} from '@arohon/shared';
import { applyDepartmentScope, AuthUserContext } from '../../common/utils/department-scope.util';

@Injectable()
export class WorkItemsService {
  constructor(
    private prisma: PrismaService,
    private realtimeGateway: RealtimeGateway,
  ) {}

  async findAll(
    user: AuthUserContext,
    options: {
      type?: WorkItemType;
      projectId?: string;
      departmentId?: string;
      status?: WorkItemStatus;
      priority?: TaskPriority;
      assigneeId?: string;
    } = {},
  ) {
    let baseWhere: any = {};
    if (options.type) baseWhere.type = options.type;
    if (options.projectId) baseWhere.projectId = options.projectId;
    if (options.departmentId) baseWhere.departmentId = options.departmentId;
    if (options.status) baseWhere.status = options.status;
    if (options.priority) baseWhere.priority = options.priority;
    if (options.assigneeId) baseWhere.assigneeId = options.assigneeId;

    // Database-level query scoping: Employee sees only their assigned work items
    if (user.role === Role.EMPLOYEE) {
      baseWhere.assigneeId = user.id;
    }

    // Manager is locked to their department
    const scopedWhere = applyDepartmentScope(user, baseWhere);

    return this.prisma.workItem.findMany({
      where: scopedWhere,
      include: {
        project: { select: { id: true, title: true, code: true } },
        department: { select: { id: true, name: true, code: true, color: true } },
        assignee: { select: { id: true, firstName: true, lastName: true, avatarUrl: true, jobTitle: true, jobRole: true } },
        creator: { select: { id: true, firstName: true, lastName: true } },
        comments: {
          include: {
            author: { select: { id: true, firstName: true, lastName: true, avatarUrl: true, role: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
        attachments: true,
        _count: { select: { comments: true } },
      },
      orderBy: [{ order: 'asc' }, { dueDate: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async findById(user: AuthUserContext, id: string) {
    const item = await this.prisma.workItem.findUnique({
      where: { id },
      include: {
        project: true,
        department: true,
        assignee: true,
        creator: true,
        comments: {
          include: {
            author: { select: { id: true, firstName: true, lastName: true, avatarUrl: true, role: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
        attachments: {
          include: {
            uploader: { select: { id: true, firstName: true, lastName: true } },
          },
        },
      },
    });

    if (!item) {
      throw new NotFoundException(`WorkItem with ID ${id} not found`);
    }

    // Employee can only view their assigned work items
    if (user.role === Role.EMPLOYEE && item.assigneeId !== user.id) {
      throw new ForbiddenException('Access denied: You can only view work items assigned to you');
    }

    return item;
  }

  async create(user: AuthUserContext, dto: CreateWorkItemDto) {
    if (user.role === Role.EMPLOYEE) {
      throw new ForbiddenException('Employees cannot create work items');
    }

    const type = dto.type || WorkItemType.TASK;

    // Strict Service-Layer Status Validation per WorkItemType
    const validStatuses = VALID_STATUSES_PER_TYPE[type];
    let status = dto.status;
    if (!status) {
      // Pick default initial status based on type
      if (type === WorkItemType.TASK) status = WorkItemStatus.TODO;
      else if (type === WorkItemType.CALL_TASK) status = WorkItemStatus.NOT_CALLED;
      else if (type === WorkItemType.CONTENT_POST) status = WorkItemStatus.DRAFT;
      else if (type === WorkItemType.DESIGN_REQUEST) status = WorkItemStatus.REQUESTED;
    } else if (!validStatuses.includes(status)) {
      throw new BadRequestException(
        `Invalid status '${status}' for WorkItem type '${type}'. Allowed statuses: ${validStatuses.join(', ')}`,
      );
    }

    let departmentId = dto.departmentId || user.departmentId;

    if (!departmentId) {
      // Fallback to first department if not specified
      const defaultDept = await this.prisma.department.findFirst();
      departmentId = defaultDept?.id;
    }

    if (!departmentId) {
      throw new BadRequestException('departmentId is required');
    }

    // If project is linked, ensure project exists
    if (dto.projectId) {
      const project = await this.prisma.project.findUnique({
        where: { id: dto.projectId },
      });
      if (!project) {
        throw new NotFoundException('Linked Project not found');
      }
    }

    // If assignee provided, ensure assignee exists
    if (dto.assigneeId) {
      const assignee = await this.prisma.user.findUnique({
        where: { id: dto.assigneeId },
      });
      if (!assignee) {
        throw new NotFoundException('Assignee user not found');
      }
    }

    const createdItem = await this.prisma.workItem.create({
      data: {
        type,
        status: status as any,
        title: dto.title.trim(),
        description: dto.description?.trim() || null,
        priority: dto.priority || TaskPriority.MEDIUM,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        estimatedHours: dto.estimatedHours,
        projectId: dto.projectId || null,
        departmentId,
        assigneeId: dto.assigneeId || null,
        creatorId: user.id,

        // Role-specific fields
        contactName: dto.contactName?.trim() || null,
        phone: dto.phone?.trim() || null,
        callPurpose: dto.callPurpose?.trim() || null,
        callNotes: dto.callNotes?.trim() || null,
        platform: dto.platform?.trim() || null,
        requestedBy: dto.requestedBy?.trim() || null,
        metadata: dto.metadata || null,
      },
      include: {
        project: true,
        department: true,
        assignee: true,
        creator: true,
      },
    });

    this.realtimeGateway.emitTaskUpdated(departmentId, createdItem);

    if (createdItem.assigneeId) {
      try {
        await this.prisma.notification.create({
          data: {
            userId: createdItem.assigneeId,
            title: 'New Work Item Assigned',
            message: `You have been assigned to "${createdItem.title}"`,
            type: 'TASK_ASSIGNED',
            link: '/my-tasks',
          },
        });
      } catch (err) {
        // Non-blocking notification creation
      }
    }

    return createdItem;
  }

  async update(user: AuthUserContext, id: string, dto: UpdateWorkItemDto) {
    const existing = await this.findById(user, id);

    // Strict status validation if status is changing
    if (dto.status) {
      const validStatuses = VALID_STATUSES_PER_TYPE[existing.type as WorkItemType];
      if (!validStatuses.includes(dto.status)) {
        throw new BadRequestException(
          `Invalid status '${dto.status}' for WorkItem type '${existing.type}'. Allowed statuses: ${validStatuses.join(', ')}`,
        );
      }
    }

    // Employee can only update status and callNotes/description
    if (user.role === Role.EMPLOYEE) {
      if (existing.assigneeId !== user.id) {
        throw new ForbiddenException('You can only update work items assigned to you');
      }

      const updated = await this.prisma.workItem.update({
        where: { id },
        data: {
          status: dto.status as any,
          callNotes: dto.callNotes !== undefined ? dto.callNotes : existing.callNotes,
        },
        include: {
          project: true,
          department: true,
          assignee: true,
        },
      });

      this.realtimeGateway.emitTaskUpdated(updated.departmentId, updated);
      return updated;
    }

    const data: any = {};
    if (dto.title !== undefined) data.title = dto.title.trim();
    if (dto.description !== undefined) data.description = dto.description?.trim() || null;
    if (dto.priority !== undefined) data.priority = dto.priority;
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.assigneeId !== undefined) data.assigneeId = dto.assigneeId || null;
    if (dto.projectId !== undefined) data.projectId = dto.projectId || null;
    if (dto.dueDate !== undefined) data.dueDate = dto.dueDate ? new Date(dto.dueDate) : null;
    if (dto.estimatedHours !== undefined) data.estimatedHours = dto.estimatedHours;
    if (dto.order !== undefined) data.order = dto.order;

    // Role-specific fields
    if (dto.contactName !== undefined) data.contactName = dto.contactName?.trim() || null;
    if (dto.phone !== undefined) data.phone = dto.phone?.trim() || null;
    if (dto.callPurpose !== undefined) data.callPurpose = dto.callPurpose?.trim() || null;
    if (dto.callNotes !== undefined) data.callNotes = dto.callNotes?.trim() || null;
    if (dto.platform !== undefined) data.platform = dto.platform?.trim() || null;
    if (dto.requestedBy !== undefined) data.requestedBy = dto.requestedBy?.trim() || null;

    const updated = await this.prisma.workItem.update({
      where: { id },
      data,
      include: {
        project: true,
        department: true,
        assignee: true,
      },
    });

    this.realtimeGateway.emitTaskUpdated(updated.departmentId, updated);

    if (dto.assigneeId && dto.assigneeId !== existing.assigneeId) {
      try {
        await this.prisma.notification.create({
          data: {
            userId: dto.assigneeId,
            title: 'Work Item Assigned',
            message: `You have been assigned to "${updated.title}"`,
            type: 'TASK_ASSIGNED',
            link: '/my-tasks',
          },
        });
      } catch (err) {
        // Non-blocking
      }
    }

    return updated;
  }

  async delete(user: AuthUserContext, id: string) {
    await this.findById(user, id);

    if (user.role !== Role.SUPER_ADMIN && user.role !== Role.MANAGER) {
      throw new ForbiddenException('Only Super Admin or Department Manager can delete work items');
    }

    return this.prisma.workItem.delete({
      where: { id },
    });
  }

  async addComment(user: AuthUserContext, workItemId: string, content: string) {
    const item = await this.findById(user, workItemId);

    return this.prisma.workItemComment.create({
      data: {
        workItemId: item.id,
        authorId: user.id,
        content: content.trim(),
      },
      include: {
        author: {
          select: { id: true, firstName: true, lastName: true, avatarUrl: true, role: true },
        },
      },
    });
  }

  async getComments(user: AuthUserContext, workItemId: string) {
    const item = await this.findById(user, workItemId);

    return this.prisma.workItemComment.findMany({
      where: { workItemId: item.id },
      include: {
        author: {
          select: { id: true, firstName: true, lastName: true, avatarUrl: true, role: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }
}
