import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { WorkItemsService } from '../work-items/work-items.service';
import { AuthUserContext } from '../../common/utils/department-scope.util';
import { CreateWorkItemDto, UpdateWorkItemDto, WorkItemType, WorkItemStatus, TaskPriority } from '@arohon/shared';

@Injectable()
export class TasksService {
  constructor(private readonly workItemsService: WorkItemsService) {}

  async findAll(
    user: AuthUserContext,
    options: {
      type?: WorkItemType;
      projectId?: string;
      departmentId?: string;
      status?: any;
      priority?: TaskPriority;
      assigneeId?: string;
    } = {},
  ) {
    return this.workItemsService.findAll(user, options);
  }

  async findById(user: AuthUserContext, id: string) {
    return this.workItemsService.findById(user, id);
  }

  async create(user: AuthUserContext, dto: any) {
    return this.workItemsService.create(user, {
      type: dto.type || WorkItemType.TASK,
      title: dto.title,
      description: dto.description,
      status: dto.status,
      priority: dto.priority,
      projectId: dto.projectId,
      departmentId: dto.departmentId,
      assigneeId: dto.assigneeId,
      dueDate: dto.dueDate,
      estimatedHours: dto.estimatedHours,
      contactName: dto.contactName,
      phone: dto.phone,
      callPurpose: dto.callPurpose,
      callNotes: dto.callNotes,
      platform: dto.platform,
      requestedBy: dto.requestedBy,
    });
  }

  async update(user: AuthUserContext, id: string, dto: any) {
    return this.workItemsService.update(user, id, dto);
  }

  async delete(user: AuthUserContext, id: string) {
    return this.workItemsService.delete(user, id);
  }

  async addComment(user: AuthUserContext, taskId: string, content: string) {
    return this.workItemsService.addComment(user, taskId, content);
  }

  async getComments(user: AuthUserContext, taskId: string) {
    return this.workItemsService.getComments(user, taskId);
  }
}
