import type { StatusConfig, PriorityConfig, Agency } from "@/types";

// Fixed demo date: December 7, 2026
export const TODAY = new Date("2026-12-07T00:00:00Z");

// Status configuration (labels, colors, order)
export const STATUS_CONFIG: StatusConfig[] = [
  {
    value: "inquiry",
    label: "Inquiry",
    color: "#6b7280",
    bgColor: "#f3f4f6",
    order: 1,
  },
  {
    value: "docs-pending",
    label: "Documents Pending",
    color: "#d97706",
    bgColor: "#fef3c7",
    order: 2,
  },
  {
    value: "verification",
    label: "Document Verification",
    color: "#2563eb",
    bgColor: "#dbeafe",
    order: 3,
  },
  {
    value: "officer-review",
    label: "Officer Review",
    color: "#7c3aed",
    bgColor: "#ede9fe",
    order: 4,
  },
  {
    value: "submitted",
    label: "Submitted",
    color: "#0891b2",
    bgColor: "#cffafe",
    order: 5,
  },
  {
    value: "processing",
    label: "Processing",
    color: "#2563eb",
    bgColor: "#dbeafe",
    order: 6,
  },
  {
    value: "approved",
    label: "Approved",
    color: "#16a34a",
    bgColor: "#dcfce7",
    order: 7,
  },
  {
    value: "rejected",
    label: "Rejected",
    color: "#dc2626",
    bgColor: "#fee2e2",
    order: 8,
  },
  {
    value: "cancelled",
    label: "Cancelled",
    color: "#6b7280",
    bgColor: "#f3f4f6",
    order: 9,
  },
];

// Priority configuration
export const PRIORITY_CONFIG: PriorityConfig[] = [
  { value: "low", label: "Low", color: "#6b7280" },
  { value: "normal", label: "Normal", color: "#2563eb" },
  { value: "high", label: "High", color: "#dc2626" },
  { value: "urgent", label: "Urgent", color: "#dc2626" },
];

// Agencies
export const AGENCIES: Agency[] = [
  {
    id: "meridian-global",
    name: "Meridian Global Mobility",
    subdomain: "meridian",
  },
  {
    id: "apex-horizon",
    name: "Apex Horizon Travel",
    subdomain: "apex",
  },
];

// Country distribution targets (from steering file)
export const TARGET_DISTRIBUTION = {
  UK: 128,
  Canada: 94,
  Germany: 68,
  France: 54,
  Australia: 42,
};

// Pipeline stage targets (from steering file)
export const TARGET_PIPELINE = {
  "docs-pending": 74,
  verification: 58,
  "officer-review": 84,
  submitted: 92,
  processing: 78,
};

// Total targets
export const TARGET_CLIENTS = 1248;
export const TARGET_ACTIVE_APPLICATIONS = 386;
export const TARGET_APPROVED_LAST_30_DAYS = 112;
export const TARGET_REJECTED_ACTIVE = 9; // Rejected applications in active pipeline
export const TARGET_OVERDUE_TASKS = 18; // Tasks past due date

// Hero client/application IDs
export const HERO_CLIENT_ID = "CL-1049";
export const HERO_APP_ID = "APP-2026-0842";
export const HERO_APP_STATUS = "officer-review"; // Source of truth from Q1 resolution

// Officers
export const OFFICER_ALISTAIR_ID = "off-alistair-sterling";
export const OFFICER_WEBER_ID = "off-lukas-weber";
