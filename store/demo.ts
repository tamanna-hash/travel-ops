/**
 * Zustand store for mutable demo state
 * Uses persist middleware to survive page reloads
 * Hydrates after mount to avoid SSR mismatches
 *
 * Note: deletedDocuments stored as string[] (not Set) because JSON.stringify
 * cannot serialize a Set — it becomes {} and .has() would crash on reload.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useEffect } from "react";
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
  reason?: string;
  reviewedBy: string;
  reviewedAt: string;
}

interface DemoState {
  // Mutable state
  applicationStatuses: Record<string, Status>;
  applicationOfficers: Record<string, string>;
  correctionRequests: Record<string, CorrectionRequest>;
  applicationReviews: Record<string, ApplicationReview>;
  documentVerifications: Record<string, boolean>;
  documentPermissions: Record<string, string[]>;
  deletedDocuments: string[]; // array, not Set — Set is not JSON-serializable
  taskStatuses: Record<string, TaskStatus>;
  taskPriorities: Record<string, Priority>;
  subtaskCompletions: Record<string, boolean>;
  grants: Grant[];
  notifications: Notification[];
  addedClients: Client[];
  clientStatusOverrides: Record<string, "active" | "inactive">;

  // Hydration flag
  hydrated: boolean;

  // Derived helper (not persisted)
  isDocumentDeleted: (docId: string) => boolean;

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
  applicationStatuses: {} as Record<string, Status>,
  applicationOfficers: {} as Record<string, string>,
  correctionRequests: {} as Record<string, CorrectionRequest>,
  applicationReviews: {} as Record<string, ApplicationReview>,
  documentVerifications: {} as Record<string, boolean>,
  documentPermissions: {} as Record<string, string[]>,
  deletedDocuments: [] as string[],
  taskStatuses: {} as Record<string, TaskStatus>,
  taskPriorities: {} as Record<string, Priority>,
  subtaskCompletions: {} as Record<string, boolean>,
  grants: [] as Grant[],
  notifications: [] as Notification[],
  addedClients: [] as Client[],
  clientStatusOverrides: {} as Record<string, "active" | "inactive">,
  hydrated: false,
};

export const useDemoStore = create<DemoState>()(
  persist(
    (set, get) => ({
      ...initialState,

      isDocumentDeleted: (docId: string) => get().deletedDocuments.includes(docId),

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
        set((state) => ({
          deletedDocuments: state.deletedDocuments.includes(docId)
            ? state.deletedDocuments
            : [...state.deletedDocuments, docId],
        })),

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

      resetDemo: () => set({ ...initialState, hydrated: true }),
    }),
    {
      name: "travelops-demo-storage",
    }
  )
);

/**
 * Hook to trigger hydration after mount.
 * Uses useEffect to avoid "set during render" React warnings.
 */
export function useHydration() {
  const hydrated = useDemoStore((state) => state.hydrated);
  const setHydrated = useDemoStore((state) => state.setHydrated);

  useEffect(() => {
    if (!hydrated) setHydrated(true);
  }, [hydrated, setHydrated]);

  return hydrated;
}
