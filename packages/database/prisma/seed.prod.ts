import {
  PrismaClient,
  Role,
  AccountStatus,
  DepartmentCode,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load .env if present (when run locally)
if (process.env.NODE_ENV !== 'production') {
  dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
  dotenv.config({ path: path.resolve(__dirname, '../../.env') });
  dotenv.config();
}

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Starting Idempotent Production Seeding...');

  // 1. Upsert 6 Core Agency Service Departments
  const departmentsData = [
    {
      code: DepartmentCode.WEB_DEV,
      name: 'Web Development',
      description: 'Custom websites, web portals, e-commerce, and Jamstack platforms',
      color: '#3B82F6',
      icon: 'Globe',
    },
    {
      code: DepartmentCode.APP_DEV,
      name: 'App Development',
      description: 'iOS and Android native and cross-platform mobile applications',
      color: '#8B5CF6',
      icon: 'Smartphone',
    },
    {
      code: DepartmentCode.SOFTWARE_DEV,
      name: 'Software Development',
      description: 'Enterprise SaaS, microservices, cloud systems, and desktop tools',
      color: '#10B981',
      icon: 'Code2',
    },
    {
      code: DepartmentCode.DIGITAL_MARKETING,
      name: 'Digital Marketing',
      description: 'SEO, Google Ads, Meta Ads, Funnel optimization, and Graphics Design',
      color: '#F59E0B',
      icon: 'TrendingUp',
    },
    {
      code: DepartmentCode.SOCIAL_MEDIA,
      name: 'Social Media Handling',
      description: 'Content calendar creation, creative design, reels, and community engagement',
      color: '#EC4899',
      icon: 'Share2',
    },
    {
      code: DepartmentCode.SALES_TELECALLING,
      name: 'Sales & Telecalling',
      description: 'Outbound sales leads, client discovery calls, demo follow-ups, and renewals',
      color: '#06B6D4',
      icon: 'PhoneCall',
    },
  ];

  console.log('📁 Upserting 6 Core Service Line Departments...');
  for (const dept of departmentsData) {
    await prisma.department.upsert({
      where: { code: dept.code },
      update: {
        name: dept.name,
        description: dept.description,
        color: dept.color,
        icon: dept.icon,
      },
      create: dept,
    });
  }

  // 2. Password Hash (Default: "Arohon2026!")
  const passwordHash = await bcrypt.hash('Arohon2026!', 10);

  // 3. Upsert Super Admin Account
  console.log('👤 Upserting Super Admin Account (boss@arohon.com)...');
  const superAdmin = await prisma.user.upsert({
    where: { email: 'boss@arohon.com' },
    update: {
      role: Role.SUPER_ADMIN,
      accountStatus: AccountStatus.ACTIVE,
      firstName: 'Amit',
      lastName: 'Roy',
      jobTitle: 'Super Admin (Owner)',
      phone: '+91 9876543210',
    },
    create: {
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

  console.log(`✅ Production Seeding Completed! Super Admin ID: ${superAdmin.id} (${superAdmin.email})`);
}

main()
  .catch((e) => {
    console.error('❌ Production Seeding Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
