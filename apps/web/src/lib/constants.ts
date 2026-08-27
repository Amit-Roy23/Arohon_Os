import { DepartmentCode } from '@arohon/shared';

export const DEPARTMENT_CONFIG: Record<
  DepartmentCode,
  {
    name: string;
    slug: string;
    description: string;
    color: string;
    badgeBg: string;
    badgeText: string;
    icon: string;
  }
> = {
  [DepartmentCode.WEB_DEV]: {
    name: 'Web Development',
    slug: 'web-development',
    description: 'Custom Web Apps, Portals, & E-commerce Systems',
    color: '#3B82F6',
    badgeBg: 'bg-blue-500/10 border-blue-500/30',
    badgeText: 'text-blue-400',
    icon: 'Globe',
  },
  [DepartmentCode.APP_DEV]: {
    name: 'App Development',
    slug: 'app-development',
    description: 'iOS & Android Native and Cross-Platform Apps',
    color: '#8B5CF6',
    badgeBg: 'bg-purple-500/10 border-purple-500/30',
    badgeText: 'text-purple-400',
    icon: 'Smartphone',
  },
  [DepartmentCode.SOFTWARE_DEV]: {
    name: 'Software Development',
    slug: 'software-development',
    description: 'Enterprise SaaS, Microservices, & Cloud Engines',
    color: '#10B981',
    badgeBg: 'bg-emerald-500/10 border-emerald-500/30',
    badgeText: 'text-emerald-400',
    icon: 'Code2',
  },
  [DepartmentCode.DIGITAL_MARKETING]: {
    name: 'Digital Marketing',
    slug: 'digital-marketing',
    description: 'SEO, Google/Meta Ads, Conversion Funnels & Design',
    color: '#F59E0B',
    badgeBg: 'bg-amber-500/10 border-amber-500/30',
    badgeText: 'text-amber-400',
    icon: 'TrendingUp',
  },
  [DepartmentCode.SOCIAL_MEDIA]: {
    name: 'Social Media Handling',
    slug: 'social-media',
    description: 'Viral Reels, Content Calendars, & Creative Posts',
    color: '#EC4899',
    badgeBg: 'bg-pink-500/10 border-pink-500/30',
    badgeText: 'text-pink-400',
    icon: 'Share2',
  },
  [DepartmentCode.SALES_TELECALLING]: {
    name: 'Sales & Telecalling',
    slug: 'sales-telecalling',
    description: 'Outbound sales leads, client discovery calls, & demo follow-ups',
    color: '#06B6D4',
    badgeBg: 'bg-cyan-500/10 border-cyan-500/30',
    badgeText: 'text-cyan-400',
    icon: 'PhoneCall',
  },
};
