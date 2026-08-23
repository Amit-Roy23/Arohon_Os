'use client';

import React from 'react';
import { ITask, TaskStatus } from '@arohon/shared';
import { TaskCard } from './TaskCard';
import { Plus } from 'lucide-react';

interface KanbanBoardProps {
  tasks: ITask[];
  onTaskClick?: (task: ITask) => void;
  onAddTask?: (status: TaskStatus) => void;
  onStatusChange?: (taskId: string, newStatus: TaskStatus) => void;
}

export function KanbanBoard({ tasks, onTaskClick, onAddTask }: KanbanBoardProps) {
  const columns: { status: TaskStatus; title: string; color: string }[] = [
    { status: TaskStatus.TODO, title: 'To Do', color: 'border-t-gray-500' },
    { status: TaskStatus.IN_PROGRESS, title: 'In Progress', color: 'border-t-blue-500' },
    { status: TaskStatus.IN_REVIEW, title: 'In Review', color: 'border-t-amber-500' },
    { status: TaskStatus.BLOCKED, title: 'Blocked', color: 'border-t-rose-500' },
    { status: TaskStatus.COMPLETED, title: 'Completed', color: 'border-t-emerald-500' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {columns.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.status);

        return (
          <div
            key={col.status}
            className={`bg-gray-950/60 rounded-xl border border-gray-800/80 border-t-2 ${col.color} p-3 flex flex-col min-h-[550px]`}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-800/60">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-200">{col.title}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gray-800 text-gray-400">
                  {colTasks.length}
                </span>
              </div>
              {onAddTask && (
                <button
                  onClick={() => onAddTask(col.status)}
                  className="p-1 rounded hover:bg-gray-800 text-gray-400 hover:text-gray-200"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Task List */}
            <div className="space-y-3 flex-1 overflow-y-auto pr-0.5">
              {colTasks.length > 0 ? (
                colTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onClick={() => onTaskClick?.(task)}
                  />
                ))
              ) : (
                <div className="h-28 border border-dashed border-gray-800/80 rounded-lg flex items-center justify-center text-[11px] text-gray-400">
                  No tasks
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
