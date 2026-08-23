import { Test, TestingModule } from '@nestjs/testing';
import { ProjectsService } from './projects.service';
import { PrismaService } from '../../database/prisma.service';
import { Role } from '@arohon/shared';

describe('ProjectsService', () => {
  let service: ProjectsService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectsService,
        {
          provide: PrismaService,
          useValue: {
            project: {
              findMany: jest.fn().mockImplementation(({ where }) => Promise.resolve([{ where }])),
              findUnique: jest.fn(),
              create: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<ProjectsService>(ProjectsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should scope database query to departmentId for MANAGER role', async () => {
    const managerUser = {
      id: 'mgr-1',
      email: 'web.manager@arohon.com',
      role: Role.MANAGER,
      departmentId: 'dept-web-123',
    };

    await service.findAll(managerUser);

    expect(prisma.project.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          departmentId: 'dept-web-123',
        }),
      }),
    );
  });

  it('should NOT restrict departmentId for SUPER_ADMIN (Boss)', async () => {
    const bossUser = {
      id: 'boss-1',
      email: 'boss@arohon.com',
      role: Role.SUPER_ADMIN,
      departmentId: null,
    };

    await service.findAll(bossUser);

    expect(prisma.project.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {},
      }),
    );
  });
});
