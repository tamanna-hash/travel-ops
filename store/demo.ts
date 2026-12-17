/**
 * Zustand store for mutable demo state
 * Uses persist middleware to survive page reloads
 * Hydrates after mount to avoid SSR mismatches
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Status, TaskStatus, Priority, Notification, Grant, Client } from "@/types";

interface CorrectionRequest {
  applicationId: string;
  reason: string;
  requestedBy: string;
  requestedAt: string;
}

interface ApplicationReview {
  applicationId: string;
  action: "approved" | "rejected" | "correction-requested";
  reason?: string; // Required for reject and correction-requested
  reviewedBy: string;
  reviewedAt: string;
}

interface DemoState {
  // Mutable state
  applicationStatuses: Record<string, Status>;
  applicationOfficers: Record<string, string>; // appId -> officerName
  correctionRequests: Record<string, CorrectionRequest>; // appId -> latest request
  applicationReviews: Record<string, ApplicationReview>; // appId -> latest review
  documentVerifications: Record<string, boolean>;
  documentPermissions: Record<string, string[]>; // docId -> array of permission keys
  deletedDocuments: Set<string>; // docIds of deleted documents
  taskStatuses: Record<string, TaskStatus>; // taskId -> status
  taskPriorities: Record<string, Priority>; // taskId -> priority
  subtaskCompletions: Record<string, boolean>; // subtaskId -> completed
  grants: Grant[];
  notifications: Notification[];
  // Client overrides: new clients added in-session, status overrides
  addedClients: Client[];
  clientStatusOverrides: Record<string, "active" | "inactive">;

  // Hydration flag
  hydrated: boolean;

  // Actions
  setHydrated: (hydrated: boolean) => void;
  updateApplicationStatus: (appId: string, status: Status) => void;
  assignOfficer: (appId: string, officerName: string) => void;
  requestCorrection: (appId: string, reason: string, requestedBy: string) => void;
  approveApplication: (appId: string, reviewedBy: string) => void;
  rejectApplication: (appId: string, reason: string, reviewedBy: string) => void;
  requestApplicationCorrection: (appId: string, reason: string, reviewedBy: string) => void;
  toggleDocumentVerification: (docId: string) => void;
  updateDocumentPermissions: (docId: string, permissions: string[]) => void;
  deleteDocument: (docId: string) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  updateTaskPriority: (taskId: string, priority: Priority) => void;
  toggleSubtask: (subtaskId: string) => void;
  addGrant: (grant: Grant) => void;
  addNotification: (notification: Notification) => void;
  markNotificationRead: (notificationId: string) => void;
  addClient: (client: Client) => void;
  updateClientStatus: (clientId: string, status: "active" | "inactive") => void;
  resetDemo: () => void;
}

const initialState = {
  applicationStatuses: {},
  applicationOfficers: {},
  correctionRequests: {},
  applicationReviews: {},
  documentVerifications: {},
  documentPermissions: {},
  deletedDocuments: new Set<string>(),
  taskStatuses: {},
  taskPriorities: {},
  subtaskCompletions: {},
  grants: [],
  notifications: [],
  addedClients: [],
  clientStatusOverrides: {},
  hydrated: false,
};

export const useDemoStore = create<DemoState>()(
  persist(
    (set) => ({
      ...initialState,

      setHydrated: (hydrated) => set({ hydrated }),

      updateApplicationStatus: (appId, status) =>
        set((state) => ({
          applicationStatuses: { ...state.applicationStatuses, [appId]: status },
        })),

      assignOfficer: (appId, officerName) =>
        set((state) => ({
          applicationOfficers: { ...state.applicationOfficers, [appId]: officerName },
        })),

      requestCorrection: (appId, reason, requestedBy) =>
        set((state) => ({
          correctionRequests: {
            ...state.correctionRequests,
            [appId]: {
              applicationId: appId,
              reason,
              requestedBy,
              requestedAt: new Date().toISOString(),
            },
          },
        })),

      approveApplication: (appId, reviewedBy) =>
        set((state) => ({
          applicationStatuses: { ...state.applicationStatuses, [appId]: "approved" },
          applicationReviews: {
            ...state.applicationReviews,
            [appId]: {
              applicationId: appId,
              action: "approved",
              reviewedBy,
              reviewedAt: new Date().toISOString(),
            },
          },
        })),

      rejectApplication: (appId, reason, reviewedBy) =>
        set((state) => ({
          applicationStatuses: { ...state.applicationStatuses, [appId]: "rejected" },
          applicationReviews: {
            ...state.applicationReviews,
            [appId]: {
              applicationId: appId,
              action: "rejected",
              reason,
              reviewedBy,
              reviewedAt: new Date().toISOString(),
            },
          },
        })),

      requestApplicationCorrection: (appId, reason, reviewedBy) =>
        set((state) => ({
          applicationStatuses: { ...state.applicationStatuses, [appId]: "docs-pending" },
          correctionRequests: {
            ...state.correctionRequests,
            [appId]: {
              applicationId: appId,
              reason,
              requestedBy: reviewedBy,
              requestedAt: new Date().toISOString(),
            },
          },
          applicationReviews: {
            ...state.applicationReviews,
            [appId]: {
              applicationId: appId,
              action: "correction-requested",
              reason,
              reviewedBy,
              reviewedAt: new Date().toISOString(),
            },
          },
        })),

      toggleDocumentVerification: (docId) =>
        set((state) => ({
          documentVerifications: {
            ...state.documentVerifications,
            [docId]: !state.documentVerifications[docId],
          },
        })),

      updateDocumentPermissions: (docId, permissions) =>
        set((state) => ({
          documentPermissions: {
            ...state.documentPermissions,
            [docId]: permissions,
          },
        })),

      deleteDocument: (docId) =>
        set((state) => {
          const newDeleted = new Set(state.deletedDocuments);
          newDeleted.add(docId);
          return { deletedDocuments: newDeleted };
        }),

      updateTaskStatus: (taskId, status) =>
        set((state) => ({
          taskStatuses: { ...state.taskStatuses, [taskId]: status },
        })),

      updateTaskPriority: (taskId, priority) =>
        set((state) => ({
          taskPriorities: { ...state.taskPriorities, [taskId]: priority },
        })),

      toggleSubtask: (subtaskId) =>
        set((state) => ({
          subtaskCompletions: {
            ...state.subtaskCompletions,
            [subtaskId]: !state.subtaskCompletions[subtaskId],
          },
        })),

      addGrant: (grant) =>
        set((state) => ({
          grants: [...state.grants, grant],
        })),

      addNotification: (notification) =>
        set((state) => ({
          notifications: [notification, ...state.notifications],
        })),

      markNotificationRead: (notificationId) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === notificationId ? { ...n, read: true } : n
          ),
        })),

      addClient: (client) =>
        set((state) => ({
          addedClients: [client, ...state.addedClients],
        })),

      updateClientStatus: (clientId, status) =>
        set((state) => ({
          clientStatusOverrides: {
            ...state.clientStatusOverrides,
            [clientId]: status,
          },
        })),

      resetDemo: () => set(initialState),
    }),
    {
      name: "travelops-demo-storage",
    }
  )
);

// Hook to trigger hydration after mount
export function useHydration() {
  const hydrated = useDemoStore((state) => state.hydrated);
  const setHydrated = useDemoStore((state) => state.setHydrated);

  if (typeof window !== "undefined" && !hydrated) {
    setHydrated(true);
  }

  return hydrated;
}
