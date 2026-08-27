import { NestFactory } from '@nestjs/core';
import { AppModule } from '../apps/api/src/app.module';
import { AuthService } from '../apps/api/src/modules/auth/auth.service';
import { RosterService } from '../apps/api/src/modules/roster/roster.service';
import { ApprovalsService } from '../apps/api/src/modules/approvals/approvals.service';
import { PrismaService } from '../apps/api/src/database/prisma.service';
import {
  EmployeeRole,
  Role,
  AccountStatus,
  DepartmentCode,
} from '@arohon/shared';

async function runSuperAdminApprovalTest() {
  console.log('--- 🚀 Starting Super Admin Approval & Auto-Roster Verification ---');
  const app = await NestFactory.createApplicationContext(AppModule);
  const prisma = app.get(PrismaService);
  const authService = app.get(AuthService);
  const rosterService = app.get(RosterService);
  const approvalsService = app.get(ApprovalsService);

  try {
    const admin = await prisma.user.findUnique({ where: { email: 'boss@arohon.com' } });
    const manager = await prisma.user.findUnique({ where: { email: 'telecaller.manager@arohon.com' } });

    console.log('✓ 1. Loaded Super Admin and Department Manager:', {
      admin: admin?.email,
      manager: manager?.email,
    });

    if (!admin || !manager) {
      throw new Error('Required seed users not found');
    }

    // 2. Employee self-signs up
    const testEmail = `auto.roster.${Date.now()}@arohon.com`;
    const signupRes = await authService.signup({
      firstName: 'Ananya',
      lastName: 'Iyer',
      email: testEmail,
      password: 'Password123!',
    });
    console.log('✓ 2. Employee Self-Registration:', {
      id: signupRes.user.id,
      accountStatus: signupRes.user.accountStatus,
    });
    if (signupRes.user.accountStatus !== AccountStatus.PENDING_ROLE_SELECTION) {
      throw new Error('Expected status PENDING_ROLE_SELECTION');
    }

    // 3. Employee selects role
    const roleSelectRes = await authService.selectRole(signupRes.user.id, {
      role: EmployeeRole.SOCIAL_MEDIA_HANDLER,
    });
    console.log('✓ 3. Role Selected & Submitted:', {
      jobRole: roleSelectRes.jobRole,
      accountStatus: roleSelectRes.accountStatus,
      departmentCode: roleSelectRes.departmentCode,
    });

    // 4. Verify Auto-Roster insertion
    const rosterRecord = await prisma.employeeRoster.findUnique({
      where: { email: testEmail },
    });
    console.log('✓ 4. Auto-Added to Employee Roster Record:', {
      found: !!rosterRecord,
      name: rosterRecord?.name,
      email: rosterRecord?.email,
      expectedRole: rosterRecord?.expectedRole,
      departmentCode: rosterRecord?.departmentCode,
      isClaimed: rosterRecord?.isClaimed,
      claimedUserId: rosterRecord?.claimedUserId,
    });
    if (!rosterRecord) {
      throw new Error('Expected employee details to be automatically added to Employee Roster upon role selection');
    }
    if (rosterRecord.isClaimed !== false || rosterRecord.claimedUserId !== signupRes.user.id) {
      throw new Error('Expected roster entry to link to applicant with isClaimed=false prior to approval');
    }

    // 5. Verify Manager CANNOT approve (Forbidden)
    let managerForbidden = false;
    try {
      await approvalsService.getPendingApprovals(manager as any);
    } catch (err: any) {
      managerForbidden = true;
      console.log('✓ 5. Verified Manager is Forbidden from Approvals:', err.message);
    }
    if (!managerForbidden) {
      throw new Error('Expected Manager to be forbidden from approvals');
    }

    // 6. Super Admin fetches pending approvals
    const adminPendingList = await approvalsService.getPendingApprovals(admin as any);
    const applicantPending = adminPendingList.find((p) => p.id === signupRes.user.id);
    console.log('✓ 6. Super Admin Pending Approvals List:', {
      found: !!applicantPending,
      applicantName: `${applicantPending?.firstName} ${applicantPending?.lastName}`,
      matchesRoster: applicantPending?.matchesRoster,
    });
    if (!applicantPending) {
      throw new Error('Expected applicant in Super Admin pending list');
    }

    // 7. Super Admin approves applicant
    const approvedUser = await approvalsService.approveUser(admin as any, signupRes.user.id, {
      jobTitle: 'Social Media Strategist',
    });
    console.log('✓ 7. Super Admin Approved Employee:', {
      id: approvedUser.id,
      accountStatus: approvedUser.accountStatus,
      jobTitle: approvedUser.jobTitle,
      approvedById: approvedUser.approvedById,
    });
    if (approvedUser.accountStatus !== AccountStatus.ACTIVE) {
      throw new Error('Expected accountStatus to be ACTIVE');
    }

    // 8. Verify roster entry is now claimed
    const updatedRoster = await prisma.employeeRoster.findUnique({
      where: { email: testEmail },
    });
    console.log('✓ 8. Roster Entry Claimed Status:', {
      isClaimed: updatedRoster?.isClaimed,
      claimedUserId: updatedRoster?.claimedUserId,
    });
    if (updatedRoster?.isClaimed !== true) {
      throw new Error('Expected roster isClaimed to be TRUE after Super Admin approval');
    }

    console.log('\n================================================================');
    console.log('🎉 ALL SUPER ADMIN APPROVAL & AUTO-ROSTER TESTS PASSED CLEANLY!');
    console.log('================================================================\n');
  } finally {
    await app.close();
  }
}

runSuperAdminApprovalTest().catch((err) => {
  console.error('❌ Verification Failed:', err);
  process.exit(1);
});
