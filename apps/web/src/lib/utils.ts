import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return '-';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function resolveFileUrl(url: string | null | undefined, storageKey?: string | null): string {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

  if (storageKey) {
    return `${apiBase}/storage/file/${storageKey}`;
  }

  if (!url) return '';

  // Intercept mock CDN domains or remotes in local dev
  if (url.includes('cdn.arohon.com')) {
    const filename = url.split('/').pop();
    return `${apiBase}/storage/file/${filename}`;
  }

  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:')) {
    return url;
  }

  // If path starts with /uploads/ or /storage/
  if (url.startsWith('/uploads/')) {
    const key = url.replace('/uploads/', '');
    return `${apiBase}/storage/file/${key}`;
  }

  const serverOrigin = apiBase.replace(/\/api\/v1\/?$/, '');
  return `${serverOrigin}${url.startsWith('/') ? url : `/${url}`}`;
}
