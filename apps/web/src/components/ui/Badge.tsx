import React from 'react';
import { cn } from '../../lib/utils';
import { TaskStatus, TaskPriority, ProjectStatus } from '@arohon/shared';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple';
  status?: TaskStatus | TaskPriority | ProjectStatus | string;
}

export function Badge({ className, variant = 'default', status, children, ...props }: BadgeProps) {
  let computedVariant = variant;

  if (status) {
    switch (status) {
      case TaskStatus.COMPLETED:
      case ProjectStatus.COMPLETED:
        computedVariant = 'success';
        break;
      case TaskStatus.IN_PROGRESS:
      case ProjectStatus.IN_PROGRESS:
        computedVariant = 'info';
        break;
      case TaskStatus.BLOCKED:
      case TaskPriority.URGENT:
        computedVariant = 'danger';
        break;
      case TaskStatus.IN_REVIEW:
      case TaskPriority.HIGH:
        computedVariant = 'warning';
        break;
      case TaskStatus.TODO:
      case TaskPriority.LOW:
        computedVariant = 'default';
        break;
    }
  }

  const variants = {
    default: 'bg-gray-800 text-gray-300 border-gray-700',
    success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    warning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    danger: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    info: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        variants[computedVariant],
        className,
      )}
      {...props}
    >
      {children || status}
    </span>
  );
}
