import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { RealtimeGateway } from '../../gateway/realtime.gateway';
import { CreateTaskDto, UpdateTaskDto, TaskStatus, TaskPriority, Role, AttachmentType } from '@arohon/shared';
import { applyDepartmentScope, AuthUserContext } from '../../common/utils/department-scope.util';

@Injectable()
export class TasksService {
  constructor(
    private prisma: PrismaService,
    private realtimeGateway: RealtimeGateway,
  ) {}

  async findAll(
    user: AuthUserContext,
    options: {
      projectId?: string;
      departmentId?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      assigneeId?: string;
    } = {},
  ) {
    let baseWhere: any = {};
    if (options.projectId) baseWhere.projectId = options.projectId;
    if (options.departmentId) baseWhere.departmentId = options.departmentId;
    if (options.status) baseWhere.status = options.status;
    if (options.priority) baseWhere.priority = options.priority;
    if (options.assigneeId) baseWhere.assigneeId = options.assigneeId;

    // Database-level query scoping: Manager is locked to their department
    const scopedWhere = applyDepartmentScope(user, baseWhere);

    return this.prisma.task.findMany({
      where: scopedWhere,
      include: {
        project: { select: { id: true, title: true, code: true } },
        department: { select: { id: true, name: true, code: true, color: true } },
        assignee: { select: { id: true, firstName: true, lastName: true, avatarUrl: true, jobTitle: true } },
        creator: { select: { id: true, firstName: true, lastName: true } },
        subtasks: { orderBy: { order: 'asc' } },
        attachments: true,
        _count: { select: { comments: true } },
      },
      orderBy: [{ order: 'asc' }, { dueDate: 'asc' }],
    });
  }

  async findById(user: AuthUserContext, id: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        project: true,
        department: true,
        assignee: true,
        creator: true,
        subtasks: true,
        comments: {
          include: {
            author: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
        attachments: {
          include: {
            uploader: { select: { id: true, firstName: true, lastName: true } },
          },
        },
      },
    });

    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    // Database-level security check: Manager cannot view single tasks outside their department
    if (user.role === Role.MANAGER && task.departmentId !== user.departmentId) {
      throw new ForbiddenException(
        `Access denied: Manager of department '${user.departmentId}' cannot view task in department '${task.departmentId}'`,
      );
    }

    return task;
  }

  async create(user: AuthUserContext, dto: CreateTaskDto) {
    const project = await this.prisma.project.findUnique({
      where: { id: dto.projectId },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    // If Manager, ensure project belongs to their department
    if (user.role === Role.MANAGER && project.departmentId !== user.departmentId) {
      throw new ForbiddenException('Cannot create tasks in projects outside your department');
    }

    const task = await this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status || TaskStatus.TODO,
        priority: dto.priority || TaskPriority.MEDIUM,
        projectId: dto.projectId,
        departmentId: project.departmentId,
        assigneeId: dto.assigneeId,
        creatorId: user.id,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        estimatedHours: dto.estimatedHours,
      },
      include: {
        project: true,
        department: true,
        assignee: true,
      },
    });

    // Realtime notification & update
    this.realtimeGateway.emitTaskUpdated(project.departmentId, task);

    return task;
  }

  async update(user: AuthUserContext, id: string, dto: UpdateTaskDto) {
    // 1. Enforce department scoping on single-resource lookup
    const existing = await this.findById(user, id);

    const updated = await this.prisma.task.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status,
        priority: dto.priority,
        assigneeId: dto.assigneeId,
        dueDate: dto.dueDate !== undefined ? (dto.dueDate ? new Date(dto.dueDate) : null) : undefined,
        estimatedHours: dto.estimatedHours,
        order: dto.order,
      },
      include: {
        project: true,
        department: true,
        assignee: true,
      },
    });

    // Broadcast real-time update to department & boss dashboard
    this.realtimeGateway.emitTaskUpdated(updated.departmentId, updated);

    return updated;
  }

  async delete(user: AuthUserContext, id: string) {
    // 1. Enforce department scoping on single-resource lookup
    const existing = await this.findById(user, id);

    if (user.role !== Role.SUPER_ADMIN && user.role !== Role.MANAGER) {
      throw new ForbiddenException('Only Boss or Department Manager can delete tasks');
    }

    return this.prisma.task.delete({
      where: { id },
    });
  }

  async addAttachment(
    user: AuthUserContext,
    taskId: string,
    fileData: {
      fileName: string;
      fileSize: number;
      mimeType: string;
      fileUrl: string;
      storageKey: string;
      attachmentType?: AttachmentType;
    },
  ) {
    const task = await this.findById(user, taskId);

    return this.prisma.taskAttachment.create({
      data: {
        taskId: task.id,
        fileName: fileData.fileName,
        fileSize: fileData.fileSize,
        mimeType: fileData.mimeType,
        fileUrl: fileData.fileUrl,
        storageKey: fileData.storageKey,
        attachmentType: fileData.attachmentType || AttachmentType.DOCUMENT,
        uploaderId: user.id,
      },
    });
  }
}
