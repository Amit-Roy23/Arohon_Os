import * as dotenv from 'dotenv';
import * as path from 'path';
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fixAttachmentUrls() {
  const attachments = await prisma.workItemAttachment.findMany();
  console.log(`Found ${attachments.length} attachments in DB.`);

  for (const att of attachments) {
    const updatedUrl = `http://localhost:4000/api/v1/storage/file/${att.storageKey}`;
    await prisma.workItemAttachment.update({
      where: { id: att.id },
      data: { fileUrl: updatedUrl },
    });
    console.log(`Updated attachment ${att.fileName} -> ${updatedUrl}`);
  }
}

fixAttachmentUrls()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
