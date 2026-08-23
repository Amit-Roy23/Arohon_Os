import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DepartmentsService } from './departments.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { DepartmentCode } from '@arohon/shared';

@ApiTags('Departments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('departments')
export class DepartmentsController {
  constructor(private readonly departmentsService: DepartmentsService) {}

  @Get()
  @ApiOperation({ summary: 'List all 5 core service departments with counts' })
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
}
