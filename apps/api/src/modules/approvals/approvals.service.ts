import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { AuthUserContext } from '../../common/utils/department-scope.util';
import { Role, AccountStatus, ApproveUserDto, RejectUserDto, ROLE_LABELS } from '@arohon/shared';

@Injectable()
export class ApprovalsService {
  constructor(private prisma: PrismaService) {}

  async getPendingApprovals(user: AuthUserContext) {
    if (user.role !== Role.SUPER_ADMIN) {
      throw new ForbiddenException('Only Super Admin can review and approve employee registrations');
    }

    const pendingUsers = await this.prisma.user.findMany({
      where: {
        accountStatus: AccountStatus.PENDING_APPROVAL,
      },
      include: {
        department: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Lookup matching roster entries by email
    const emails = pendingUsers.map((u) => u.email.toLowerCase());
    const rosterEntries = await this.prisma.employeeRoster.findMany({
      where: { email: { in: emails } },
    });

    const rosterMap = new Map(rosterEntries.map((r) => [r.email.toLowerCase(), r]));

    return pendingUsers.map((pUser) => {
      const roster = rosterMap.get(pUser.email.toLowerCase()) || null;
      const matchesRoster = !!roster && roster.expectedRole === pUser.jobRole;

      return {
        id: pUser.id,
        email: pUser.email,
        firstName: pUser.firstName,
        lastName: pUser.lastName,
        role: pUser.role,
        jobRole: pUser.jobRole,
        accountStatus: pUser.accountStatus,
        departmentId: pUser.departmentId,
        department: pUser.department,
        jobTitle: pUser.jobTitle,
        phone: pUser.phone,
        createdAt: pUser.createdAt,
        matchesRoster,
        rosterMatch: roster,
      };
    });
  }

  async approveUser(user: AuthUserContext, targetUserId: string, dto?: ApproveUserDto) {
    if (user.role !== Role.SUPER_ADMIN) {
      throw new ForbiddenException('Only Super Admin can approve employee signups');
    }

    const targetUser = await this.prisma.user.findUnique({
      where: { id: targetUserId },
      include: { department: true },
    });

    if (!targetUser) {
      throw new NotFoundException(`User with ID ${targetUserId} not found`);
    }

    const jobTitle =
      dto?.jobTitle ||
      targetUser.jobTitle ||
      (targetUser.jobRole ? ROLE_LABELS[targetUser.jobRole] : 'Team Member');

    const updatedUser = await this.prisma.user.update({
      where: { id: targetUserId },
      data: {
        accountStatus: AccountStatus.ACTIVE,
        jobTitle,
        approvedById: user.id,
        approvedAt: new Date(),
        rejectionReason: null,
      },
      include: { department: true },
    });

    // Mark matching roster entry as claimed
    await this.prisma.employeeRoster.updateMany({
      where: { email: targetUser.email.toLowerCase() },
      data: {
        isClaimed: true,
        claimedUserId: targetUser.id,
      },
    });

    return updatedUser;
  }

  async rejectUser(user: AuthUserContext, targetUserId: string, dto?: RejectUserDto) {
    if (user.role !== Role.SUPER_ADMIN) {
      throw new ForbiddenException('Only Super Admin can reject employee signups');
    }

    const targetUser = await this.prisma.user.findUnique({
      where: { id: targetUserId },
    });

    if (!targetUser) {
      throw new NotFoundException(`User with ID ${targetUserId} not found`);
    }

    return this.prisma.user.update({
      where: { id: targetUserId },
      data: {
        accountStatus: AccountStatus.REJECTED,
        rejectionReason: dto?.reason?.trim() || 'Registration not approved by administrator. Please contact your admin or re-apply.',
        approvedById: user.id,
        approvedAt: new Date(),
      },
    });
  }
}
