import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RosterService } from './roster.service';
import { CreateRosterDto, UpdateRosterDto, Role } from '@arohon/shared';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Employee Roster')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('roster')
export class RosterController {
  constructor(private readonly rosterService: RosterService) {}

  @Get()
  @Roles(Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Super Admin: Get all pre-configured employee roster entries' })
  async findAll() {
    return this.rosterService.findAll();
  }

  @Post()
  @Roles(Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Super Admin: Add expected employee to roster' })
  async create(@Body() dto: CreateRosterDto) {
    return this.rosterService.create(dto);
  }

  @Patch(':id')
  @Roles(Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Super Admin: Update expected employee roster entry' })
  async update(@Param('id') id: string, @Body() dto: UpdateRosterDto) {
    return this.rosterService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Super Admin: Delete expected employee roster entry' })
  async delete(@Param('id') id: string) {
    return this.rosterService.delete(id);
  }
}
