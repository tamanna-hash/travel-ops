"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Download, UserPlus } from "lucide-react";
import { toast } from "sonner";

import { ClientFiltersBar } from "@/components/clients/ClientFiltersBar";
import { ClientsTable } from "@/components/clients/ClientsTable";
import { Pagination } from "@/components/clients/Pagination";
import { BulkActionBar } from "@/components/clients/BulkActionBar";
import { AddClientModal } from "@/components/clients/AddClientModal";
import { ClientSidePanel } from "@/components/clients/ClientSidePanel";
import { TableSkeleton } from "@/components/shared/TableSkeleton";

import { useDemoStore } from "@/store/demo";
import {
  getMergedClients,
  filterClients,
  paginateClients,
  DEFAULT_FILTERS,
  type ClientFilters,
} from "@/lib/clients-data";
import type { Client } from "@/types";

export default function ClientsPage() {
  // Hydration guard — avoids SSR/client mismatch with persisted Zustand store
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Store
  const addedClients = useDemoStore((s) => s.addedClients);
  const statusOverrides = useDemoStore((s) => s.clientStatusOverrides);

  // Filters & pagination
  const [filters, setFilters] = useState<ClientFilters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);

  // Selection
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Modal / panel state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [panelClient, setPanelClient] = useState<Client | null>(null);

  // Reset page whenever filters change
  const handleFilterChange = useCallback((next: Partial<ClientFilters>) => {
    setFilters((prev) => ({ ...prev, ...next }));
    setPage(1);
    setSelectedIds(new Set());
  }, []);

  // Derived data — only recomputed when inputs change
  const allClients = useMemo(
    () => getMergedClients(addedClients, statusOverrides),
    [addedClients, statusOverrides]
  );

  const filtered = useMemo(() => filterClients(allClients, filters), [allClients, filters]);

  const { rows, totalPages, total } = useMemo(
    () => paginateClients(filtered, page),
    [filtered, page]
  );

  // ── Selection handlers ──────────────────────────────────
  const toggleRow = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const toggleAll = useCallback(() => {
    const pageIds = rows.map((r) => r.id);
    const allPageSelected = pageIds.every((id) => selectedIds.has(id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allPageSelected) {
        pageIds.forEach((id) => next.delete(id));
      } else {
        pageIds.forEach((id) => next.add(id));
      }
      return next;
    });
  }, [rows, selectedIds]);

  const clearSelection = useCallback(() => setSelectedIds(new Set()), []);

  // ── Row click → open side panel ──────────────────────────
  const handleRowClick = useCallback((client: Client) => {
    setPanelClient((prev) => (prev?.id === client.id ? null : client));
  }, []);

  // ── Bulk actions (demo) ──────────────────────────────────
  const handleReassign = () => {
    toast.info(`Reassign Staff — demo (${selectedIds.size} selected)`);
  };

  const handleCreateApplication = () => {
    toast.info(`Create Application — demo (${selectedIds.size} selected)`);
  };

  // ── Add client success ───────────────────────────────────
  const handleAddSuccess = (client: Client) => {
    setAddModalOpen(false);
    toast.success(`${client.name} (${client.clientCode}) added successfully`);
    // Open side panel for the newly added client
    setPanelClient(client);
    // Reset to show newest clients (sort by created desc is default)
    setFilters((f) => ({ ...f, status: "all" }));
    setPage(1);
  };

  // ── Export CSV (demo) ────────────────────────────────────
  const handleExport = () => {
    toast.info("Export CSV — this would download a sample file in a real deployment");
  };

  // Loading skeleton while Zustand hydrates
  if (!mounted) {
    return (
      <div className="p-4 md:p-6 max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="h-7 w-40 bg-gray-200 rounded animate-pulse mb-2" />
          <div className="h-4 w-72 bg-gray-100 rounded animate-pulse" />
        </div>
        <TableSkeleton rows={8} cols={7} />
      </div>
    );
  }

  return (
    <>
      {/* Page layout: table area + optional side panel */}
      <div className={`flex gap-6 ${panelClient ? "items-start" : ""}`}>
        {/* Main content */}
        <div className="flex-1 min-w-0 p-4 md:p-6 max-w-full">
          {/* Page header */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Client Directory</h1>
              <p className="text-sm text-gray-600 mt-1">
                Manage client profiles, passport records, assigned case specialists, and active visa files.
              </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={handleExport}
                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 border border-gray-300 bg-white rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Export CSV</span>
              </button>
              <button
                onClick={() => setAddModalOpen(true)}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                <span className="hidden sm:inline">Add New Client</span>
                <span className="sm:hidden">Add</span>
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="mb-4">
            <ClientFiltersBar
              filters={filters}
              onChange={handleFilterChange}
              totalFiltered={filtered.length}
              totalAll={allClients.length}
            />
          </div>

          {/* Bulk action bar */}
          {selectedIds.size > 0 && (
            <div className="mb-3">
              <BulkActionBar
                count={selectedIds.size}
                onReassign={handleReassign}
                onCreateApplication={handleCreateApplication}
                onClear={clearSelection}
              />
            </div>
          )}

          {/* Table */}
          <ClientsTable
            rows={rows}
            selectedIds={selectedIds}
            onToggleRow={toggleRow}
            onToggleAll={toggleAll}
            onRowClick={handleRowClick}
            hasSearch={filters.search !== "" || filters.country !== "all" || filters.staff !== "all"}
            search={filters.search}
          />

          {/* Pagination */}
          {total > 0 && (
            <div className="mt-4">
              <Pagination
                page={page}
                totalPages={totalPages}
                total={total}
                onChange={(p) => {
                  setPage(p);
                  setSelectedIds(new Set());
                }}
              />
            </div>
          )}
        </div>

        {/* Side panel — rendered inline on desktop, full-screen overlay on mobile */}
        {panelClient && (
          <div className="hidden lg:block w-96 flex-shrink-0 sticky top-16 max-h-[calc(100vh-4rem)] overflow-y-auto border-l border-gray-200">
            <ClientSidePanel
              client={panelClient}
              onClose={() => setPanelClient(null)}
            />
          </div>
        )}
      </div>

      {/* Mobile side panel (full-screen overlay, rendered outside layout flow) */}
      {panelClient && (
        <div className="lg:hidden">
          <ClientSidePanel
            client={panelClient}
            onClose={() => setPanelClient(null)}
          />
        </div>
      )}

      {/* Add Client Modal */}
      <AddClientModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSuccess={handleAddSuccess}
      />
    </>
  );
}
