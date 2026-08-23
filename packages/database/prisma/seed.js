"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcrypt"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Starting ArohonOS database seeding...');
    // 1. Clean existing records in reverse dependency order
    await prisma.auditLog.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.taskAttachment.deleteMany();
    await prisma.taskComment.deleteMany();
    await prisma.subtask.deleteMany();
    await prisma.taskDependency.deleteMany();
    await prisma.timeLog.deleteMany();
    await prisma.task.deleteMany();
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
    await prisma.user.deleteMany();
    await prisma.department.deleteMany();
    // 2. Seed Departments
    console.log('📁 Seeding 5 Core Service Line Departments...');
    const departmentsData = [
        {
            code: client_1.DepartmentCode.WEB_DEV,
            name: 'Web Development',
            description: 'Custom websites, web portals, e-commerce, and Jamstack platforms',
            color: '#3B82F6', // Blue
            icon: 'Globe',
        },
        {
            code: client_1.DepartmentCode.APP_DEV,
            name: 'App Development',
            description: 'iOS and Android native and cross-platform mobile applications',
            color: '#8B5CF6', // Purple
            icon: 'Smartphone',
        },
        {
            code: client_1.DepartmentCode.SOFTWARE_DEV,
            name: 'Software Development',
            description: 'Enterprise SaaS, microservices, cloud systems, and desktop tools',
            color: '#10B981', // Emerald
            icon: 'Code2',
        },
        {
            code: client_1.DepartmentCode.DIGITAL_MARKETING,
            name: 'Digital Marketing',
            description: 'SEO, Google Ads, Meta Ads, Funnel optimization, and Growth Marketing',
            color: '#F59E0B', // Amber
            icon: 'TrendingUp',
        },
        {
            code: client_1.DepartmentCode.SOCIAL_MEDIA,
            name: 'Social Media Handling',
            description: 'Content calendar creation, creative design, reels, and community engagement',
            color: '#EC4899', // Pink
            icon: 'Share2',
        },
    ];
    const createdDepartments = {};
    for (const dept of departmentsData) {
        const d = await prisma.department.create({ data: dept });
        createdDepartments[dept.code] = d;
    }
    // 3. Password Hash (Default: "Arohon2026!")
    const passwordHash = await bcrypt.hash('Arohon2026!', 10);
    // 4. Seed Users: Boss + 5 Managers + 5 Employees
    console.log('👤 Seeding Users (Boss, 5 Managers, 5 Employees)...');
    // Super Admin (Boss)
    const boss = await prisma.user.create({
        data: {
            email: 'boss@arohon.com',
            passwordHash,
            firstName: 'Amit',
            lastName: 'Roy (Owner)',
            role: client_1.Role.SUPER_ADMIN,
            jobTitle: 'Founder & CEO',
            phone: '+91 9876543210',
            avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        },
    });
    // Department Managers
    const managers = [
        {
            email: 'web.manager@arohon.com',
            firstName: 'Rohit',
            lastName: 'Sharma',
            role: client_1.Role.MANAGER,
            departmentId: createdDepartments[client_1.DepartmentCode.WEB_DEV].id,
            jobTitle: 'Head of Web Development',
            deptCode: client_1.DepartmentCode.WEB_DEV,
        },
        {
            email: 'app.manager@arohon.com',
            firstName: 'Priya',
            lastName: 'Verma',
            role: client_1.Role.MANAGER,
            departmentId: createdDepartments[client_1.DepartmentCode.APP_DEV].id,
            jobTitle: 'Lead Mobile Architect',
            deptCode: client_1.DepartmentCode.APP_DEV,
        },
        {
            email: 'soft.manager@arohon.com',
            firstName: 'Vikram',
            lastName: 'Singhania',
            role: client_1.Role.MANAGER,
            departmentId: createdDepartments[client_1.DepartmentCode.SOFTWARE_DEV].id,
            jobTitle: 'Software Engineering Director',
            deptCode: client_1.DepartmentCode.SOFTWARE_DEV,
        },
        {
            email: 'mkt.manager@arohon.com',
            firstName: 'Ananya',
            lastName: 'Deshmukh',
            role: client_1.Role.MANAGER,
            departmentId: createdDepartments[client_1.DepartmentCode.DIGITAL_MARKETING].id,
            jobTitle: 'Marketing Operations Lead',
            deptCode: client_1.DepartmentCode.DIGITAL_MARKETING,
        },
        {
            email: 'social.manager@arohon.com',
            firstName: 'Kabir',
            lastName: 'Mehta',
            role: client_1.Role.MANAGER,
            departmentId: createdDepartments[client_1.DepartmentCode.SOCIAL_MEDIA].id,
            jobTitle: 'Social Media Director',
            deptCode: client_1.DepartmentCode.SOCIAL_MEDIA,
        },
    ];
    const createdManagers = {};
    for (const m of managers) {
        const { deptCode, ...userData } = m;
        const u = await prisma.user.create({
            data: {
                ...userData,
                passwordHash,
            },
        });
        createdManagers[deptCode] = u;
    }
    // Department Employees
    const employees = [
        {
            email: 'web.dev@arohon.com',
            firstName: 'Arjun',
            lastName: 'Nair',
            role: client_1.Role.EMPLOYEE,
            departmentId: createdDepartments[client_1.DepartmentCode.WEB_DEV].id,
            jobTitle: 'Senior Frontend Developer',
            deptCode: client_1.DepartmentCode.WEB_DEV,
        },
        {
            email: 'app.dev@arohon.com',
            firstName: 'Sneha',
            lastName: 'Patel',
            role: client_1.Role.EMPLOYEE,
            departmentId: createdDepartments[client_1.DepartmentCode.APP_DEV].id,
            jobTitle: 'React Native & iOS Developer',
            deptCode: client_1.DepartmentCode.APP_DEV,
        },
        {
            email: 'soft.dev@arohon.com',
            firstName: 'Karan',
            lastName: 'Kapoor',
            role: client_1.Role.EMPLOYEE,
            departmentId: createdDepartments[client_1.DepartmentCode.SOFTWARE_DEV].id,
            jobTitle: 'Backend & Cloud Engineer',
            deptCode: client_1.DepartmentCode.SOFTWARE_DEV,
        },
        {
            email: 'mkt.exec@arohon.com',
            firstName: 'Riya',
            lastName: 'Sen',
            role: client_1.Role.EMPLOYEE,
            departmentId: createdDepartments[client_1.DepartmentCode.DIGITAL_MARKETING].id,
            jobTitle: 'Performance Marketing Specialist',
            deptCode: client_1.DepartmentCode.DIGITAL_MARKETING,
        },
        {
            email: 'social.exec@arohon.com',
            firstName: 'Dev',
            lastName: 'Chopra',
            role: client_1.Role.EMPLOYEE,
            departmentId: createdDepartments[client_1.DepartmentCode.SOCIAL_MEDIA].id,
            jobTitle: 'Content Creator & Reel Editor',
            deptCode: client_1.DepartmentCode.SOCIAL_MEDIA,
        },
    ];
    const createdEmployees = {};
    for (const e of employees) {
        const { deptCode, ...userData } = e;
        const u = await prisma.user.create({
            data: {
                ...userData,
                passwordHash,
            },
        });
        createdEmployees[deptCode] = u;
    }
    // 5. Seed Clients
    console.log('🏢 Seeding CRM Clients...');
    const clientsData = [
        {
            name: 'Rajesh Malhotra',
            companyName: 'Nexus FinTech Corp',
            email: 'contact@nexusfintech.com',
            phone: '+91 9988776655',
            website: 'https://nexusfintech.com',
            address: 'Bandra-Kurla Complex, Mumbai',
        },
        {
            name: 'Sunita Rao',
            companyName: 'Starlight Retail Group',
            email: 'hello@starlightretail.in',
            phone: '+91 9123456780',
            website: 'https://starlightretail.in',
            address: 'Indiranagar, Bangalore',
        },
        {
            name: 'Dr. Sameer Joshi',
            companyName: 'Apex Healthcare & Clinics',
            email: 'info@apexhealthcare.org',
            phone: '+91 9822001122',
            website: 'https://apexhealthcare.org',
            address: 'Sector 62, Noida',
        },
    ];
    const createdClients = [];
    for (const c of clientsData) {
        const created = await prisma.client.create({ data: c });
        createdClients.push(created);
    }
    // 6. Seed Projects & Tasks across all 5 departments
    console.log('📊 Seeding Projects and Tasks across all 5 Departments...');
    const projectsToSeed = [
        {
            title: 'Nexus Banking Portal Redesign',
            code: 'PRJ-WEB-001',
            description: 'Modern Next.js customer web portal with biometric auth & ledger export',
            departmentCode: client_1.DepartmentCode.WEB_DEV,
            clientIndex: 0,
            status: client_1.ProjectStatus.IN_PROGRESS,
            progress: 65,
            budget: 350000,
            tasks: [
                {
                    title: 'Implement Next.js Auth Flow & Dashboard Wireframe',
                    status: client_1.TaskStatus.COMPLETED,
                    priority: client_1.TaskPriority.HIGH,
                    assignee: createdEmployees[client_1.DepartmentCode.WEB_DEV].id,
                    creator: createdManagers[client_1.DepartmentCode.WEB_DEV].id,
                    estimatedHours: 18,
                },
                {
                    title: 'Integrate Transaction History API & Filter Modal',
                    status: client_1.TaskStatus.IN_PROGRESS,
                    priority: client_1.TaskPriority.URGENT,
                    assignee: createdEmployees[client_1.DepartmentCode.WEB_DEV].id,
                    creator: createdManagers[client_1.DepartmentCode.WEB_DEV].id,
                    estimatedHours: 24,
                },
                {
                    title: 'Responsive Design QA on Safari & Firefox',
                    status: client_1.TaskStatus.TODO,
                    priority: client_1.TaskPriority.MEDIUM,
                    assignee: createdEmployees[client_1.DepartmentCode.WEB_DEV].id,
                    creator: createdManagers[client_1.DepartmentCode.WEB_DEV].id,
                    estimatedHours: 8,
                },
            ],
        },
        {
            title: 'Starlight iOS & Android Shopping App',
            code: 'PRJ-APP-002',
            description: 'React Native mobile app with real-time flash sales and Razorpay checkout',
            departmentCode: client_1.DepartmentCode.APP_DEV,
            clientIndex: 1,
            status: client_1.ProjectStatus.IN_PROGRESS,
            progress: 40,
            budget: 480000,
            tasks: [
                {
                    title: 'Setup Push Notifications via FCM & OneSignal',
                    status: client_1.TaskStatus.IN_PROGRESS,
                    priority: client_1.TaskPriority.HIGH,
                    assignee: createdEmployees[client_1.DepartmentCode.APP_DEV].id,
                    creator: createdManagers[client_1.DepartmentCode.APP_DEV].id,
                    estimatedHours: 16,
                },
                {
                    title: 'Fix Cart Sync Lag on Slow 3G Connections',
                    status: client_1.TaskStatus.BLOCKED,
                    priority: client_1.TaskPriority.URGENT,
                    assignee: createdEmployees[client_1.DepartmentCode.APP_DEV].id,
                    creator: createdManagers[client_1.DepartmentCode.APP_DEV].id,
                    estimatedHours: 12,
                },
            ],
        },
        {
            title: 'Apex Hospital ERP & Telemedicine Engine',
            code: 'PRJ-SFT-003',
            description: 'Microservices architecture with WebRTC video calling and HL7 compliance',
            departmentCode: client_1.DepartmentCode.SOFTWARE_DEV,
            clientIndex: 2,
            status: client_1.ProjectStatus.IN_PROGRESS,
            progress: 55,
            budget: 720000,
            tasks: [
                {
                    title: 'Build HIPAA/HL7 Compliant Data Encryption Pipeline',
                    status: client_1.TaskStatus.IN_PROGRESS,
                    priority: client_1.TaskPriority.URGENT,
                    assignee: createdEmployees[client_1.DepartmentCode.SOFTWARE_DEV].id,
                    creator: createdManagers[client_1.DepartmentCode.SOFTWARE_DEV].id,
                    estimatedHours: 32,
                },
                {
                    title: 'WebRTC Signaling Server Redis Clustering',
                    status: client_1.TaskStatus.TODO,
                    priority: client_1.TaskPriority.HIGH,
                    assignee: createdEmployees[client_1.DepartmentCode.SOFTWARE_DEV].id,
                    creator: createdManagers[client_1.DepartmentCode.SOFTWARE_DEV].id,
                    estimatedHours: 20,
                },
            ],
        },
        {
            title: 'Nexus Q3 Acquisition & Google Ads Sprint',
            code: 'PRJ-MKT-004',
            description: 'Search & Performance Max campaigns targeting high net-worth individuals',
            departmentCode: client_1.DepartmentCode.DIGITAL_MARKETING,
            clientIndex: 0,
            status: client_1.ProjectStatus.IN_PROGRESS,
            progress: 80,
            budget: 150000,
            tasks: [
                {
                    title: 'Optimize Ad Copy & Negative Keyword Lists',
                    status: client_1.TaskStatus.COMPLETED,
                    priority: client_1.TaskPriority.MEDIUM,
                    assignee: createdEmployees[client_1.DepartmentCode.DIGITAL_MARKETING].id,
                    creator: createdManagers[client_1.DepartmentCode.DIGITAL_MARKETING].id,
                    estimatedHours: 10,
                },
                {
                    title: 'Weekly Conversion Attribution & ROAS Analysis Report',
                    status: client_1.TaskStatus.IN_REVIEW,
                    priority: client_1.TaskPriority.HIGH,
                    assignee: createdEmployees[client_1.DepartmentCode.DIGITAL_MARKETING].id,
                    creator: createdManagers[client_1.DepartmentCode.DIGITAL_MARKETING].id,
                    estimatedHours: 6,
                },
            ],
        },
        {
            title: 'Starlight Festive Season Reel & Viral Campaign',
            code: 'PRJ-SOC-005',
            description: '30-day Instagram & YouTube Shorts calendar featuring influencer collaborations',
            departmentCode: client_1.DepartmentCode.SOCIAL_MEDIA,
            clientIndex: 1,
            status: client_1.ProjectStatus.IN_PROGRESS,
            progress: 50,
            budget: 120000,
            tasks: [
                {
                    title: 'Produce 10 Festive Discount Teaser Reels',
                    status: client_1.TaskStatus.IN_PROGRESS,
                    priority: client_1.TaskPriority.HIGH,
                    assignee: createdEmployees[client_1.DepartmentCode.SOCIAL_MEDIA].id,
                    creator: createdManagers[client_1.DepartmentCode.SOCIAL_MEDIA].id,
                    estimatedHours: 15,
                },
                {
                    title: 'Schedule Week 1 & 2 Posts on Buffer / Meta Suite',
                    status: client_1.TaskStatus.COMPLETED,
                    priority: client_1.TaskPriority.MEDIUM,
                    assignee: createdEmployees[client_1.DepartmentCode.SOCIAL_MEDIA].id,
                    creator: createdManagers[client_1.DepartmentCode.SOCIAL_MEDIA].id,
                    estimatedHours: 8,
                },
            ],
        },
    ];
    for (const p of projectsToSeed) {
        const dept = createdDepartments[p.departmentCode];
        const client = createdClients[p.clientIndex];
        const project = await prisma.project.create({
            data: {
                title: p.title,
                code: p.code,
                description: p.description,
                status: p.status,
                progress: p.progress,
                budget: p.budget,
                departmentId: dept.id,
                clientId: client.id,
                startDate: new Date(),
                dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            },
        });
        for (const t of p.tasks) {
            await prisma.task.create({
                data: {
                    title: t.title,
                    status: t.status,
                    priority: t.priority,
                    projectId: project.id,
                    departmentId: dept.id,
                    assigneeId: t.assignee,
                    creatorId: t.creator,
                    estimatedHours: t.estimatedHours,
                    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                },
            });
        }
    }
    // 7. Seed Initial Audit Log
    await prisma.auditLog.create({
        data: {
            userId: boss.id,
            action: 'SYSTEM_INITIALIZED',
            entity: 'System',
            entityId: 'seed',
            details: { message: 'ArohonOS initialized with 5 departments and default accounts.' },
        },
    });
    console.log('✅ ArohonOS Database Seeding Completed Successfully!');
    console.log('\n--- Test Accounts (Password: Arohon2026!) ---');
    console.log('👑 Boss / Super Admin: boss@arohon.com');
    console.log('👨‍💼 Web Dev Manager:   web.manager@arohon.com');
    console.log('👨‍💼 App Dev Manager:   app.manager@arohon.com');
    console.log('👨‍💼 Soft Dev Manager:  soft.manager@arohon.com');
    console.log('👨‍💼 Mkt Manager:       mkt.manager@arohon.com');
    console.log('👨‍💼 Social Manager:    social.manager@arohon.com');
    console.log('👨‍💻 Web Dev Employee:  web.dev@arohon.com');
    console.log('👨‍💻 App Dev Employee:  app.dev@arohon.com');
    console.log('👨‍💻 Soft Dev Employee: soft.dev@arohon.com');
    console.log('👨‍💻 Mkt Employee:       mkt.exec@arohon.com');
    console.log('👨‍💻 Social Employee:    social.exec@arohon.com');
}
main()
    .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map