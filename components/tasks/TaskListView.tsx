'use client';

import { Task, Priority, TaskStatus } from '@/types';
import { Calendar, User, CheckSquare, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { getTaskProgress, isTaskOverdue } from '@/lib/tasks-data';
import { TODAY } from '@/constants';

interface TaskListViewProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  selectedTaskId: string | null;
}

const PRIORITY_COLORS: Record<Priority, string> = {
  urgent: 'bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]',
  high: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE047]',
  normal: 'bg-[#DBEAFE] text-[#1E40AF] border-[#93C5FD]',
  low: 'bg-[#F3F4F6] text-[#374151] border-[#D1D5DB]',
};

const STATUS_COLORS: Record<TaskStatus, string> = {
  'todo': 'bg-[#F3F4F6] text-[#6B7280]',
  'in-progress': 'bg-[#DBEAFE] text-[#1E40AF]',
  'blocked': 'bg-[#FEE2E2] text-[#991B1B]',
  'completed': 'bg-[#D1FAE5] text-[#065F46]',
};

const STATUS_LABELS: Record<TaskStatus, string> = {
  'todo': 'To Do',
  'in-progress': 'In Progress',
  'blocked': 'Blocked',
  'completed': 'Completed',
};

export function TaskListView({ tasks, onTaskClick, selectedTaskId }: TaskListViewProps) {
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
    <div className="overflow-auto h-full">
      {/* Desktop Table View */}
      <div className="hidden md:block min-w-full">
        <table className="w-full">
          <thead className="bg-[#F9FAFB] border-b border-[#E5E7EB] sticky top-0">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                Task
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                Application
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                Priority
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                Due Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                Progress
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                Assignees
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-[#E5E7EB]">
            {tasks.map((task) => {
              const progress = getTaskProgress(task);
              const overdue = isTaskOverdue(task, TODAY);
              const isSelected = task.id === selectedTaskId;

              return (
                <tr
                  key={task.id}
                  onClick={() => onTaskClick(task)}
                  className={`cursor-pointer hover:bg-[#F9FAFB] transition-colors ${
                    isSelected ? 'bg-[#EFF6FF]' : ''
                  }`}
                >
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-[#111827]">{task.title}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-[#2563EB] hover:underline">
                      {task.appCode}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[task.status]}`}>
                      {STATUS_LABELS[task.status]}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded border text-xs font-medium ${PRIORITY_COLORS[task.priority]}`}>
                      {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className={`flex items-center gap-1.5 text-sm ${overdue ? 'text-[#DC2626]' : 'text-[#6B7280]'}`}>
                      <Calendar className="w-4 h-4" />
                      {format(new Date(task.dueDate), 'MMM d, yyyy')}
                      {overdue && <AlertCircle className="w-4 h-4" />}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="text-sm text-[#6B7280]">
                        {progress.completed}/{progress.total}
                      </div>
                      <div className="w-16 bg-[#E5E7EB] rounded-full h-2">
                        <div
                          className="bg-[#2563EB] h-2 rounded-full transition-all"
                          style={{ width: `${progress.total > 0 ? (progress.completed / progress.total) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 text-sm text-[#6B7280]">
                      <User className="w-4 h-4" />
                      {task.assignees.length}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-3 p-4">
        {tasks.map((task) => {
          const progress = getTaskProgress(task);
          const overdue = isTaskOverdue(task, TODAY);
          const isSelected = task.id === selectedTaskId;

          return (
            <div
              key={task.id}
              onClick={() => onTaskClick(task)}
              className={`border border-[#E5E7EB] rounded-lg p-4 cursor-pointer hover:border-[#2563EB] transition-colors ${
                isSelected ? 'border-[#2563EB] bg-[#EFF6FF]' : 'bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <h3 className="text-sm font-semibold text-[#111827] flex-1">
                  {task.title}
                </h3>
                <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs font-medium flex-shrink-0 ${PRIORITY_COLORS[task.priority]}`}>
                  {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                </span>
              </div>

              <div className="flex items-center gap-2 text-sm text-[#2563EB] mb-3">
                {task.appCode}
              </div>

              <div className="flex items-center justify-between gap-4 mb-3">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[task.status]}`}>
                  {STATUS_LABELS[task.status]}
                </span>
                <div className={`flex items-center gap-1.5 text-xs ${overdue ? 'text-[#DC2626]' : 'text-[#6B7280]'}`}>
                  <Calendar className="w-3.5 h-3.5" />
                  {format(new Date(task.dueDate), 'MMM d')}
                  {overdue && <AlertCircle className="w-3.5 h-3.5" />}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-[#6B7280]" />
                  <span className="text-xs text-[#6B7280]">{task.assignees.length} assigned</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#6B7280]">
                    {progress.completed}/{progress.total}
                  </span>
                  <div className="w-16 bg-[#E5E7EB] rounded-full h-2">
                    <div
                      className="bg-[#2563EB] h-2 rounded-full transition-all"
                      style={{ width: `${progress.total > 0 ? (progress.completed / progress.total) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
