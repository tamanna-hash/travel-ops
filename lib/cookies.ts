/**
 * Cookie utilities for active role and officer management (client-side only for Phase 1)
 */

import type { Role } from "@/types";
import { OFFICER_ALISTAIR_ID } from "./constants";

const ROLE_COOKIE_NAME = "travelops-active-role";
const OFFICER_COOKIE_NAME = "travelops-active-officer";

/**
 * Set active role cookie (client-side)
 */
export function setActiveRoleClient(role: Role): void {
  if (typeof document !== "undefined") {
    document.cookie = `${ROLE_COOKIE_NAME}=${role}; path=/; max-age=${60 * 60 * 24 * 365}`; // 1 year
  }
}

/**
 * Get active role from cookies (client-side)
 */
export function getActiveRoleClient(): Role {
  if (typeof document === "undefined") return "owner";

  const cookies = document.cookie.split("; ");
  const roleCookie = cookies.find((c) => c.startsWith(`${ROLE_COOKIE_NAME}=`));
  if (!roleCookie) return "owner";

  const value = roleCookie.split("=")[1];
  return (value as Role) || "owner";
}

/**
 * Set active officer ID cookie (client-side)
 */
export function setActiveOfficerClient(officerId: string): void {
  if (typeof document !== "undefined") {
    document.cookie = `${OFFICER_COOKIE_NAME}=${officerId}; path=/; max-age=${60 * 60 * 24 * 365}`; // 1 year
  }
}

/**
 * Get active officer ID from cookies (client-side)
 */
export function getActiveOfficerClient(): string {
  if (typeof document === "undefined") return OFFICER_ALISTAIR_ID;

  const cookies = document.cookie.split("; ");
  const officerCookie = cookies.find((c) => c.startsWith(`${OFFICER_COOKIE_NAME}=`));
  if (!officerCookie) return OFFICER_ALISTAIR_ID;

  const value = officerCookie.split("=")[1];
  return value || OFFICER_ALISTAIR_ID;
}
