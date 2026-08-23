import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { StorageService } from './storage.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PresignedUrlRequestDto } from '@arohon/shared';

@ApiTags('Storage')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('storage')
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Post('presigned-url')
  @ApiOperation({ summary: 'Generate pre-signed S3/R2 upload URL for task attachments' })
  async getPresignedUrl(
    @Body() dto: PresignedUrlRequestDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.storageService.generatePresignedUploadUrl(dto, userId);
  }
}
