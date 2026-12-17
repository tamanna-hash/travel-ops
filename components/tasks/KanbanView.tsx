'use client';

import { Task, TaskStatus, Priority } from '@/types';
import { Calendar, User, CheckSquare, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { getTaskProgress, isTaskOverdue, groupTasksByStatus } from '@/lib/tasks-data';
import { TODAY } from '@/constants';

interface KanbanViewProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  selectedTaskId: string | null;
}

const STATUS_CONFIG: Record<TaskStatus, { label: string; color: string; bgColor: string }> = {
  'todo': {
    label: 'To Do',
    color: 'text-[#6B7280]',
    bgColor: 'bg-[#F9FAFB]',
  },
  'in-progress': {
    label: 'In Progress',
    color: 'text-[#2563EB]',
    bgColor: 'bg-[#EFF6FF]',
  },
  'blocked': {
    label: 'Blocked',
    color: 'text-[#DC2626]',
    bgColor: 'bg-[#FEF2F2]',
  },
  'completed': {
    label: 'Completed',
    color: 'text-[#059669]',
    bgColor: 'bg-[#F0FDF4]',
  },
};

const PRIORITY_COLORS: Record<Priority, string> = {
  urgent: 'bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]',
  high: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE047]',
  normal: 'bg-[#DBEAFE] text-[#1E40AF] border-[#93C5FD]',
  low: 'bg-[#F3F4F6] text-[#374151] border-[#D1D5DB]',
};

export function KanbanView({ tasks, onTaskClick, selectedTaskId }: KanbanViewProps) {
  const groupedTasks = groupTasksByStatus(tasks);
  const statuses: TaskStatus[] = ['todo', 'in-progress', 'blocked', 'completed'];

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <div className="w-16 h-16 bg-[#F3F4F6] rounded-full flex items-center justify-center mb-4">
          <CheckSquare className="w-8 h-8 text-[#9CA3AF]" />
        </div>
        <h3 className="text-lg font-semibold text-[#111827] mb-2">
          No tasks found
        </h3>
        <p className="text-sm text-[#6B7280]">
          Try adjusting your filters to see more results
        </p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-x-auto overflow-y-hidden">
      <div className="flex gap-4 p-4 h-full min-w-max">
        {statuses.map((status) => {
          const statusTasks = groupedTasks[status];
          const config = STATUS_CONFIG[status];

          return (
            <div
              key={status}
              className="flex flex-col w-80 flex-shrink-0"
            >
              {/* Column Header */}
              <div className={`${config.bgColor} rounded-t-lg px-4 py-3 border-b border-[#E5E7EB]`}>
                <div className="flex items-center justify-between">
                  <h3 className={`text-sm font-semibold ${config.color}`}>
                    {config.label}
                  </h3>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${config.bgColor} ${config.color}`}>
                    {statusTasks.length}
                  </span>
                </div>
              </div>

              {/* Column Content */}
              <div className="flex-1 bg-[#F9FAFB] rounded-b-lg p-3 overflow-y-auto space-y-3">
                {statusTasks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <CheckSquare className="w-8 h-8 text-[#D1D5DB] mb-2" />
                    <p className="text-xs text-[#9CA3AF]">No {config.label.toLowerCase()} tasks</p>
                  </div>
                ) : (
                  statusTasks.map((task) => {
                    const progress = getTaskProgress(task);
                    const overdue = isTaskOverdue(task, TODAY);
                    const isSelected = task.id === selectedTaskId;

                    return (
                      <div
                        key={task.id}
                        onClick={() => onTaskClick(task)}
                        className={`bg-white border rounded-lg p-3 cursor-pointer hover:shadow-md transition-shadow ${
                          isSelected ? 'border-[#2563EB] shadow-md' : 'border-[#E5E7EB]'
                        }`}
                      >
                        {/* Priority Badge */}
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs font-medium ${PRIORITY_COLORS[task.priority]}`}>
                            {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                          </span>
                          {overdue && (
                            <AlertCircle className="w-4 h-4 text-[#DC2626] flex-shrink-0" />
                          )}
                        </div>

                        {/* Task Title */}
                        <h4 className="text-sm font-medium text-[#111827] mb-2 line-clamp-2">
                          {task.title}
                        </h4>

                        {/* App Code */}
                        <div className="text-xs text-[#2563EB] mb-3">
                          {task.appCode}
                        </div>

                        {/* Due Date */}
                        <div className={`flex items-center gap-1.5 text-xs mb-3 ${overdue ? 'text-[#DC2626]' : 'text-[#6B7280]'}`}>
                          <Calendar className="w-3.5 h-3.5" />
                          {format(new Date(task.dueDate), 'MMM d, yyyy')}
                        </div>

                        {/* Progress Bar */}
                        {progress.total > 0 && (
                          <div className="mb-3">
                            <div className="flex items-center justify-between text-xs text-[#6B7280] mb-1">
                              <span>Subtasks</span>
                              <span>{progress.completed}/{progress.total}</span>
                            </div>
                            <div className="w-full bg-[#E5E7EB] rounded-full h-1.5">
                              <div
                                className="bg-[#2563EB] h-1.5 rounded-full transition-all"
                                style={{ width: `${(progress.completed / progress.total) * 100}%` }}
                              />
                            </div>
                          </div>
                        )}

                        {/* Assignees */}
                        <div className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                          <User className="w-3.5 h-3.5" />
                          <span>{task.assignees.length} assigned</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
