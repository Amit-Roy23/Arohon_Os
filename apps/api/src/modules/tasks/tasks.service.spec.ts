import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { PrismaService } from '../../database/prisma.service';
import { RealtimeGateway } from '../../gateway/realtime.gateway';
import { Role } from '@arohon/shared';

describe('TasksService', () => {
  let service: TasksService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: PrismaService,
          useValue: {
            task: {
              findMany: jest.fn().mockImplementation(({ where }) => Promise.resolve([{ where }])),
              findUnique: jest.fn(),
              create: jest.fn(),
              update: jest.fn(),
            },
            project: {
              findUnique: jest.fn(),
            },
          },
        },
        {
          provide: RealtimeGateway,
          useValue: {
            emitTaskUpdated: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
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

    expect(prisma.task.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          departmentId: 'dept-web-123',
        }),
      }),
    );
  });
});
