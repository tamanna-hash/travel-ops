import { notFound } from "next/navigation";
import { seedData } from "@/data/seed";
import { ClientProfileView } from "@/components/clients/ClientProfileView";

const { clients: SEED_CLIENTS, applications: ALL_APPS } = seedData();

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ClientProfilePage({ params }: PageProps) {
  const { id } = await params;
  const client = SEED_CLIENTS.find((c) => c.id === id);
  if (!client) notFound();

  const apps = ALL_APPS.filter((a) => a.clientId === id);

  return <ClientProfileView client={client} apps={apps} />;
}

// Pre-render the hero client
export function generateStaticParams() {
  return [{ id: "CL-1049" }];
}
