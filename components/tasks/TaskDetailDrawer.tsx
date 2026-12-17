'use client';

import { Task, TaskStatus, Priority } from '@/types';
import { X, Calendar, User, CheckSquare, AlertCircle, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { getTaskProgress, isTaskOverdue } from '@/lib/tasks-data';
import { TODAY } from '@/constants';
import { TASK_STATUS_OPTIONS, TASK_PRIORITY_OPTIONS } from '@/lib/tasks-data';

interface TaskDetailDrawerProps {
  task: Task | null;
  onClose: () => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onPriorityChange: (taskId: string, priority: Priority) => void;
  onSubtaskToggle: (taskId: string, subtaskId: string) => void;
}

export function TaskDetailDrawer({
  task,
  onClose,
  onStatusChange,
  onPriorityChange,
  onSubtaskToggle,
}: TaskDetailDrawerProps) {
  if (!task) return null;

  const progress = getTaskProgress(task);
  const overdue = isTaskOverdue(task, TODAY);

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed lg:relative inset-y-0 right-0 w-full lg:w-96 bg-white shadow-xl z-50 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#E5E7EB]">
          <h2 className="text-lg font-semibold text-[#111827]">Task Details</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#F3F4F6] rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-[#6B7280]" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Task Title */}
          <div className="p-4 border-b border-[#E5E7EB]">
            <h3 className="text-base font-semibold text-[#111827] mb-2">
              {task.title}
            </h3>
            <div className="flex items-center gap-2">
              <a
                href={`/applications/${task.applicationId}`}
                className="text-sm text-[#2563EB] hover:underline flex items-center gap-1"
              >
                {task.appCode}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Status and Priority */}
          <div className="p-4 border-b border-[#E5E7EB] space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#374151] mb-2">
                Status
              </label>
              <select
                value={task.status}
                onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
                className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
              >
                {TASK_STATUS_OPTIONS.filter(opt => opt.value !== 'all').map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#374151] mb-2">
                Priority
              </label>
              <select
                value={task.priority}
                onChange={(e) => onPriorityChange(task.id, e.target.value as Priority)}
                className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
              >
                {TASK_PRIORITY_OPTIONS.filter(opt => opt.value !== 'all').map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Due Date */}
          <div className="p-4 border-b border-[#E5E7EB]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-[#6B7280]">
                <Calendar className="w-4 h-4" />
                <span>Due Date</span>
              </div>
              <div className={`text-sm font-medium ${overdue ? 'text-[#DC2626]' : 'text-[#111827]'}`}>
                {format(new Date(task.dueDate), 'MMM d, yyyy')}
                {overdue && (
                  <span className="ml-2 inline-flex items-center gap-1 text-xs text-[#DC2626]">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Overdue
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Assignees */}
          <div className="p-4 border-b border-[#E5E7EB]">
            <div className="flex items-center gap-2 text-sm text-[#6B7280] mb-3">
              <User className="w-4 h-4" />
              <span>Assignees ({task.assignees.length})</span>
            </div>
            <div className="space-y-2">
              {task.assignees.map((assignee, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-2 bg-[#F9FAFB] rounded-lg"
                >
                  <div className="w-8 h-8 rounded-full bg-[#DBEAFE] flex items-center justify-center text-sm font-medium text-[#2563EB]">
                    {assignee.charAt(0)}
                  </div>
                  <span className="text-sm text-[#111827]">{assignee}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Subtasks */}
          <div className="p-4 border-b border-[#E5E7EB]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-sm text-[#6B7280]">
                <CheckSquare className="w-4 h-4" />
                <span>Subtasks</span>
              </div>
              <span className="text-sm font-medium text-[#111827]">
                {progress.completed}/{progress.total}
              </span>
            </div>

            {/* Progress Bar */}
            {progress.total > 0 && (
              <div className="mb-4">
                <div className="w-full bg-[#E5E7EB] rounded-full h-2">
                  <div
                    className="bg-[#2563EB] h-2 rounded-full transition-all"
                    style={{ width: `${(progress.completed / progress.total) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {/* Subtask List */}
            <div className="space-y-2">
              {task.subtasks.map((subtask) => (
                <label
                  key={subtask.id}
                  className="flex items-start gap-3 p-2 hover:bg-[#F9FAFB] rounded-lg cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={subtask.completed}
                    onChange={() => onSubtaskToggle(task.id, subtask.id)}
                    className="mt-0.5 w-4 h-4 text-[#2563EB] border-[#D1D5DB] rounded focus:ring-2 focus:ring-[#2563EB] focus:ring-offset-0"
                  />
                  <span className={`text-sm flex-1 ${subtask.completed ? 'line-through text-[#9CA3AF]' : 'text-[#111827]'}`}>
                    {subtask.title}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Metadata */}
          <div className="p-4 space-y-3">
            <div>
              <span className="text-xs text-[#6B7280]">Created</span>
              <p className="text-sm text-[#111827] mt-1">
                {format(new Date(task.createdAt), 'MMM d, yyyy')}
              </p>
            </div>
            <div>
              <span className="text-xs text-[#6B7280]">Task ID</span>
              <p className="text-sm text-[#111827] mt-1 font-mono">
                {task.id}
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
