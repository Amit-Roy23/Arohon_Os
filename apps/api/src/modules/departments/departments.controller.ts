import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DepartmentsService } from './departments.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { DepartmentCode, Role } from '@arohon/shared';

@ApiTags('Departments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('departments')
export class DepartmentsController {
  constructor(private readonly departmentsService: DepartmentsService) {}

  @Get()
  @ApiOperation({ summary: 'List all departments with counts' })
  async findAll() {
    return this.departmentsService.findAll();
  }

  @Get('code/:code')
  @ApiOperation({ summary: 'Get department details & teams by code (e.g. WEB_DEV, APP_DEV)' })
  async findByCode(@Param('code') code: DepartmentCode) {
    return this.departmentsService.findByCode(code);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get department by ID' })
  async findById(@Param('id') id: string) {
    return this.departmentsService.findById(id);
  }

  @Post()
  @Roles(Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Create a new department' })
  async create(@Body() dto: { name: string; code: DepartmentCode; description?: string; color?: string; icon?: string }) {
    return this.departmentsService.create(dto);
  }

  @Patch(':id')
  @Roles(Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update department details' })
  async update(@Param('id') id: string, @Body() dto: { name?: string; description?: string; color?: string; icon?: string }) {
    return this.departmentsService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Delete department' })
  async delete(@Param('id') id: string) {
    return this.departmentsService.delete(id);
  }

  @Post(':id/manager')
  @Roles(Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Assign a manager to department' })
  async assignManager(@Param('id') id: string, @Body() dto: { managerId: string }) {
    return this.departmentsService.assignManager(id, dto.managerId);
  }
}

