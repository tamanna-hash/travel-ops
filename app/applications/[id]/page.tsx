import { notFound } from "next/navigation";
import { getAllApplications } from "@/data/seed";
import { ApplicationDetailView } from "@/components/applications/ApplicationDetailView";

interface ApplicationDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  const applications = getAllApplications();
  
  // Generate params for first 50 applications (avoid building all 386)
  return applications.slice(0, 50).map((app) => ({
    id: app.id,
  }));
}

export default async function ApplicationDetailPage({
  params,
}: ApplicationDetailPageProps) {
  const { id } = await params;
  const applications = getAllApplications();
  const application = applications.find((app) => app.id === id);

  if (!application) {
    notFound();
  }

  return <ApplicationDetailView application={application} />;
}
