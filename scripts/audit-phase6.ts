/**
 * Phase 6 Tasks Module Audit Script
 * Verifies data integrity and business logic
 */

import { getAllTasks, getAllApplications } from "@/data/seed";
import { TODAY } from "@/constants";
import { isTaskOverdue, filterTasks, sortTasks, getTaskProgress } from "@/lib/tasks-data";

console.log("=== PHASE 6: TASKS MODULE AUDIT ===\n");

// Get all data
const tasks = getAllTasks();
const applications = getAllApplications();

console.log("1. TASK DATA INTEGRITY");
console.log(`   Total tasks: ${tasks.length}`);
console.log(`   Total applications: ${applications.length}`);

// Verify all tasks link to valid applications
let invalidAppLinks = 0;
tasks.forEach(task => {
  const app = applications.find(a => a.id === task.applicationId);
  if (!app) {
    console.log(`   ✗ Task ${task.id} references invalid application ${task.applicationId}`);
    invalidAppLinks++;
  }
});

if (invalidAppLinks === 0) {
  console.log(`   ✓ All ${tasks.length} tasks link to valid applications`);
} else {
  console.log(`   ✗ ${invalidAppLinks} tasks have invalid application links`);
}

// Verify appCode matches
let appCodeMismatches = 0;
tasks.forEach(task => {
  const app = applications.find(a => a.id === task.applicationId);
  if (app && task.appCode !== app.appCode) {
    console.log(`   ✗ Task ${task.id} appCode mismatch: ${task.appCode} vs ${app.appCode}`);
    appCodeMismatches++;
  }
});

if (appCodeMismatches === 0) {
  console.log(`   ✓ All task appCodes match their applications`);
}
console.log();

// 2. TASK STATUS DISTRIBUTION
console.log("2. TASK STATUS DISTRIBUTION");
const statusCounts = {
  'todo': tasks.filter(t => t.status === 'todo').length,
  'in-progress': tasks.filter(t => t.status === 'in-progress').length,
  'blocked': tasks.filter(t => t.status === 'blocked').length,
  'completed': tasks.filter(t => t.status === 'completed').length,
};
console.log(`   To Do: ${statusCounts['todo']}`);
console.log(`   In Progress: ${statusCounts['in-progress']}`);
console.log(`   Blocked: ${statusCounts['blocked']}`);
console.log(`   Completed: ${statusCounts['completed']}`);
console.log(`   Total: ${Object.values(statusCounts).reduce((a, b) => a + b, 0)}`);
console.log();

// 3. TASK PRIORITY DISTRIBUTION
console.log("3. TASK PRIORITY DISTRIBUTION");
const priorityCounts = {
  'urgent': tasks.filter(t => t.priority === 'urgent').length,
  'high': tasks.filter(t => t.priority === 'high').length,
  'normal': tasks.filter(t => t.priority === 'normal').length,
  'low': tasks.filter(t => t.priority === 'low').length,
};
console.log(`   Urgent: ${priorityCounts['urgent']}`);
console.log(`   High: ${priorityCounts['high']}`);
console.log(`   Normal: ${priorityCounts['normal']}`);
console.log(`   Low: ${priorityCounts['low']}`);
console.log();

// 4. OVERDUE CALCULATION VERIFICATION
console.log("4. OVERDUE CALCULATION (TODAY = 2026-12-07)");
const todayCheck = new Date('2026-12-07');
console.log(`   Fixed TODAY: ${todayCheck.toISOString().split('T')[0]}`);

const overdueTasks = tasks.filter(task => isTaskOverdue(task, TODAY));
const overdueNonCompleted = overdueTasks.filter(t => t.status !== 'completed');

console.log(`   Tasks past due date: ${tasks.filter(t => new Date(t.dueDate) < TODAY).length}`);
console.log(`   Overdue (non-completed): ${overdueNonCompleted.length}`);
console.log(`   Completed tasks (not marked overdue): ${tasks.filter(t => t.status === 'completed').length}`);

// Sample some overdue tasks
if (overdueNonCompleted.length > 0) {
  console.log(`   Sample overdue tasks:`);
  overdueNonCompleted.slice(0, 3).forEach(task => {
    console.log(`     - ${task.id}: Due ${task.dueDate}, Status: ${task.status}`);
  });
}
console.log();

// 5. SUBTASK DATA
console.log("5. SUBTASK DATA");
const totalSubtasks = tasks.reduce((sum, task) => sum + task.subtasks.length, 0);
const completedSubtasks = tasks.reduce((sum, task) => 
  sum + task.subtasks.filter(s => s.completed).length, 0
);
console.log(`   Total subtasks: ${totalSubtasks}`);
console.log(`   Completed subtasks: ${completedSubtasks}`);
console.log(`   Completion rate: ${((completedSubtasks / totalSubtasks) * 100).toFixed(1)}%`);

// Check all subtasks have required fields
let subtaskIssues = 0;
tasks.forEach(task => {
  task.subtasks.forEach(subtask => {
    if (!subtask.id || !subtask.title || typeof subtask.completed !== 'boolean') {
      console.log(`   ✗ Subtask in ${task.id} missing required fields`);
      subtaskIssues++;
    }
  });
});

if (subtaskIssues === 0) {
  console.log(`   ✓ All ${totalSubtasks} subtasks have required fields`);
}
console.log();

// 6. ASSIGNEE DATA
console.log("6. ASSIGNEE DATA");
const allAssignees = new Set<string>();
tasks.forEach(task => {
  task.assignees.forEach(assignee => allAssignees.add(assignee));
});
console.log(`   Unique assignees: ${allAssignees.size}`);
console.log(`   Assignees: ${Array.from(allAssignees).join(', ')}`);

const tasksWithoutAssignees = tasks.filter(t => t.assignees.length === 0);
if (tasksWithoutAssignees.length > 0) {
  console.log(`   ⚠️  ${tasksWithoutAssignees.length} tasks have no assignees`);
} else {
  console.log(`   ✓ All tasks have at least one assignee`);
}
console.log();

// 7. FILTER LOGIC VERIFICATION
console.log("7. FILTER LOGIC VERIFICATION");

// Test search
const searchResults = filterTasks(tasks, {
  search: 'APP-2026-',
  status: 'all',
  priority: 'all',
  assignee: 'all',
});
console.log(`   Search "APP-2026-": ${searchResults.length} results`);

// Test status filter
const inProgressTasks = filterTasks(tasks, {
  search: '',
  status: 'in-progress',
  priority: 'all',
  assignee: 'all',
});
console.log(`   Filter status=in-progress: ${inProgressTasks.length} tasks`);

// Test priority filter
const urgentTasks = filterTasks(tasks, {
  search: '',
  status: 'all',
  priority: 'urgent',
  assignee: 'all',
});
console.log(`   Filter priority=urgent: ${urgentTasks.length} tasks`);

// Test combined filters
const combinedResults = filterTasks(tasks, {
  search: '',
  status: 'in-progress',
  priority: 'urgent',
  assignee: 'all',
});
console.log(`   Filter status=in-progress AND priority=urgent: ${combinedResults.length} tasks`);
console.log();

// 8. SORT LOGIC VERIFICATION
console.log("8. SORT LOGIC VERIFICATION");

const sortedByDueDate = sortTasks(tasks, 'dueDate-asc');
console.log(`   Sort dueDate-asc: First due ${sortedByDueDate[0].dueDate}, Last due ${sortedByDueDate[sortedByDueDate.length - 1].dueDate}`);

const sortedByPriority = sortTasks(tasks, 'priority-high-first');
console.log(`   Sort priority-high-first: First priority ${sortedByPriority[0].priority}, Last priority ${sortedByPriority[sortedByPriority.length - 1].priority}`);
console.log();

// 9. TASK PROGRESS CALCULATION
console.log("9. TASK PROGRESS CALCULATION");
const taskWithProgress = tasks.find(t => t.subtasks.length > 0);
if (taskWithProgress) {
  const progress = getTaskProgress(taskWithProgress);
  console.log(`   Sample task ${taskWithProgress.id}:`);
  console.log(`     Total subtasks: ${progress.total}`);
  console.log(`     Completed: ${progress.completed}`);
  console.log(`     Progress: ${progress.total > 0 ? Math.round((progress.completed / progress.total) * 100) : 0}%`);
}
console.log();

// 10. DATA CONSISTENCY CHECK
console.log("10. DATA CONSISTENCY CHECK");
let consistencyIssues = 0;

tasks.forEach(task => {
  // Check required fields
  if (!task.id || !task.title || !task.applicationId || !task.appCode || 
      !task.status || !task.priority || !task.dueDate || !task.agencyId) {
    console.log(`   ✗ Task ${task.id} missing required fields`);
    consistencyIssues++;
  }

  // Check assignees is array
  if (!Array.isArray(task.assignees)) {
    console.log(`   ✗ Task ${task.id} assignees is not an array`);
    consistencyIssues++;
  }

  // Check subtasks is array
  if (!Array.isArray(task.subtasks)) {
    console.log(`   ✗ Task ${task.id} subtasks is not an array`);
    consistencyIssues++;
  }

  // Check comments is array
  if (!Array.isArray(task.comments)) {
    console.log(`   ✗ Task ${task.id} comments is not an array`);
    consistencyIssues++;
  }
});

if (consistencyIssues === 0) {
  console.log(`   ✓ All ${tasks.length} tasks have consistent data structure`);
}
console.log();

console.log("=== AUDIT COMPLETE ===");
console.log(`Total tasks: ${tasks.length}`);
console.log(`Total issues: ${invalidAppLinks + appCodeMismatches + subtaskIssues + consistencyIssues}`);
