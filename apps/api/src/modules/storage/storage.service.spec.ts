import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { StorageService } from './storage.service';

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StorageService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string, defaultValue?: any) => {
              if (key === 'STORAGE_PROVIDER') return 'local';
              if (key === 'STORAGE_BUCKET_NAME') return 'test-bucket';
              if (key === 'STORAGE_PUBLIC_URL') return 'http://localhost:4000/uploads';
              return defaultValue;
            }),
          },
        },
      ],
    }).compile();

    service = module.get<StorageService>(StorageService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should generate a valid presigned upload URL structure', async () => {
    const res = await service.generatePresignedUploadUrl(
      {
        fileName: 'wireframe-v1.png',
        mimeType: 'image/png',
        fileSize: 102400,
        workItemId: 'task-123',
      },
      'user-456',
    );

    expect(res).toBeDefined();
    expect(res.storageKey).toContain('work-items/task-123/');
    expect(res.storageKey).toContain('wireframe-v1.png');
    expect(res.uploadUrl).toBeDefined();
    expect(res.publicUrl).toBeDefined();
  });
});
