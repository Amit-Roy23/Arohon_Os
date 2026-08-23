import { Test, TestingModule } from '@nestjs/testing';
import { DashboardService } from './dashboard.service';
import { PrismaService } from '../../database/prisma.service';

describe('DashboardService', () => {
  let service: DashboardService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        {
          provide: PrismaService,
          useValue: {
            user: { count: jest.fn().mockResolvedValue(10) },
            project: { count: jest.fn().mockResolvedValue(5) },
            task: { count: jest.fn().mockResolvedValue(20) },
            department: {
              findMany: jest.fn().mockResolvedValue([]),
              findUnique: jest.fn().mockResolvedValue({
                id: 'dept-1',
                name: 'Web Dev',
                code: 'WEB_DEV',
                users: [],
                projects: [],
                tasks: [],
              }),
            },
            auditLog: { findMany: jest.fn().mockResolvedValue([]) },
          },
        },
      ],
    }).compile();

    service = module.get<DashboardService>(DashboardService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return boss overview stats', async () => {
    const stats = await service.getBossOverview();
    expect(stats).toBeDefined();
    expect(stats.totalEmployees).toBe(10);
    expect(stats.activeProjects).toBe(5);
  });
});
