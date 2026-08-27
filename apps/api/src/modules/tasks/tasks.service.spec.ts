import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { WorkItemsService } from '../work-items/work-items.service';
import { Role } from '@arohon/shared';

describe('TasksService', () => {
  let service: TasksService;
  let workItemsService: WorkItemsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: WorkItemsService,
          useValue: {
            findAll: jest.fn().mockResolvedValue([]),
            findById: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
            addComment: jest.fn(),
            getComments: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    workItemsService = module.get<WorkItemsService>(WorkItemsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should delegate findAll to workItemsService', async () => {
    const managerUser = {
      id: 'mgr-1',
      email: 'web.manager@arohon.com',
      role: Role.MANAGER,
      departmentId: 'dept-web-123',
    };

    await service.findAll(managerUser);

    expect(workItemsService.findAll).toHaveBeenCalledWith(
      managerUser,
      expect.anything(),
    );
  });
});
