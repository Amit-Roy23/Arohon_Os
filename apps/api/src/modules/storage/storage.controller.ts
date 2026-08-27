import { Controller, Post, Get, Param, Query, Res, Body, UseGuards, UseInterceptors, UploadedFile, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { StorageService } from './storage.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { PresignedUrlRequestDto } from '@arohon/shared';

@ApiTags('Storage')
@Controller('storage')
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Post('upload')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload task attachment (PDF, Image, Doc, Audio, Video, Code)' })
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser('id') userId: string,
  ) {
    return this.storageService.uploadLocalFile(file, userId);
  }

  @Public()
  @Get('file/:storageKey')
  @ApiOperation({ summary: 'Stream task file/media (Audio, Image, Video, PDF)' })
  async streamFile(
    @Param('storageKey') storageKey: string,
    @Res() res: Response,
  ) {
    const filePath = this.storageService.getLocalFilePath(storageKey);
    if (!filePath) {
      throw new NotFoundException(`File not found: ${storageKey}`);
    }
    return res.sendFile(filePath);
  }

  @Public()
  @Get('download/:storageKey')
  @ApiOperation({ summary: 'Direct download task attachment with original filename' })
  async downloadFile(
    @Param('storageKey') storageKey: string,
    @Query('fileName') fileName: string,
    @Res() res: Response,
  ) {
    const filePath = this.storageService.getLocalFilePath(storageKey);
    if (!filePath) {
      throw new NotFoundException(`File not found: ${storageKey}`);
    }
    const downloadName = fileName || storageKey.replace(/^[a-f0-9-]+_?/, '');
    return res.download(filePath, downloadName);
  }

  @Post('presigned-url')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Generate pre-signed S3/R2 upload URL for task attachments' })
  async getPresignedUrl(
    @Body() dto: PresignedUrlRequestDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.storageService.generatePresignedUploadUrl(dto, userId);
  }
}
