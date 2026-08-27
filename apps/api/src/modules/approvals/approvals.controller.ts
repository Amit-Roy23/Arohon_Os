import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ApprovalsService } from './approvals.service';
import { ApproveUserDto, RejectUserDto, Role } from '@arohon/shared';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthUserContext } from '../../common/utils/department-scope.util';

@ApiTags('Super Admin Approvals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('approvals')
export class ApprovalsController {
  constructor(private readonly approvalsService: ApprovalsService) {}

  @Get('pending')
  @Roles(Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get all pending employee signups across departments for Super Admin review' })
  async getPending(@CurrentUser() user: AuthUserContext) {
    return this.approvalsService.getPendingApprovals(user);
  }

  @Post(':userId/approve')
  @Roles(Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Super Admin approve employee signup (sets status to ACTIVE)' })
  async approve(
    @CurrentUser() user: AuthUserContext,
    @Param('userId') userId: string,
    @Body() dto: ApproveUserDto,
  ) {
    return this.approvalsService.approveUser(user, userId, dto);
  }

  @Post(':userId/reject')
  @Roles(Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Super Admin reject employee signup (sets status to REJECTED)' })
  async reject(
    @CurrentUser() user: AuthUserContext,
    @Param('userId') userId: string,
    @Body() dto: RejectUserDto,
  ) {
    return this.approvalsService.rejectUser(user, userId, dto);
  }
}
