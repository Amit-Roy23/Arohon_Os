import { NestFactory } from '@nestjs/core';
import { AppModule } from '../apps/api/src/app.module';
import { AuthService } from '../apps/api/src/modules/auth/auth.service';
import { RosterService } from '../apps/api/src/modules/roster/roster.service';
import { ApprovalsService } from '../apps/api/src/modules/approvals/approvals.service';
import { WorkItemsService } from '../apps/api/src/modules/work-items/work-items.service';
import { PrismaService } from '../apps/api/src/database/prisma.service';
import {
  EmployeeRole,
  Role,
  AccountStatus,
  WorkItemType,
  WorkItemStatus,
  TaskPriority,
  DepartmentCode,
} from '@arohon/shared';

async function runE2ETest() {
  console.log('--- 🚀 Starting ArohonOS Three-Panel Onboarding & Work Tracking Verification ---');
  const app = await NestFactory.createApplicationContext(AppModule);
  const prisma = app.get(PrismaService);
  const authService = app.get(AuthService);
  const rosterService = app.get(RosterService);
  const approvalsService = app.get(ApprovalsService);
  const workItemsService = app.get(WorkItemsService);

  try {
    // 1. Fetch Super Admin & Sales Department Manager
    const admin = await prisma.user.findUnique({ where: { email: 'boss@arohon.com' } });
    const salesManager = await prisma.user.findUnique({ where: { email: 'telecaller.manager@arohon.com' } });
    const salesDept = await prisma.department.findUnique({ where: { code: DepartmentCode.SALES_TELECALLING } });

    console.log('✓ 1. Loaded Admin and Sales Manager:', {
      admin: admin?.email,
      salesManager: salesManager?.email,
      salesDept: salesDept?.name,
    });

    if (!salesManager) {
      throw new Error('Sales Manager not found in database');
    }

    // 2. Super Admin adds Kavita to the expected roster
    const testRosterEmail = `kavita.test.${Date.now()}@arohon.com`;
    const rosterEntry = await rosterService.create({
      name: 'Kavita Verma',
      email: testRosterEmail,
      expectedRole: EmployeeRole.TELECALLER,
      notes: 'Outbound sales specialist',
    });
    console.log('✓ 2. Super Admin created Roster Entry:', {
      id: rosterEntry.id,
      name: rosterEntry.name,
      email: rosterEntry.email,
      expectedRole: rosterEntry.expectedRole,
      departmentCode: rosterEntry.departmentCode,
    });

    // 3. Employee self-signs up
    const signupRes = await authService.signup({
      firstName: 'Kavita',
      lastName: 'Verma',
      email: testRosterEmail,
      password: 'Password123!',
    });
    console.log('✓ 3. Employee Self-Registration:', {
      accountStatus: signupRes.user.accountStatus,
      expectedStatus: AccountStatus.PENDING_ROLE_SELECTION,
    });
    if (signupRes.user.accountStatus !== AccountStatus.PENDING_ROLE_SELECTION) {
      throw new Error('Expected accountStatus to be PENDING_ROLE_SELECTION');
    }

    // Test duplicate signup with non-rejected account
    let duplicateRejected = false;
    try {
      await authService.signup({
        firstName: 'Kavita',
        lastName: 'Verma',
        email: testRosterEmail,
        password: 'Password123!',
      });
    } catch (err: any) {
      duplicateRejected = true;
      console.log('✓ 3b. Duplicate signup with existing email caught properly:', err.message);
      if (err.message !== 'An account with this email already exists. Please log in.') {
        throw new Error(`Unexpected error message: ${err.message}`);
      }
    }
    if (!duplicateRejected) {
      throw new Error('Expected duplicate signup to be rejected with 409 Conflict');
    }

    // 4. Employee chooses designated role
    const roleSelectRes = await authService.selectRole(signupRes.user.id, {
      role: EmployeeRole.TELECALLER,
    });
    console.log('✓ 4. Role Selection Completed:', {
      jobRole: roleSelectRes.jobRole,
      accountStatus: roleSelectRes.accountStatus,
      departmentCode: roleSelectRes.departmentCode,
    });
    if (roleSelectRes.accountStatus !== AccountStatus.PENDING_APPROVAL) {
      throw new Error('Expected accountStatus to be PENDING_APPROVAL');
    }

    // 5. Manager checks pending approvals
    const pendingList = await approvalsService.getPendingApprovals(salesManager as any);
    const kavitaPending = pendingList.find((p) => p.id === signupRes.user.id);
    console.log('✓ 5. Manager Pending Approvals List:', {
      found: !!kavitaPending,
      matchesRoster: kavitaPending?.matchesRoster,
    });
    if (!kavitaPending?.matchesRoster) {
      throw new Error('Expected matchesRoster to be TRUE for Kavita');
    }

    // 6. Manager manually approves Kavita
    const approvedUser = await approvalsService.approveUser(salesManager as any, signupRes.user.id, {
      jobTitle: 'Senior Telecaller',
    });
    console.log('✓ 6. Manager Approved Employee:', {
      accountStatus: approvedUser.accountStatus,
      jobTitle: approvedUser.jobTitle,
      approvedById: approvedUser.approvedById,
    });
    if (approvedUser.accountStatus !== AccountStatus.ACTIVE) {
      throw new Error('Expected accountStatus to be ACTIVE after approval');
    }

    // 7. Test WorkItem Type-Specific Status Validation
    console.log('✓ 7. Testing Strict WorkItem Status Validation...');
    let invalidStatusRejected = false;
    try {
      // Attempt to save CALL_TASK with invalid status IN_REVIEW
      await workItemsService.create(salesManager as any, {
        type: WorkItemType.CALL_TASK,
        title: 'Call Lead ABC',
        status: WorkItemStatus.IN_REVIEW as any,
        assigneeId: approvedUser.id,
      });
    } catch (err: any) {
      invalidStatusRejected = true;
      console.log('   ↳ Successfully caught & rejected invalid status:', err.message);
    }
    if (!invalidStatusRejected) {
      throw new Error('Expected server to reject type-mismatched status IN_REVIEW for CALL_TASK');
    }

    // Create valid CALL_TASK
    const callTask = await workItemsService.create(salesManager as any, {
      type: WorkItemType.CALL_TASK,
      title: 'Call Rajesh Malhotra',
      phone: '+91 98765 43210',
      contactName: 'Rajesh Malhotra',
      callPurpose: 'SaaS Platform Demo',
      status: WorkItemStatus.NOT_CALLED,
      priority: TaskPriority.HIGH,
      assigneeId: approvedUser.id,
    });
    console.log('✓ 7b. Valid Role-Specific WorkItem Created:', {
      id: callTask.id,
      type: callTask.type,
      title: callTask.title,
      status: callTask.status,
      phone: callTask.phone,
    });

    // 8. Employee updates status to CALLED and adds call notes
    const updatedTask = await workItemsService.update(approvedUser as any, callTask.id, {
      status: WorkItemStatus.CALLED,
      callNotes: 'Spoke with Rajesh. Highly interested in API enterprise plan. Follow up on Friday.',
    });
    console.log('✓ 8. Employee Updated WorkItem:', {
      status: updatedTask.status,
      callNotes: updatedTask.callNotes,
    });

    // 9. Employee adds note/comment
    const comment = await workItemsService.addComment(
      approvedUser as any,
      callTask.id,
      'Shared proposal brochure via WhatsApp.'
    );
    console.log('✓ 9. WorkItem Comment Added:', {
      content: comment.content,
      authorName: `${comment.author.firstName} ${comment.author.lastName}`,
    });

    // 10. Test Rejected Employee, Reapply & Re-signup Flow
    console.log('✓ 10. Testing Rejected, Re-signup & Reapply Flow...');
    const rejectedEmail = `retry.test.${Date.now()}@arohon.com`;
    const rejectedSignup = await authService.signup({
      firstName: 'Rohan',
      lastName: 'Applicant',
      email: rejectedEmail,
      password: 'Password123!',
    });
    await authService.selectRole(rejectedSignup.user.id, { role: EmployeeRole.GRAPHICS_DESIGNER });

    const marketingManager = await prisma.user.findUnique({ where: { email: 'marketing.manager@arohon.com' } });
    await approvalsService.rejectUser(marketingManager as any, rejectedSignup.user.id, {
      reason: 'Digital marketing slots full. Please re-apply for Social Media instead.',
    });

    const checkRejected = await prisma.user.findUnique({ where: { id: rejectedSignup.user.id } });
    console.log('   ↳ Rejection recorded:', {
      accountStatus: checkRejected?.accountStatus,
      reason: checkRejected?.rejectionReason,
    });

    // Case A: Re-signup with the same rejected email at /signup
    const reSignupRes = await authService.signup({
      firstName: 'Rohan',
      lastName: 'Applicant',
      email: rejectedEmail,
      password: 'NewPassword123!',
    });
    console.log('   ↳ Re-signup with rejected email returned into reapply flow:', {
      accountStatus: reSignupRes.user.accountStatus,
      rejectionReason: reSignupRes.user.rejectionReason,
    });
    if (reSignupRes.user.accountStatus !== AccountStatus.PENDING_ROLE_SELECTION || reSignupRes.user.rejectionReason !== null) {
      throw new Error('Expected re-signup to reset status to PENDING_ROLE_SELECTION and clear rejectionReason');
    }

    // Case B: Select new role and verify rejectionReason is null
    const newRoleSelect = await authService.selectRole(reSignupRes.user.id, { role: EmployeeRole.SOCIAL_MEDIA_HANDLER });
    console.log('   ↳ New role selected:', {
      jobRole: newRoleSelect.jobRole,
      accountStatus: newRoleSelect.accountStatus,
      rejectionReason: newRoleSelect.rejectionReason,
    });
    if (newRoleSelect.rejectionReason !== null) {
      throw new Error('Expected rejectionReason to be null on new role selection');
    }

    console.log('\n======================================================');
    console.log('🎉 ALL ONBOARDING & WORK TRACKING VERIFICATIONS PASSED!');
    console.log('======================================================\n');
  } finally {
    await app.close();
  }
}

runE2ETest().catch((err) => {
  console.error('❌ Verification Failed:', err);
  process.exit(1);
});
