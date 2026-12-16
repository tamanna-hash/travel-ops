/**
 * Permission and access control layer for TravelOps
 * 
 * CRITICAL RULES:
 * - Officers see ONLY applications explicitly granted to them
 * - Country membership grants nothing
 * - Expired grants are denied
 * - Grants must be active (expiresAt > TODAY)
 */

import type { Application, Grant, Officer } from "@/types";
import { TODAY } from "./constants";

/**
 * Check if a grant is expired
 */
export function isGrantExpired(grant: Grant, currentDate: Date = TODAY): boolean {
  const expiryDate = new Date(grant.expiresAt);
  return expiryDate < currentDate;
}

/**
 * Check if an officer has an active (non-expired) grant for an application
 */
export function hasActiveGrant(
  officerId: string,
  applicationId: string,
  grants: Grant[],
  currentDate: Date = TODAY
): boolean {
  return grants.some(
    (grant) =>
      grant.officerId === officerId &&
      grant.applicationId === applicationId &&
      !isGrantExpired(grant, currentDate)
  );
}

/**
 * Check if an officer can access a specific application
 * 
 * Returns true ONLY if:
 * 1. An explicit grant exists for (officerId, applicationId)
 * 2. The grant is not expired (expiresAt > currentDate)
 * 
 * Country membership alone does NOT grant access.
 */
export function canAccessApplication(
  officerId: string,
  applicationId: string,
  grants: Grant[],
  currentDate: Date = TODAY
): boolean {
  return hasActiveGrant(officerId, applicationId, grants, currentDate);
}

/**
 * Filter applications for an officer based on grants
 * 
 * Returns only applications the officer has explicit, non-expired grants for.
 * Country matching without a grant returns nothing.
 */
export function filterApplicationsForOfficer(
  applications: Application[],
  officerId: string,
  grants: Grant[],
  currentDate: Date = TODAY
): Application[] {
  // Get all active grants for this officer
  const activeGrants = grants.filter(
    (grant) => grant.officerId === officerId && !isGrantExpired(grant, currentDate)
  );

  // Create a Set of applicationIds for fast lookup
  const grantedAppIds = new Set(activeGrants.map((g) => g.applicationId));

  // Return only applications with active grants
  return applications.filter((app) => grantedAppIds.has(app.id));
}

/**
 * Get all grants for an officer (including expired ones)
 */
export function getOfficerGrants(officerId: string, grants: Grant[]): Grant[] {
  return grants.filter((g) => g.officerId === officerId);
}

/**
 * Get all active grants for an officer
 */
export function getOfficerActiveGrants(
  officerId: string,
  grants: Grant[],
  currentDate: Date = TODAY
): Grant[] {
  return grants.filter(
    (g) => g.officerId === officerId && !isGrantExpired(g, currentDate)
  );
}

/**
 * Check if an officer's country matches an application's country
 * This is NOT sufficient for access — only used for display/filtering hints.
 */
export function officerCountryMatches(
  officer: Officer,
  application: Application
): boolean {
  return officer.countries.includes(application.country);
}

/**
 * Get restricted grants (for "Restricted Client Record" display)
 */
export function getRestrictedGrants(
  officerId: string,
  grants: Grant[],
  currentDate: Date = TODAY
): Grant[] {
  return grants.filter(
    (g) =>
      g.officerId === officerId &&
      g.restricted === true &&
      !isGrantExpired(g, currentDate)
  );
}
