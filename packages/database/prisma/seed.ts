import {
  PrismaClient,
  Role,
  AccountStatus,
  DepartmentCode,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load root .env in local development
if (process.env.NODE_ENV !== 'production') {
  dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
  dotenv.config({ path: path.resolve(__dirname, '../../.env') });
  dotenv.config();
}

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting clean ArohonOS database seeding...');

  // 1. Clean existing records in reverse dependency order
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.workItemAttachment.deleteMany();
  await prisma.workItemComment.deleteMany();
  await prisma.timeLog.deleteMany();
  await prisma.workItem.deleteMany();
  await prisma.milestone.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.clientNote.deleteMany();
  await prisma.clientContact.deleteMany();
  await prisma.client.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.leaveRequest.deleteMany();
  await prisma.liveStatus.deleteMany();
  await prisma.employeeRoster.deleteMany();
  await prisma.user.deleteMany();
  await prisma.department.deleteMany();

  // 2. Seed 6 Core Agency Service Departments
  console.log('📁 Seeding 6 Core Service Line Departments...');
  const departmentsData = [
    {
      code: DepartmentCode.WEB_DEV,
      name: 'Web Development',
      description: 'Custom websites, web portals, e-commerce, and Jamstack platforms',
      color: '#3B82F6', // Blue
      icon: 'Globe',
    },
    {
      code: DepartmentCode.APP_DEV,
      name: 'App Development',
      description: 'iOS and Android native and cross-platform mobile applications',
      color: '#8B5CF6', // Purple
      icon: 'Smartphone',
    },
    {
      code: DepartmentCode.SOFTWARE_DEV,
      name: 'Software Development',
      description: 'Enterprise SaaS, microservices, cloud systems, and desktop tools',
      color: '#10B981', // Emerald
      icon: 'Code2',
    },
    {
      code: DepartmentCode.DIGITAL_MARKETING,
      name: 'Digital Marketing',
      description: 'SEO, Google Ads, Meta Ads, Funnel optimization, and Graphics Design',
      color: '#F59E0B', // Amber
      icon: 'TrendingUp',
    },
    {
      code: DepartmentCode.SOCIAL_MEDIA,
      name: 'Social Media Handling',
      description: 'Content calendar creation, creative design, reels, and community engagement',
      color: '#EC4899', // Pink
      icon: 'Share2',
    },
    {
      code: DepartmentCode.SALES_TELECALLING,
      name: 'Sales & Telecalling',
      description: 'Outbound sales leads, client discovery calls, demo follow-ups, and renewals',
      color: '#06B6D4', // Cyan
      icon: 'PhoneCall',
    },
  ];

  for (const dept of departmentsData) {
    await prisma.department.create({ data: dept });
  }

  // 3. Password Hash (Default: "Arohon2026!")
  const passwordHash = await bcrypt.hash('Arohon2026!', 10);

  // 4. Seed ONLY Super Admin (Boss) - No dummy employees or managers
  console.log('👤 Seeding Super Admin Account (boss@arohon.com)...');

  await prisma.user.create({
    data: {
      email: 'boss@arohon.com',
      passwordHash,
      firstName: 'Amit',
      lastName: 'Roy',
      role: Role.SUPER_ADMIN,
      accountStatus: AccountStatus.ACTIVE,
      jobTitle: 'Super Admin (Owner)',
      phone: '+91 9876543210',
    },
  });

  console.log('✅ Database seeded cleanly with Super Admin and 6 departments. Zero dummy users/tasks!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
