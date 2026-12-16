import { describe, it, expect } from "vitest";
import {
  isGrantExpired,
  canAccessApplication,
  filterApplicationsForOfficer,
  getOfficerActiveGrants,
  officerCountryMatches,
} from "./permissions";
import type { Application, Grant, Officer } from "@/types";

const TODAY = new Date("2026-12-07T00:00:00Z");
const YESTERDAY = new Date("2026-12-06T00:00:00Z");
const FUTURE = new Date("2027-01-01T00:00:00Z");

describe("permissions.ts", () => {
  describe("isGrantExpired", () => {
    it("returns true if grant expired before current date", () => {
      const grant: Grant = {
        id: "g1",
        officerId: "off1",
        applicationId: "app1",
        grantedBy: "admin",
        grantedAt: "2026-11-01T00:00:00Z",
        expiresAt: YESTERDAY.toISOString(),
        scope: "review",
      };
      expect(isGrantExpired(grant, TODAY)).toBe(true);
    });

    it("returns false if grant expires in the future", () => {
      const grant: Grant = {
        id: "g1",
        officerId: "off1",
        applicationId: "app1",
        grantedBy: "admin",
        grantedAt: "2026-11-01T00:00:00Z",
        expiresAt: FUTURE.toISOString(),
        scope: "review",
      };
      expect(isGrantExpired(grant, TODAY)).toBe(false);
    });

    it("returns false if grant expires exactly on current date", () => {
      const grant: Grant = {
        id: "g1",
        officerId: "off1",
        applicationId: "app1",
        grantedBy: "admin",
        grantedAt: "2026-11-01T00:00:00Z",
        expiresAt: TODAY.toISOString(),
        scope: "review",
      };
      // Expiry at exact date is considered not expired (expires at end of day)
      expect(isGrantExpired(grant, TODAY)).toBe(false);
    });
  });

  describe("canAccessApplication", () => {
    it("grants access when officer has active grant for application", () => {
      const grants: Grant[] = [
        {
          id: "g1",
          officerId: "off-alistair",
          applicationId: "APP-2026-0842",
          grantedBy: "admin",
          grantedAt: "2026-11-01T00:00:00Z",
          expiresAt: FUTURE.toISOString(),
          scope: "review",
        },
      ];
      expect(canAccessApplication("off-alistair", "APP-2026-0842", grants, TODAY)).toBe(true);
    });

    it("denies access when officer has expired grant", () => {
      const grants: Grant[] = [
        {
          id: "g1",
          officerId: "off-alistair",
          applicationId: "APP-2026-0842",
          grantedBy: "admin",
          grantedAt: "2026-10-01T00:00:00Z",
          expiresAt: YESTERDAY.toISOString(),
          scope: "review",
        },
      ];
      expect(canAccessApplication("off-alistair", "APP-2026-0842", grants, TODAY)).toBe(false);
    });

    it("denies access when no grant exists for the application", () => {
      const grants: Grant[] = [
        {
          id: "g1",
          officerId: "off-alistair",
          applicationId: "APP-2026-1234",
          grantedBy: "admin",
          grantedAt: "2026-11-01T00:00:00Z",
          expiresAt: FUTURE.toISOString(),
          scope: "review",
        },
      ];
      expect(canAccessApplication("off-alistair", "APP-2026-9999", grants, TODAY)).toBe(false);
    });

    it("denies access to different officer even if grant exists", () => {
      const grants: Grant[] = [
        {
          id: "g1",
          officerId: "off-alistair",
          applicationId: "APP-2026-0842",
          grantedBy: "admin",
          grantedAt: "2026-11-01T00:00:00Z",
          expiresAt: FUTURE.toISOString(),
          scope: "review",
        },
      ];
      expect(canAccessApplication("off-weber", "APP-2026-0842", grants, TODAY)).toBe(false);
    });
  });

  describe("filterApplicationsForOfficer", () => {
    const applications: Application[] = [
      {
        id: "APP-UK-001",
        appCode: "APP-UK-001",
        clientId: "CL-1",
        clientName: "John Doe",
        country: "UK",
        visaCategory: "Skilled Worker",
        status: "officer-review",
        priority: "normal",
        dueDate: FUTURE.toISOString(),
        agencyId: "meridian-global",
        createdAt: "2026-10-01T00:00:00Z",
      },
      {
        id: "APP-UK-002",
        appCode: "APP-UK-002",
        clientId: "CL-2",
        clientName: "Jane Smith",
        country: "UK",
        visaCategory: "Student",
        status: "submitted",
        priority: "high",
        dueDate: FUTURE.toISOString(),
        agencyId: "meridian-global",
        createdAt: "2026-10-05T00:00:00Z",
      },
      {
        id: "APP-DE-001",
        appCode: "APP-DE-001",
        clientId: "CL-3",
        clientName: "Hans Mueller",
        country: "Germany",
        visaCategory: "Work Permit",
        status: "processing",
        priority: "normal",
        dueDate: FUTURE.toISOString(),
        agencyId: "apex-horizon",
        createdAt: "2026-10-10T00:00:00Z",
      },
    ];

    it("returns only applications with active grants", () => {
      const grants: Grant[] = [
        {
          id: "g1",
          officerId: "off-alistair",
          applicationId: "APP-UK-001",
          grantedBy: "admin",
          grantedAt: "2026-11-01T00:00:00Z",
          expiresAt: FUTURE.toISOString(),
          scope: "review",
        },
      ];
      const result = filterApplicationsForOfficer(applications, "off-alistair", grants, TODAY);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("APP-UK-001");
    });

    it("excludes applications with expired grants", () => {
      const grants: Grant[] = [
        {
          id: "g1",
          officerId: "off-alistair",
          applicationId: "APP-UK-001",
          grantedBy: "admin",
          grantedAt: "2026-10-01T00:00:00Z",
          expiresAt: YESTERDAY.toISOString(),
          scope: "review",
        },
        {
          id: "g2",
          officerId: "off-alistair",
          applicationId: "APP-UK-002",
          grantedBy: "admin",
          grantedAt: "2026-11-01T00:00:00Z",
          expiresAt: FUTURE.toISOString(),
          scope: "review",
        },
      ];
      const result = filterApplicationsForOfficer(applications, "off-alistair", grants, TODAY);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("APP-UK-002");
    });

    it("returns empty array when officer has no grants", () => {
      const grants: Grant[] = [];
      const result = filterApplicationsForOfficer(applications, "off-alistair", grants, TODAY);
      expect(result).toHaveLength(0);
    });

    it("CRITICAL: country match without grant denies access", () => {
      // Officer for UK, but no grant exists
      const grants: Grant[] = [];
      const ukApps = applications.filter((a) => a.country === "UK");
      expect(ukApps).toHaveLength(2); // Two UK apps exist

      const result = filterApplicationsForOfficer(applications, "off-alistair", grants, TODAY);
      expect(result).toHaveLength(0); // But officer sees zero without grants
    });

    it("returns multiple applications when officer has multiple grants", () => {
      const grants: Grant[] = [
        {
          id: "g1",
          officerId: "off-alistair",
          applicationId: "APP-UK-001",
          grantedBy: "admin",
          grantedAt: "2026-11-01T00:00:00Z",
          expiresAt: FUTURE.toISOString(),
          scope: "review",
        },
        {
          id: "g2",
          officerId: "off-alistair",
          applicationId: "APP-UK-002",
          grantedBy: "admin",
          grantedAt: "2026-11-01T00:00:00Z",
          expiresAt: FUTURE.toISOString(),
          scope: "review",
        },
      ];
      const result = filterApplicationsForOfficer(applications, "off-alistair", grants, TODAY);
      expect(result).toHaveLength(2);
      expect(result.map((a) => a.id)).toEqual(["APP-UK-001", "APP-UK-002"]);
    });
  });

  describe("getOfficerActiveGrants", () => {
    it("returns only active grants for the officer", () => {
      const grants: Grant[] = [
        {
          id: "g1",
          officerId: "off-alistair",
          applicationId: "APP-1",
          grantedBy: "admin",
          grantedAt: "2026-11-01T00:00:00Z",
          expiresAt: FUTURE.toISOString(),
          scope: "review",
        },
        {
          id: "g2",
          officerId: "off-alistair",
          applicationId: "APP-2",
          grantedBy: "admin",
          grantedAt: "2026-10-01T00:00:00Z",
          expiresAt: YESTERDAY.toISOString(),
          scope: "review",
        },
        {
          id: "g3",
          officerId: "off-weber",
          applicationId: "APP-3",
          grantedBy: "admin",
          grantedAt: "2026-11-01T00:00:00Z",
          expiresAt: FUTURE.toISOString(),
          scope: "review",
        },
      ];
      const result = getOfficerActiveGrants("off-alistair", grants, TODAY);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("g1");
    });
  });

  describe("officerCountryMatches", () => {
    const officer: Officer = {
      id: "off-alistair",
      name: "Alistair Sterling",
      email: "a.sterling@example.com",
      role: "country-officer",
      countries: ["UK", "France"],
    };

    it("returns true when officer country matches application country", () => {
      const app: Application = {
        id: "APP-1",
        appCode: "APP-1",
        clientId: "CL-1",
        clientName: "John Doe",
        country: "UK",
        visaCategory: "Skilled Worker",
        status: "officer-review",
        priority: "normal",
        dueDate: FUTURE.toISOString(),
        agencyId: "meridian-global",
        createdAt: "2026-10-01T00:00:00Z",
      };
      expect(officerCountryMatches(officer, app)).toBe(true);
    });

    it("returns false when officer country does not match", () => {
      const app: Application = {
        id: "APP-1",
        appCode: "APP-1",
        clientId: "CL-1",
        clientName: "John Doe",
        country: "Germany",
        visaCategory: "Work Permit",
        status: "officer-review",
        priority: "normal",
        dueDate: FUTURE.toISOString(),
        agencyId: "meridian-global",
        createdAt: "2026-10-01T00:00:00Z",
      };
      expect(officerCountryMatches(officer, app)).toBe(false);
    });
  });
});
