"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { seedData } from "@/data/seed";
import { getActiveOfficerClient } from "@/lib/cookies";
import { canAccessApplication } from "@/lib/permissions";
import { getApplicationDocuments } from "@/lib/officer-data";
import { useDemoStore, useHydration } from "@/store/demo";
import { RestrictedAccess } from "@/components/officer/RestrictedAccess";
import { ApplicationReview } from "@/components/officer/ApplicationReview";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { OFFICER_ALISTAIR_ID } from "@/lib/constants";
import { toast } from "sonner";

export default function OfficerApplicationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const hydrated = useHydration();
  const [mounted, setMounted] = useState(false);
  const [officerId, setOfficerId] = useState<string>(OFFICER_ALISTAIR_ID);
  const [pendingNav, setPendingNav] = useState(false);

  // Get store state and actions
  const applicationStatuses = useDemoStore((state) => state.applicationStatuses);
  const correctionRequests = useDemoStore((state) => state.correctionRequests);
  const approveApplication = useDemoStore((state) => state.approveApplication);
  const rejectApplication = useDemoStore((state) => state.rejectApplication);
  const requestApplicationCorrection = useDemoStore((state) => state.requestApplicationCorrection);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      setOfficerId(getActiveOfficerClient());
    }
  }, []);

  // Navigate away after a review action, cancel if component unmounts first
  useEffect(() => {
    if (!pendingNav) return;
    const id = setTimeout(() => router.push("/officer/cases"), 1500);
    return () => clearTimeout(id);
  }, [pendingNav, router]);

  if (!mounted || !hydrated) {
    return (
      <div className="p-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  const applicationId = params?.id as string;
  if (!applicationId) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-red-600">Invalid application ID</h1>
      </div>
    );
  }

  const data = seedData();
  
  // Apply store overrides to applications
  const applications = data.applications.map((app) => ({
    ...app,
    status: applicationStatuses[app.id] || app.status,
  }));

  // Apply correction requests to documents
  const documents = data.documents.map((doc) => {
    const corrReq = correctionRequests[doc.applicationId];
    if (corrReq) {
      return { ...doc, correctionNeeded: true, correctionReason: corrReq.reason };
    }
    return doc;
  });

  const officer = data.officers.find((o) => o.id === officerId);
  if (!officer) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-red-600">Officer not found</h1>
      </div>
    );
  }

  // Check access permission
  const hasAccess = canAccessApplication(officerId, applicationId, data.grants);
  
  if (!hasAccess) {
    return <RestrictedAccess resourceType="application" />;
  }

  // Find the application
  const application = applications.find((app) => app.id === applicationId);
  if (!application) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-red-600">Application not found</h1>
      </div>
    );
  }

  // Get application documents
  const appDocuments = getApplicationDocuments(applicationId, documents);

  // Action handlers
  const handleApprove = () => {
    approveApplication(applicationId, officer.name);
    toast.success("Application Approved", {
      description: `${application.appCode} has been approved successfully`,
    });
    setPendingNav(true);
  };

  const handleReject = (reason: string) => {
    rejectApplication(applicationId, reason, officer.name);
    toast.error("Application Rejected", {
      description: `${application.appCode} has been rejected`,
    });
    setPendingNav(true);
  };

  const handleRequestCorrection = (reason: string) => {
    requestApplicationCorrection(applicationId, reason, officer.name);
    toast.warning("Correction Requested", {
      description: `${application.appCode} returned to Documents Pending status`,
    });
    setPendingNav(true);
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      {/* Back Navigation */}
      <Link
        href="/officer/cases"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Authorized Cases
      </Link>

      {/* Application Review */}
      <ApplicationReview
        application={application}
        documents={appDocuments}
        officerName={officer.name}
        onApprove={handleApprove}
        onReject={handleReject}
        onRequestCorrection={handleRequestCorrection}
      />
    </div>
  );
}
