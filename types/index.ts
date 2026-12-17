// Core entity types for TravelOps

export type AgencyId = "meridian-global" | "apex-horizon";

export type Status =
  | "inquiry"
  | "docs-pending"
  | "verification"
  | "officer-review"
  | "submitted"
  | "processing"
  | "approved"
  | "rejected"
  | "cancelled";

export type Priority = "low" | "normal" | "high" | "urgent";

export type TaskStatus = "todo" | "in-progress" | "blocked" | "completed";

export type Country = "UK" | "Canada" | "Germany" | "France" | "Australia" | "UAE" | "Sweden" | "Japan" | "Nigeria" | "Chile";

export type Role = "owner" | "officer";

export interface Agency {
  id: AgencyId;
  name: string;
  subdomain: string;
}

export interface Client {
  id: string;
  clientCode: string;
  name: string;
  email: string;
  nationality: Country;
  passportNumber: string;
  passportIssueDate: string;
  passportExpiry: string;
  assignedStaff: string;
  status: "active" | "inactive";
  agencyId: AgencyId;
  createdAt: string;
}

export interface Application {
  id: string;
  appCode: string;
  clientId: string;
  clientName: string;
  country: Country;
  visaCategory: string;
  status: Status;
  priority: Priority;
  assignedOfficer?: string;
  dueDate: string;
  agencyId: AgencyId;
  createdAt: string;
  submittedAt?: string;
  approvedAt?: string;
  rejectedAt?: string;
}

export interface Document {
  id: string;
  name: string;
  type: "passport" | "bank-statement" | "employment" | "visa-form" | "insurance" | "other";
  applicationId: string;
  uploadedBy: string;
  uploadedAt: string;
  verified: boolean;
  verifiedBy?: string;
  verifiedAt?: string;
  correctionNeeded: boolean;
  correctionReason?: string;
  version: number;
  agencyId: AgencyId;
}

export interface Task {
  id: string;
  title: string;
  applicationId: string;
  appCode: string;
  status: TaskStatus;
  priority: Priority;
  assignees: string[];
  dueDate: string;
  subtasks: Subtask[];
  comments: Comment[];
  agencyId: AgencyId;
  createdAt: string;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  timestamp: string;
}

export interface Officer {
  id: string;
  name: string;
  email: string;
  role: "country-officer" | "management-officer";
  countries: Country[];
  agencyId?: AgencyId; // Officers can work across agencies
}

export interface Grant {
  id: string;
  officerId: string;
  applicationId: string;
  grantedBy: string;
  grantedAt: string;
  expiresAt: string;
  scope: "view" | "review" | "full";
  restricted?: boolean; // For the "Restricted Client Record" row
}

export interface Activity {
  id: string;
  type: "officer-approval" | "correction-requested" | "case-granted" | "client-onboarded" | "status-updated";
  title: string;
  subtitle?: string;
  timestamp: string;
  applicationId?: string;
  appCode?: string;
}

export interface Notification {
  id: string;
  type: "rejected-document" | "deadline-reminder" | "permission-change" | "correction-request";
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
  applicationId?: string;
  appCode?: string;
}

// Status configuration
export interface StatusConfig {
  value: Status;
  label: string;
  color: string;
  bgColor: string;
  order: number;
}

export interface PriorityConfig {
  value: Priority;
  label: string;
  color: string;
}
