"use client";

import { useState } from "react";
import { ChevronRight, ChevronDown, Building2, Globe, User, FileText } from "lucide-react";
import type { Client, Application } from "@/types";

interface TreeNode {
  id: string;
  label: string;
  type: "agency" | "country" | "client" | "application";
  icon: React.ComponentType<{ className?: string }>;
  children?: TreeNode[];
  clientId?: string;
  applicationId?: string;
}

interface FolderTreeProps {
  clients: Client[];
  applications: Application[];
  selectedPath: string | null;
  onSelect: (path: string, type: TreeNode["type"], id?: string) => void;
}

export function FolderTree({
  clients,
  applications,
  selectedPath,
  onSelect,
}: FolderTreeProps) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["agency-meridian-global"]));

  // Build tree structure: Agency > Countries > Clients > Applications
  const buildTree = (): TreeNode[] => {
    // Group by agency
    const agencyNodes: TreeNode[] = [];

    // For now, just show Meridian Global (the main agency)
    const meridianClients = clients.filter((c) => c.agencyId === "meridian-global");
    
    // Group clients by country
    const clientsByCountry: Record<string, Client[]> = {};
    meridianClients.forEach((client) => {
      if (!clientsByCountry[client.nationality]) {
        clientsByCountry[client.nationality] = [];
      }
      clientsByCountry[client.nationality].push(client);
    });

    // Build country nodes
    const countryNodes: TreeNode[] = Object.entries(clientsByCountry).map(
      ([country, countryClients]) => {
        // Build client nodes
        const clientNodes: TreeNode[] = countryClients.map((client) => {
          // Find applications for this client
          const clientApps = applications.filter(
            (app) => app.clientId === client.id
          );

          // Build application nodes
          const appNodes: TreeNode[] = clientApps.map((app) => ({
            id: `app-${app.id}`,
            label: app.appCode,
            type: "application",
            icon: FileText,
            applicationId: app.id,
          }));

          return {
            id: `client-${client.id}`,
            label: client.name,
            type: "client",
            icon: User,
            clientId: client.id,
            children: appNodes,
          };
        });

        return {
          id: `country-${country}`,
          label: country,
          type: "country",
          icon: Globe,
          children: clientNodes,
        };
      }
    );

    agencyNodes.push({
      id: "agency-meridian-global",
      label: "Meridian Global",
      type: "agency",
      icon: Building2,
      children: countryNodes,
    });

    return agencyNodes;
  };

  const tree = buildTree();

  const toggleExpanded = (nodeId: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  };

  const handleSelect = (node: TreeNode) => {
    const path = node.id;
    onSelect(path, node.type, node.applicationId || node.clientId);
    
    // Auto-expand when selecting
    if (node.children && node.children.length > 0) {
      setExpanded((prev) => new Set([...prev, node.id]));
    }
  };

  const renderNode = (node: TreeNode, depth: number = 0): React.ReactNode => {
    const isExpanded = expanded.has(node.id);
    const hasChildren = node.children && node.children.length > 0;
    const isSelected = selectedPath === node.id;
    const Icon = node.icon;

    return (
      <div key={node.id}>
        <button
          onClick={() => {
            if (hasChildren) {
              toggleExpanded(node.id);
            }
            handleSelect(node);
          }}
          className={`w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors ${
            isSelected
              ? "bg-blue-50 text-blue-700 font-medium"
              : "text-gray-700 hover:bg-gray-100"
          }`}
          style={{ paddingLeft: `${depth * 12 + 12}px` }}
        >
          {hasChildren && (
            <span className="flex-shrink-0">
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-gray-500" />
              ) : (
                <ChevronRight className="w-4 h-4 text-gray-500" />
              )}
            </span>
          )}
          {!hasChildren && <span className="w-4" />}
          <Icon className={`w-4 h-4 flex-shrink-0 ${
            isSelected ? "text-blue-600" : "text-gray-500"
          }`} />
          <span className="truncate flex-1 text-left">{node.label}</span>
          {hasChildren && (
            <span className="text-xs text-gray-500 flex-shrink-0">
              {node.children?.length}
            </span>
          )}
        </button>

        {hasChildren && isExpanded && (
          <div>
            {node.children?.map((child) => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white border-r border-gray-200 h-full overflow-y-auto">
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-sm font-semibold text-gray-900">Folder Vault</h2>
      </div>
      <div className="py-2">
        {tree.map((node) => renderNode(node))}
      </div>
    </div>
  );
}
