'use client';

import React from 'react';
import { Card, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { HardDrive, UploadCloud, FileText, Image as ImageIcon, FileCode, CheckCircle2 } from 'lucide-react';

export default function StoragePage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-100 tracking-tight">Cloud Storage & Assets</h1>
          <p className="text-xs text-gray-400 mt-1">
            S3 / Cloudflare R2 object store for task deliverables, wireframes, code briefs, and client assets.
          </p>
        </div>

        <Button size="sm">
          <UploadCloud className="w-3.5 h-3.5 mr-1.5" />
          Upload Deliverable
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="flex items-center gap-4">
          <div className="p-3 rounded-lg bg-blue-500/10 text-blue-400">
            <HardDrive className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400">Storage Provider</p>
            <p className="text-base font-bold text-gray-100 mt-0.5">S3 / Cloudflare R2</p>
            <p className="text-[11px] text-emerald-400 mt-0.5">● Connected</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="p-3 rounded-lg bg-purple-500/10 text-purple-400">
            <ImageIcon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400">Media Assets</p>
            <p className="text-base font-bold text-gray-100 mt-0.5">24 Files</p>
            <p className="text-[11px] text-gray-400 mt-0.5">Designs & mockups</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-400">
            <FileCode className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-400">Technical Specs</p>
            <p className="text-base font-bold text-gray-100 mt-0.5">18 Documents</p>
            <p className="text-[11px] text-gray-400 mt-0.5">Architecture & scopes</p>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Storage Engine Status</CardTitle>
        </CardHeader>
        <div className="text-xs text-gray-300 space-y-3">
          <p>
            The dedicated <code className="text-blue-400">StorageModule</code> generates pre-signed direct upload URLs for client attachments, keeping your application backend lightweight and scalable.
          </p>
          <div className="p-3 rounded-lg bg-gray-950/80 border border-gray-800 font-mono text-[11px] text-gray-400">
            POST /api/v1/storage/presigned-url → Generates 15-min signed S3/R2 PUT URL
          </div>
        </div>
      </Card>
    </div>
  );
}
