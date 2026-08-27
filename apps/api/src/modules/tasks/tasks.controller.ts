import { Controller, Get, Post, Put, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CreateWorkItemDto, UpdateWorkItemDto, WorkItemStatus, TaskPriority, Role } from '@arohon/shared';
import { AuthUserContext } from '../../common/utils/department-scope.util';

@ApiTags('Tasks (Legacy Route Alias to WorkItems)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  @ApiOperation({ summary: 'List tasks with filters (Department scoped for Managers/Employees)' })
  async findAll(
    @CurrentUser() user: AuthUserContext,
    @Query('projectId') projectId?: string,
    @Query('departmentId') departmentId?: string,
    @Query('status') status?: WorkItemStatus,
    @Query('priority') priority?: TaskPriority,
    @Query('assigneeId') assigneeId?: string,
  ) {
    return this.tasksService.findAll(user, {
      projectId,
      departmentId,
      status,
      priority,
      assigneeId,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single task by ID (Enforces department scoping at DB query level)' })
  async findById(@CurrentUser() user: AuthUserContext, @Param('id') id: string) {
    return this.tasksService.findById(user, id);
  }

  @Post()
  @ApiOperation({ summary: 'Create new task' })
  async create(@CurrentUser() user: AuthUserContext, @Body() dto: CreateWorkItemDto) {
    return this.tasksService.create(user, dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Full update task details (Enforces department scoping)' })
  async update(
    @CurrentUser() user: AuthUserContext,
    @Param('id') id: string,
    @Body() dto: UpdateWorkItemDto,
  ) {
    return this.tasksService.update(user, id, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Partial update task status/details (Enforces department scoping)' })
  async patch(
    @CurrentUser() user: AuthUserContext,
    @Param('id') id: string,
    @Body() dto: UpdateWorkItemDto,
  ) {
    return this.tasksService.update(user, id, dto);
  }

  @Delete(':id')
  @Roles(Role.SUPER_ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'Delete task (Enforces department scoping)' })
  async delete(@CurrentUser() user: AuthUserContext, @Param('id') id: string) {
    return this.tasksService.delete(user, id);
  }

  @Post(':id/comments')
  @ApiOperation({ summary: 'Add a comment to task' })
  async addComment(
    @CurrentUser() user: AuthUserContext,
    @Param('id') id: string,
    @Body() dto: { content: string },
  ) {
    return this.tasksService.addComment(user, id, dto.content);
  }

  @Get(':id/comments')
  @ApiOperation({ summary: 'Get comments for a task' })
  async getComments(@CurrentUser() user: AuthUserContext, @Param('id') id: string) {
    return this.tasksService.getComments(user, id);
  }
}
