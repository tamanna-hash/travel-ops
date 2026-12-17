"use client";

import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, Download, Mail, Phone, Calendar, FileText, Shield } from "lucide-react";
import { ClientStatusBadge, StatusBadge } from "@/components/shared/StatusBadge";
import { format } from "date-fns";
import type { Client, Application } from "@/types";

interface ClientProfileViewProps {
  client: Client;
  apps: Application[];
}

export function ClientProfileView({ client, apps }: ClientProfileViewProps) {
  const passportExpiry = new Date(client.passportExpiry);
  const passportIssue = new Date(client.passportIssueDate);
  const createdAt = new Date(client.createdAt);

  const activeApps = apps.filter((a) =>
    ["docs-pending", "verification", "officer-review", "submitted", "processing"].includes(a.status)
  );
  const completedApps = apps.filter((a) =>
    ["approved", "rejected", "cancelled"].includes(a.status)
  );

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500">
        <Link
          href="/clients"
          className="hover:text-blue-600 transition-colors flex items-center gap-1"
        >
          <ArrowLeft className="w-4 h-4" />
          Clients
        </Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">{client.name}</span>
      </nav>

      {/* Profile header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          {/* Avatar */}
          <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
            {client.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </div>

          {/* Identity */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3 mb-1">
              <h1 className="text-xl font-semibold text-gray-900">{client.name}</h1>
              <ClientStatusBadge status={client.status} />
            </div>
            <p className="text-sm text-gray-500">
              {client.clientCode} · {client.nationality} · Added{" "}
              {format(createdAt, "d MMM yyyy")}
            </p>
            <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600">
              <span className="flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-gray-400" />
                {client.email}
              </span>
              <span className="flex items-center gap-1.5">
                <Phone className="w-4 h-4 text-gray-400" />
                +1 555 000 0000 (demo)
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 flex-shrink-0 flex-wrap">
            <button
              onClick={() => toast.info("Export CSV — this would download a sample file")}
              className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
            <Link
              href="/not-implemented"
              className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              <FileText className="w-4 h-4" />
              New Application
            </Link>
          </div>
        </div>
      </div>

      {/* Two-column layout on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="space-y-4">
          <Card title="Passport & Identity" icon={Shield}>
            <dl className="space-y-3">
              <ProfileRow label="Passport No." value={client.passportNumber} mono />
              <ProfileRow label="Issue Date" value={format(passportIssue, "d MMM yyyy")} />
              <ProfileRow
                label="Expiry Date"
                value={format(passportExpiry, "d MMM yyyy")}
                highlight={
                  passportExpiry.getTime() - Date.now() < 180 * 24 * 60 * 60 * 1000
                }
                highlightText="Expires soon"
              />
              <ProfileRow label="Nationality" value={client.nationality} />
            </dl>
          </Card>

          <Card title="Case Management" icon={FileText}>
            <dl className="space-y-3">
              <ProfileRow label="Assigned Staff" value={client.assignedStaff} />
              <ProfileRow
                label="Agency"
                value={
                  client.agencyId === "meridian-global"
                    ? "Meridian Global"
                    : "Apex Horizon"
                }
              />
              <ProfileRow label="Client Since" value={format(createdAt, "d MMM yyyy")} />
              <ProfileRow label="Total Applications" value={String(apps.length)} />
            </dl>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <StatBox label="Active Apps" value={String(activeApps.length)} color="blue" />
            <StatBox label="Completed" value={String(completedApps.length)} color="green" />
          </div>
        </div>

        {/* Right column */}
        <div className="lg:col-span-2 space-y-4">
          <Card title={`Active Applications (${activeApps.length})`} icon={FileText}>
            {activeApps.length === 0 ? (
              <p className="text-sm text-gray-500 py-2">No active applications.</p>
            ) : (
              <div className="space-y-2">
                {activeApps.map((app) => (
                  <AppRow key={app.id} app={app} />
                ))}
              </div>
            )}
          </Card>

          {completedApps.length > 0 && (
            <Card
              title={`Completed Applications (${completedApps.length})`}
              icon={FileText}
            >
              <div className="space-y-2">
                {completedApps.slice(0, 5).map((app) => (
                  <AppRow key={app.id} app={app} />
                ))}
                {completedApps.length > 5 && (
                  <p className="text-xs text-gray-400 pt-1">
                    +{completedApps.length - 5} more — available in full applications view
                  </p>
                )}
              </div>
            </Card>
          )}

          {apps.length === 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
              <FileText className="w-8 h-8 text-gray-300 mx-auto mb-3" />
              <p className="text-sm font-medium text-gray-700">No applications yet</p>
              <p className="text-xs text-gray-500 mt-1">
                Create a new visa application for this client.
              </p>
              <Link
                href="/not-implemented"
                className="inline-flex items-center gap-2 mt-4 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                New Application
              </Link>
            </div>
          )}

          <Card title="Activity Timeline" icon={Calendar}>
            <div className="space-y-3">
              <TimelineEntry
                text="Client profile created"
                when={format(createdAt, "d MMM yyyy")}
                type="system"
              />
              {apps.length > 0 && (
                <TimelineEntry
                  text={`First application ${apps[0].appCode} opened`}
                  when={format(new Date(apps[0].createdAt), "d MMM yyyy")}
                  type="app"
                />
              )}
              <TimelineEntry
                text="Biometric reminder sent"
                when="Yesterday (demo)"
                type="system"
              />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ── Sub-components ── */

function Card({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: typeof FileText;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center gap-2 mb-4">
        <Icon className="w-4 h-4 text-gray-400" />
        <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function ProfileRow({
  label,
  value,
  mono,
  highlight,
  highlightText,
}: {
  label: string;
  value: string;
  mono?: boolean;
  highlight?: boolean;
  highlightText?: string;
}) {
  return (
    <div className="flex justify-between gap-2 text-sm">
      <dt className="text-gray-500 flex-shrink-0">{label}</dt>
      <dd
        className={`text-right ${mono ? "font-mono text-xs" : ""} ${
          highlight ? "text-amber-600 font-medium" : "text-gray-900"
        }`}
      >
        {value}
        {highlight && highlightText && (
          <span className="ml-1.5 text-xs font-normal bg-amber-50 text-amber-600 px-1.5 py-0.5 rounded">
            {highlightText}
          </span>
        )}
      </dd>
    </div>
  );
}

function StatBox({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: "blue" | "green";
}) {
  return (
    <div className={`rounded-lg p-3 ${color === "blue" ? "bg-blue-50" : "bg-green-50"}`}>
      <p className={`text-xs ${color === "blue" ? "text-blue-600" : "text-green-600"}`}>
        {label}
      </p>
      <p
        className={`text-2xl font-semibold mt-0.5 ${
          color === "blue" ? "text-blue-700" : "text-green-700"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function AppRow({ app }: { app: Application }) {
  return (
    <div className="flex items-center justify-between gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
      <div className="min-w-0">
        <p className="text-sm font-medium text-blue-600">{app.appCode}</p>
        <p className="text-xs text-gray-600 truncate">
          {app.visaCategory} · {app.country}
        </p>
        <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          Due {format(new Date(app.dueDate), "d MMM yyyy")}
        </p>
      </div>
      <StatusBadge status={app.status} size="sm" />
    </div>
  );
}

function TimelineEntry({
  text,
  when,
  type,
}: {
  text: string;
  when: string;
  type: "system" | "app";
}) {
  return (
    <div className="flex items-start gap-3">
      <div
        className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
          type === "system" ? "bg-gray-100" : "bg-blue-50"
        }`}
      >
        {type === "system" ? (
          <Calendar className="w-3 h-3 text-gray-500" />
        ) : (
          <FileText className="w-3 h-3 text-blue-600" />
        )}
      </div>
      <div className="text-sm">
        <span className="text-gray-900">{text}</span>
        <span className="text-gray-400 text-xs ml-2">{when}</span>
      </div>
    </div>
  );
}
