import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { WorkItemsService } from './work-items.service';
import {
  CreateWorkItemDto,
  UpdateWorkItemDto,
  CreateWorkItemCommentDto,
  WorkItemType,
  WorkItemStatus,
  TaskPriority,
} from '@arohon/shared';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthUserContext } from '../../common/utils/department-scope.util';

@ApiTags('Work Items (Tasks, Call Tasks, Content Posts, Design Requests)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('work-items')
export class WorkItemsController {
  constructor(private readonly workItemsService: WorkItemsService) {}

  @Get()
  @ApiOperation({ summary: 'Get work items scoped by role (Super Admin: all, Manager: department, Employee: own)' })
  async findAll(
    @CurrentUser() user: AuthUserContext,
    @Query('type') type?: WorkItemType,
    @Query('projectId') projectId?: string,
    @Query('departmentId') departmentId?: string,
    @Query('status') status?: WorkItemStatus,
    @Query('priority') priority?: TaskPriority,
    @Query('assigneeId') assigneeId?: string,
  ) {
    return this.workItemsService.findAll(user, {
      type,
      projectId,
      departmentId,
      status,
      priority,
      assigneeId,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single work item by ID' })
  async findById(@CurrentUser() user: AuthUserContext, @Param('id') id: string) {
    return this.workItemsService.findById(user, id);
  }

  @Post()
  @ApiOperation({ summary: 'Create and assign a work item (Manager/Admin only)' })
  async create(@CurrentUser() user: AuthUserContext, @Body() dto: CreateWorkItemDto) {
    return this.workItemsService.create(user, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update work item details or status' })
  async update(
    @CurrentUser() user: AuthUserContext,
    @Param('id') id: string,
    @Body() dto: UpdateWorkItemDto,
  ) {
    return this.workItemsService.update(user, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete work item (Manager/Admin only)' })
  async delete(@CurrentUser() user: AuthUserContext, @Param('id') id: string) {
    return this.workItemsService.delete(user, id);
  }

  @Post(':id/comments')
  @ApiOperation({ summary: 'Add note or blocker comment to work item' })
  async addComment(
    @CurrentUser() user: AuthUserContext,
    @Param('id') id: string,
    @Body() dto: CreateWorkItemCommentDto,
  ) {
    return this.workItemsService.addComment(user, id, dto.content);
  }

  @Get(':id/comments')
  @ApiOperation({ summary: 'Get comments on work item' })
  async getComments(@CurrentUser() user: AuthUserContext, @Param('id') id: string) {
    return this.workItemsService.getComments(user, id);
  }

  @Post(':id/attachments')
  @ApiOperation({ summary: 'Add attachment (PDF, image, doc, audio, etc.) to work item' })
  async addAttachment(
    @CurrentUser() user: AuthUserContext,
    @Param('id') id: string,
    @Body() dto: any,
  ) {
    return this.workItemsService.addAttachment(user, id, dto);
  }

  @Delete('attachments/:attachmentId')
  @ApiOperation({ summary: 'Delete attachment from work item' })
  async deleteAttachment(
    @CurrentUser() user: AuthUserContext,
    @Param('attachmentId') attachmentId: string,
  ) {
    return this.workItemsService.deleteAttachment(user, attachmentId);
  }
}
