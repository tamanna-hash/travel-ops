/**
 * Cookie utilities for active role management
 * Server and client compatible
 */

import { cookies } from "next/headers";
import type { Role } from "@/types";

const ROLE_COOKIE_NAME = "travelops-active-role";

/**
 * Get active role from cookies (server-side)
 */
export async function getActiveRole(): Promise<Role> {
  const cookieStore = await cookies();
  const roleCookie = cookieStore.get(ROLE_COOKIE_NAME);
  return (roleCookie?.value as Role) || "owner";
}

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
