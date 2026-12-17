"use client";

import Link from "next/link";
import { X, ExternalLink, FileText, Upload, Phone, Mail, Calendar } from "lucide-react";
import { ClientStatusBadge, StatusBadge } from "@/components/shared/StatusBadge";
import { seedData } from "@/data/seed";
import { format } from "date-fns";
import { toast } from "sonner";
import type { Client } from "@/types";

// Get applications once at module level (server-safe, deterministic)
const { applications } = seedData();

interface ClientSidePanelProps {
  client: Client;
  onClose: () => void;
}

export function ClientSidePanel({ client, onClose }: ClientSidePanelProps) {
  // Applications for this client (seed + hero — capped at 3 for the panel)
  const clientApps = applications
    .filter((a) => a.clientId === client.id)
    .slice(0, 3);

  const passportExpiry = new Date(client.passportExpiry);
  const isPassportExpiringSoon =
    passportExpiry.getTime() - Date.now() < 180 * 24 * 60 * 60 * 1000;

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className="fixed inset-0 bg-black/30 z-30 lg:hidden"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <aside
        className="fixed lg:sticky top-0 right-0 h-screen lg:h-auto w-full max-w-sm lg:max-w-none
                   bg-white border-l border-gray-200 z-40 lg:z-auto
                   overflow-y-auto flex flex-col lg:rounded-lg lg:border lg:shadow-sm"
        aria-label="Client detail panel"
      >
        {/* Header */}
        <div className="flex items-start justify-between p-4 border-b border-gray-200 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
              {client.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-semibold text-gray-900 truncate">{client.name}</h2>
                <ClientStatusBadge status={client.status} />
              </div>
              <p className="text-xs text-gray-500">
                {client.clientCode} · {client.nationality}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
            aria-label="Close panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick actions */}
        <div className="flex gap-2 p-4 border-b border-gray-100">
          <Link
            href={`/not-implemented`}
            className="flex-1 flex items-center justify-center gap-2 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            New Visa App
          </Link>
          <button
            onClick={() =>
              toast.info("Upload Document — demo mode", {
                description: "Document upload requires backend integration",
              })
            }
            className="flex-1 flex items-center justify-center gap-2 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            Upload Doc
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 p-4 space-y-5">
          {/* Contact */}
          <Section title="Contact">
            <InfoRow icon={Mail} label={client.email} />
            <InfoRow icon={Phone} label="+1 555 000 0000 (demo)" />
          </Section>

          {/* Passport & Identity */}
          <Section title="Passport & Identity">
            <dl className="space-y-2">
              <Row label="Passport No." value={client.passportNumber} mono />
              <Row
                label="Expiry Date"
                value={formatDate(client.passportExpiry)}
                valueClassName={isPassportExpiringSoon ? "text-amber-600 font-medium" : ""}
              />
              <Row label="Nationality" value={client.nationality} />
              <Row label="Assigned Staff" value={client.assignedStaff} />
            </dl>
          </Section>

          {/* Visa Applications */}
          <Section
            title={`Visa Applications (${clientApps.length})`}
            action={
              <Link
                href={`/clients/${client.id}`}
                className="text-xs text-blue-600 hover:underline flex items-center gap-1"
              >
                View all <ExternalLink className="w-3 h-3" />
              </Link>
            }
          >
            {clientApps.length === 0 ? (
              <p className="text-xs text-gray-500">No applications yet.</p>
            ) : (
              <div className="space-y-2">
                {clientApps.map((app) => (
                  <div
                    key={app.id}
                    className="flex items-center justify-between gap-2 p-2 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-blue-600">{app.appCode}</p>
                      <p className="text-xs text-gray-600 truncate">{app.visaCategory}</p>
                    </div>
                    <StatusBadge status={app.status} size="sm" />
                  </div>
                ))}
              </div>
            )}
          </Section>

          {/* Summary stats */}
          <div className="grid grid-cols-2 gap-3">
            <StatBox
              label="Documents"
              value="6 / 8 Verified"
              sub="2 pending review"
              subColor="text-amber-600"
            />
            <StatBox label="Payments" value="$4,850.00" sub="Paid in full" subColor="text-green-600" />
          </div>

          {/* Timeline */}
          <Section title="Internal Notes & Timeline">
            <div className="space-y-3">
              <TimelineNote
                text="Client traveling to London on 22 Jan 2027; expedite UK CoS verification with Officer A. Sterling."
                isNote
              />
              <TimelineItem
                actor="Sarah J."
                action="uploaded Employment_Letter.pdf"
                when="2h ago"
                icon="doc"
              />
              <TimelineItem
                actor="System"
                action="sent biometric reminder email"
                when="Yesterday"
                icon="system"
              />
            </div>
          </Section>
        </div>

        {/* Footer — link to full profile */}
        <div className="p-4 border-t border-gray-200 sticky bottom-0 bg-white">
          <Link
            href={`/clients/${client.id}`}
            className="flex items-center justify-center gap-2 w-full py-2 text-sm font-medium text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
          >
            View full profile
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </aside>
    </>
  );
}

/* ── Helpers ── */

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}

function Row({
  label,
  value,
  mono,
  valueClassName,
}: {
  label: string;
  value: string;
  mono?: boolean;
  valueClassName?: string;
}) {
  return (
    <div className="flex justify-between gap-2 text-xs">
      <dt className="text-gray-500 flex-shrink-0">{label}</dt>
      <dd className={`text-gray-900 text-right ${mono ? "font-mono" : ""} ${valueClassName ?? ""}`}>
        {value}
      </dd>
    </div>
  );
}

function InfoRow({ icon: Icon, label }: { icon: typeof Mail; label: string }) {
  return (
    <div className="flex items-center gap-2 text-xs text-gray-700">
      <Icon className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
      <span className="truncate">{label}</span>
    </div>
  );
}

function StatBox({
  label,
  value,
  sub,
  subColor,
}: {
  label: string;
  value: string;
  sub: string;
  subColor: string;
}) {
  return (
    <div className="bg-gray-50 rounded-lg p-3">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className="text-sm font-semibold text-gray-900">{value}</p>
      <p className={`text-xs mt-0.5 ${subColor}`}>{sub}</p>
    </div>
  );
}

function TimelineNote({ text, isNote }: { text: string; isNote?: boolean }) {
  return (
    <div className={`p-2.5 rounded-lg text-xs ${isNote ? "bg-amber-50 text-amber-800" : "bg-gray-50 text-gray-700"}`}>
      {text}
    </div>
  );
}

function TimelineItem({
  actor,
  action,
  when,
  icon,
}: {
  actor: string;
  action: string;
  when: string;
  icon: "doc" | "system";
}) {
  return (
    <div className="flex items-start gap-2">
      <div
        className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
          icon === "doc" ? "bg-green-100" : "bg-gray-100"
        }`}
      >
        {icon === "doc" ? (
          <FileText className="w-3 h-3 text-green-600" />
        ) : (
          <Calendar className="w-3 h-3 text-gray-500" />
        )}
      </div>
      <div className="text-xs">
        <span className="font-medium text-gray-900">{actor}</span>
        <span className="text-gray-600"> {action}</span>
        <span className="text-gray-400"> · {when}</span>
      </div>
    </div>
  );
}

function formatDate(iso: string) {
  try {
    return format(new Date(iso), "d MMM yyyy");
  } catch {
    return iso;
  }
}
