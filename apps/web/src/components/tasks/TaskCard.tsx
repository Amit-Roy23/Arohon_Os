import React from 'react';
import { Badge } from '../ui/Badge';
import { Clock, Paperclip, CheckSquare, MessageSquare, AlertCircle } from 'lucide-react';
import { ITask, TaskPriority, TaskStatus } from '@arohon/shared';
import { cn } from '../../lib/utils';

interface TaskCardProps {
  task: ITask;
  onClick?: () => void;
  onStatusChange?: (newStatus: TaskStatus) => void;
}

export function TaskCard({ task, onClick, onStatusChange }: TaskCardProps) {
  const priorityColors = {
    [TaskPriority.LOW]: 'text-gray-400 bg-gray-800/80 border-gray-700',
    [TaskPriority.MEDIUM]: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    [TaskPriority.HIGH]: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    [TaskPriority.URGENT]: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  };

  return (
    <div
      onClick={onClick}
      className="p-3.5 rounded-xl bg-gray-900/90 border border-gray-800/90 hover:border-blue-500/40 hover:bg-gray-850 transition-all cursor-pointer shadow-sm group"
    >
      {/* Department & Priority Top Row */}
      <div className="flex items-center justify-between mb-2">
        <span
          className="text-[10px] font-semibold px-2 py-0.5 rounded border"
          style={{
            borderColor: `${task.department?.color || '#3B82F6'}40`,
            backgroundColor: `${task.department?.color || '#3B82F6'}15`,
            color: task.department?.color || '#3B82F6',
          }}
        >
          {task.department?.name || 'Department'}
        </span>

        <span
          className={cn(
            'text-[10px] font-semibold px-2 py-0.5 rounded border',
            priorityColors[task.priority],
          )}
        >
          {task.priority}
        </span>
      </div>

      {/* Task Title */}
      <h4 className="text-xs font-semibold text-gray-100 group-hover:text-blue-300 transition-colors line-clamp-2">
        {task.title}
      </h4>

      {/* Project Code */}
      <p className="text-[11px] text-gray-400 mt-1 font-mono">{task.project?.code || 'PRJ'}</p>

      {/* Footer Info: Due Date, Assignee, Attachment count */}
      <div className="mt-3 pt-2.5 border-t border-gray-800/60 flex items-center justify-between text-gray-400 text-[11px]">
        <div className="flex items-center gap-1.5 font-mono">
          <Clock className="w-3 h-3 text-gray-400" />
          <span>{task.dueDate ? new Date(task.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric' }) : 'No date'}</span>
        </div>

        <div className="flex items-center gap-2">
          {task.assignee && (
            <div
              className="w-5 h-5 rounded-full bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-[10px] font-bold text-blue-300"
              title={`${task.assignee.firstName} ${task.assignee.lastName}`}
            >
              {task.assignee.firstName[0]}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
