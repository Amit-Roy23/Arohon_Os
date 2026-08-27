import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { PresignedUrlRequestDto, PresignedUrlResponseDto } from '@arohon/shared';
import * as crypto from 'crypto';

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly s3Client: S3Client;
  private readonly bucketName: string;
  private readonly publicUrl: string;
  private readonly provider: string;

  constructor(private configService: ConfigService) {
    this.provider = this.configService.get<string>('STORAGE_PROVIDER', 'local');
    this.bucketName = this.configService.get<string>('STORAGE_BUCKET_NAME', 'arohonos-attachments');
    this.publicUrl = this.configService.get<string>('STORAGE_PUBLIC_URL', 'http://localhost:4000/uploads');

    const endpoint = this.configService.get<string>('STORAGE_ENDPOINT');
    const region = this.configService.get<string>('STORAGE_REGION', 'auto');
    const accessKeyId = this.configService.get<string>('STORAGE_ACCESS_KEY_ID', 'test');
    const secretAccessKey = this.configService.get<string>('STORAGE_SECRET_ACCESS_KEY', 'test');

    this.s3Client = new S3Client({
      region,
      endpoint: endpoint || undefined,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }

  /**
   * Generates a pre-signed S3 / Cloudflare R2 URL for direct client file uploads.
   */
  async generatePresignedUploadUrl(
    dto: PresignedUrlRequestDto,
    userId: string,
  ): Promise<PresignedUrlResponseDto> {
    if (!dto.fileName || !dto.mimeType) {
      throw new BadRequestException('File name and MIME type are required');
    }

    const uniqueId = crypto.randomUUID();
    const fileExtension = dto.fileName.split('.').pop() || 'dat';
    const sanitizedFileName = dto.fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
    const storageKey = `work-items/${dto.workItemId || (dto as any).taskId || 'general'}/${uniqueId}-${sanitizedFileName}`;

    try {
      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: storageKey,
        ContentType: dto.mimeType,
        Metadata: {
          uploaderId: userId,
          originalName: dto.fileName,
        },
      });

      // Generate presigned URL valid for 15 minutes
      const uploadUrl = await getSignedUrl(this.s3Client, command, { expiresIn: 900 });
      const publicUrl = `${this.publicUrl}/${storageKey}`;

      return {
        uploadUrl,
        storageKey,
        publicUrl,
      };
    } catch (error) {
      this.logger.error(`Error generating presigned URL: ${error.message}`, error.stack);
      // Fallback for local mock development
      return {
        uploadUrl: `http://localhost:4000/api/v1/storage/mock-upload/${storageKey}`,
        storageKey,
        publicUrl: `http://localhost:4000/uploads/${storageKey}`,
      };
    }
  }

  async getFileDownloadUrl(storageKey: string): Promise<string> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: storageKey,
      });
      return await getSignedUrl(this.s3Client, command, { expiresIn: 3600 });
    } catch (error) {
      this.logger.error(`Error generating download URL: ${error.message}`);
      return `${this.publicUrl}/${storageKey}`;
    }
  }
}
