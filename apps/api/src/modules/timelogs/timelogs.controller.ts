import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TimelogsService } from './timelogs.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Time Logs (Phase 2 Stub)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('timelogs')
export class TimelogsController {
  constructor(private readonly timelogsService: TimelogsService) {}

  @Get('recent')
  @ApiOperation({ summary: 'Get recent time logs (Phase 2 Stub)' })
  async getRecent(@CurrentUser('id') userId: string) {
    return this.timelogsService.getRecentLogs(userId);
  }
}
