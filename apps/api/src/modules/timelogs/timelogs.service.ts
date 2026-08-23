import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

/**
 * Phase 2 Stub: Task Time Tracking
 */
@Injectable()
export class TimelogsService {
  constructor(private prisma: PrismaService) {}

  async getRecentLogs(userId: string) {
    return {
      userId,
      logs: [],
      message: 'Time tracking module active in Phase 2',
    };
  }
}
