import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ProjectsService } from './projects.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role, ProjectStatus, CreateProjectDto } from '@arohon/shared';
import { AuthUserContext } from '../../common/utils/department-scope.util';

@ApiTags('Projects')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  @ApiOperation({ summary: 'List projects (Scoped to department for Managers, Global for Boss)' })
  async findAll(
    @CurrentUser() user: AuthUserContext,
    @Query('status') status?: ProjectStatus,
    @Query('departmentId') departmentId?: string,
  ) {
    return this.projectsService.findAll(user, status, departmentId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single project by ID (Enforces department scoping at DB query level)' })
  async findById(@CurrentUser() user: AuthUserContext, @Param('id') id: string) {
    return this.projectsService.findById(user, id);
  }

  @Post()
  @Roles(Role.SUPER_ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'Create new project (Locked to manager department if Manager role)' })
  async create(@CurrentUser() user: AuthUserContext, @Body() dto: CreateProjectDto) {
    return this.projectsService.create(user, dto);
  }

  @Patch(':id')
  @Roles(Role.SUPER_ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'Update project (Enforces department ownership check)' })
  async update(
    @CurrentUser() user: AuthUserContext,
    @Param('id') id: string,
    @Body() dto: Partial<CreateProjectDto>,
  ) {
    return this.projectsService.update(user, id, dto);
  }

  @Delete(':id')
  @Roles(Role.SUPER_ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'Delete project (Enforces department ownership check)' })
  async delete(@CurrentUser() user: AuthUserContext, @Param('id') id: string) {
    return this.projectsService.delete(user, id);
  }
}
