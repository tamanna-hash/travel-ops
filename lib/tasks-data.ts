/**
 * Tasks data filtering, sorting, and search logic
 */

import { Task, TaskStatus, Priority } from "@/types";

export type TaskSortKey = "dueDate-asc" | "dueDate-desc" | "priority-high-first" | "priority-low-first" | "status";

export interface TaskFilters {
  search: string;
  status: TaskStatus | "all";
  priority: Priority | "all";
  assignee: string; // "all" or assignee name
}

export const TASK_STATUS_OPTIONS: Array<{ value: TaskStatus | "all"; label: string }> = [
  { value: "all", label: "All Status" },
  { value: "todo", label: "To Do" },
  { value: "in-progress", label: "In Progress" },
  { value: "blocked", label: "Blocked" },
  { value: "completed", label: "Completed" },
];

export const TASK_PRIORITY_OPTIONS: Array<{ value: Priority | "all"; label: string }> = [
  { value: "all", label: "All Priorities" },
  { value: "urgent", label: "Urgent" },
  { value: "high", label: "High" },
  { value: "normal", label: "Normal" },
  { value: "low", label: "Low" },
];

const PRIORITY_ORDER: Record<Priority, number> = {
  urgent: 4,
  high: 3,
  normal: 2,
  low: 1,
};

export function filterTasks(tasks: Task[], filters: TaskFilters): Task[] {
  return tasks.filter((task) => {
    // Search filter (case-insensitive across title and appCode)
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesTitle = task.title.toLowerCase().includes(searchLower);
      const matchesAppCode = task.appCode.toLowerCase().includes(searchLower);
      if (!matchesTitle && !matchesAppCode) {
        return false;
      }
    }

    // Status filter
    if (filters.status !== "all" && task.status !== filters.status) {
      return false;
    }

    // Priority filter
    if (filters.priority !== "all" && task.priority !== filters.priority) {
      return false;
    }

    // Assignee filter
    if (filters.assignee !== "all" && !task.assignees.includes(filters.assignee)) {
      return false;
    }

    return true;
  });
}

export function sortTasks(tasks: Task[], sortKey: TaskSortKey): Task[] {
  const sorted = [...tasks];

  switch (sortKey) {
    case "dueDate-asc":
      sorted.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
      break;

    case "dueDate-desc":
      sorted.sort((a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime());
      break;

    case "priority-high-first":
      sorted.sort((a, b) => PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority]);
      break;

    case "priority-low-first":
      sorted.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
      break;

    case "status":
      // Order: todo -> in-progress -> blocked -> completed
      const statusOrder: Record<TaskStatus, number> = {
        "todo": 1,
        "in-progress": 2,
        "blocked": 3,
        "completed": 4,
      };
      sorted.sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);
      break;
  }

  return sorted;
}

export function getUniqueAssignees(tasks: Task[]): string[] {
  const assigneeSet = new Set<string>();
  tasks.forEach((task) => {
    task.assignees.forEach((assignee) => assigneeSet.add(assignee));
  });
  return Array.from(assigneeSet).sort();
}

export function getTaskProgress(task: Task): { completed: number; total: number } {
  const total = task.subtasks.length;
  const completed = task.subtasks.filter((sub) => sub.completed).length;
  return { completed, total };
}

export function isTaskOverdue(task: Task, today: Date): boolean {
  return new Date(task.dueDate) < today && task.status !== "completed";
}

export function groupTasksByStatus(tasks: Task[]): Record<TaskStatus, Task[]> {
  const groups: Record<TaskStatus, Task[]> = {
    "todo": [],
    "in-progress": [],
    "blocked": [],
    "completed": [],
  };

  tasks.forEach((task) => {
    groups[task.status].push(task);
  });

  return groups;
}
