import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '@arohon/shared';
import { AuthUserContext } from '../../common/utils/department-scope.util';

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('boss/overview')
  @Roles(Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get bird-eye view metrics across all 5 departments for Boss/Owner' })
  async getBossOverview() {
    return this.dashboardService.getBossOverview();
  }

  @Get('manager/overview')
  @Roles(Role.MANAGER, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get department-scoped KPIs for Manager/Lead' })
  async getManagerOverview(@CurrentUser() user: AuthUserContext) {
    return this.dashboardService.getManagerDepartmentOverview(user);
  }
}
