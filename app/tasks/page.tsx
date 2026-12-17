'use client';

import { useState, useMemo } from 'react';
import { List, LayoutGrid } from 'lucide-react';
import { getAllTasks } from '@/data/seed';
import { Task, TaskStatus, Priority } from '@/types';
import { useHydration, useDemoStore } from '@/store/demo';
import { 
  TaskFilters, 
  filterTasks, 
  sortTasks, 
  getUniqueAssignees,
  TaskSortKey 
} from '@/lib/tasks-data';
import { TaskFiltersBar } from '@/components/tasks/TaskFiltersBar';
import { TaskListView } from '@/components/tasks/TaskListView';
import { KanbanView } from '@/components/tasks/KanbanView';
import { TaskDetailDrawer } from '@/components/tasks/TaskDetailDrawer';
import { toast } from 'sonner';

type ViewMode = 'list' | 'kanban';

export default function TasksPage() {
  const hydrated = useHydration();
  const updateTaskStatus = useDemoStore(state => state.updateTaskStatus);
  const updateTaskPriority = useDemoStore(state => state.updateTaskPriority);
  const toggleSubtask = useDemoStore(state => state.toggleSubtask);
  const taskStatusOverrides = useDemoStore(state => state.taskStatuses);
  const taskPriorityOverrides = useDemoStore(state => state.taskPriorities);
  const subtaskCompletions = useDemoStore(state => state.subtaskCompletions);

  const [viewMode, setViewMode] = useState<ViewMode>('kanban');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [filters, setFilters] = useState<TaskFilters>({
    search: '',
    status: 'all',
    priority: 'all',
    assignee: 'all',
  });
  const [sortKey, setSortKey] = useState<TaskSortKey>('dueDate-asc');

  // Get all tasks and apply overrides
  const allTasks = useMemo(() => {
    const tasks = getAllTasks();
    return tasks.map(task => ({
      ...task,
      status: taskStatusOverrides[task.id] || task.status,
      priority: taskPriorityOverrides[task.id] || task.priority,
      subtasks: task.subtasks.map(subtask => ({
        ...subtask,
        completed: subtaskCompletions[subtask.id] !== undefined 
          ? subtaskCompletions[subtask.id] 
          : subtask.completed,
      })),
    }));
  }, [taskStatusOverrides, taskPriorityOverrides, subtaskCompletions]);

  // Get unique assignees for filter
  const assignees = useMemo(() => getUniqueAssignees(allTasks), [allTasks]);

  // Apply filters and sorting
  const filteredTasks = useMemo(() => {
    const filtered = filterTasks(allTasks, filters);
    return sortTasks(filtered, sortKey);
  }, [allTasks, filters, sortKey]);

  // Get selected task
  const selectedTask = useMemo(() => {
    return allTasks.find(t => t.id === selectedTaskId) || null;
  }, [allTasks, selectedTaskId]);

  const handleTaskClick = (task: Task) => {
    setSelectedTaskId(task.id);
  };

  const handleCloseDrawer = () => {
    setSelectedTaskId(null);
  };

  const handleStatusChange = (taskId: string, status: TaskStatus) => {
    updateTaskStatus(taskId, status);
    toast.success('Task status updated', {
      description: 'This is a demo action. Status persists in local store.'
    });
  };

  const handlePriorityChange = (taskId: string, priority: Priority) => {
    updateTaskPriority(taskId, priority);
    toast.success('Task priority updated', {
      description: 'This is a demo action. Priority persists in local store.'
    });
  };

  const handleSubtaskToggle = (taskId: string, subtaskId: string) => {
    toggleSubtask(subtaskId);
    // Toast only shows for demo clarity
    const task = allTasks.find(t => t.id === taskId);
    const subtask = task?.subtasks.find(s => s.id === subtaskId);
    if (subtask) {
      const newState = subtaskCompletions[subtaskId] !== undefined 
        ? !subtaskCompletions[subtaskId] 
        : !subtask.completed;
      toast.success(`Subtask ${newState ? 'completed' : 'reopened'}`, {
        description: 'This is a demo action. Completion state persists in local store.'
      });
    }
  };

  if (!hydrated) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-sm text-[#6B7280]">Loading tasks...</div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 border-b border-[#E5E7EB] bg-white">
        <div>
          <h1 className="text-2xl font-bold text-[#111827]">Tasks</h1>
          <p className="text-sm text-[#6B7280] mt-1">
            {filteredTasks.length} of {allTasks.length} tasks
          </p>
        </div>

        <div className="flex items-center gap-4">
          {/* Sort Dropdown (List view only) */}
          {viewMode === 'list' && (
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as TaskSortKey)}
              className="px-3 py-2 border border-[#D1D5DB] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent bg-white"
            >
              <option value="dueDate-asc">Due Date (Earliest)</option>
              <option value="dueDate-desc">Due Date (Latest)</option>
              <option value="priority-high-first">Priority (High First)</option>
              <option value="priority-low-first">Priority (Low First)</option>
              <option value="status">Status</option>
            </select>
          )}

          {/* View Mode Toggle */}
          <div className="flex items-center gap-1 p-1 bg-[#F3F4F6] rounded-lg">
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-[#111827] shadow-sm'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              <List className="w-4 h-4" />
              List
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                viewMode === 'kanban'
                  ? 'bg-white text-[#111827] shadow-sm'
                  : 'text-[#6B7280] hover:text-[#111827]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              Kanban
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <TaskFiltersBar
        filters={filters}
        onFiltersChange={setFilters}
        assignees={assignees}
      />

      {/* Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Main View */}
        <div className={`flex-1 overflow-hidden ${selectedTaskId ? 'lg:border-r border-[#E5E7EB]' : ''}`}>
          {viewMode === 'list' ? (
            <TaskListView
              tasks={filteredTasks}
              onTaskClick={handleTaskClick}
              selectedTaskId={selectedTaskId}
            />
          ) : (
            <KanbanView
              tasks={filteredTasks}
              onTaskClick={handleTaskClick}
              selectedTaskId={selectedTaskId}
            />
          )}
        </div>

        {/* Task Detail Drawer */}
        {selectedTaskId && (
          <TaskDetailDrawer
            task={selectedTask}
            onClose={handleCloseDrawer}
            onStatusChange={handleStatusChange}
            onPriorityChange={handlePriorityChange}
            onSubtaskToggle={handleSubtaskToggle}
          />
        )}
      </div>
    </div>
  );
}
