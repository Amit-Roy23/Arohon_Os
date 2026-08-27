import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { PresignedUrlRequestDto, PresignedUrlResponseDto } from '@arohon/shared';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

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

  getUploadsDir(): string {
    const candidates = [
      path.resolve(process.cwd(), 'uploads'),
      path.resolve(process.cwd(), '../..', 'uploads'),
      path.resolve(__dirname, '../../../../uploads'),
      path.resolve(__dirname, '../../../uploads'),
    ];

    for (const dir of candidates) {
      if (fs.existsSync(dir)) return dir;
    }

    const defaultDir = path.resolve(process.cwd(), 'uploads');
    fs.mkdirSync(defaultDir, { recursive: true });
    return defaultDir;
  }

  getLocalFilePath(storageKey: string): string | null {
    const candidates = [
      path.resolve(process.cwd(), 'uploads', storageKey),
      path.resolve(process.cwd(), '../..', 'uploads', storageKey),
      path.resolve(__dirname, '../../../../uploads', storageKey),
      path.resolve(__dirname, '../../../uploads', storageKey),
    ];

    for (const filePath of candidates) {
      if (fs.existsSync(filePath)) return filePath;
    }
    return null;
  }

  async uploadLocalFile(file: Express.Multer.File, userId: string) {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    const uploadsDir = this.getUploadsDir();

    const uniqueId = crypto.randomUUID();
    const sanitizedFileName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    const storageKey = `${uniqueId}-${sanitizedFileName}`;
    const filePath = path.join(uploadsDir, storageKey);

    fs.writeFileSync(filePath, file.buffer);

    let attachmentType = 'OTHER';
    const mime = file.mimetype.toLowerCase();
    const ext = path.extname(file.originalname).toLowerCase();

    if (mime.startsWith('image/')) attachmentType = 'IMAGE';
    else if (
      mime === 'application/pdf' ||
      mime.includes('word') ||
      mime.includes('document') ||
      mime.includes('sheet') ||
      mime.includes('presentation') ||
      ['.pdf', '.doc', '.docx', '.txt', '.xlsx', '.xls', '.pptx', '.ppt', '.csv'].includes(ext)
    ) {
      attachmentType = 'DOCUMENT';
    } else if (
      mime.startsWith('audio/') ||
      ['.mp3', '.wav', '.m4a', '.ogg', '.aac', '.flac'].includes(ext)
    ) {
      attachmentType = 'OTHER'; // Fallback enum value compatible with DB
    } else if (
      mime.startsWith('video/') ||
      ['.mp4', '.mov', '.webm', '.mkv', '.avi'].includes(ext)
    ) {
      attachmentType = 'VIDEO';
    } else if (
      ['.ts', '.js', '.tsx', '.jsx', '.json', '.html', '.css', '.py', '.sql', '.java', '.cpp'].includes(ext)
    ) {
      attachmentType = 'CODE';
    }

    // Provide reliable API-prefixed streaming URL
    const publicBase = this.configService.get<string>('STORAGE_PUBLIC_URL', 'http://localhost:4000/api/v1/storage/file');
    const fileUrl = `${publicBase}/${storageKey}`;

    return {
      storageKey,
      fileUrl,
      fileName: file.originalname,
      fileSize: file.size,
      mimeType: file.mimetype,
      attachmentType,
    };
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
      return `http://localhost:4000/api/v1/storage/file/${storageKey}`;
    }
  }
}
