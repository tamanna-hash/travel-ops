'use client';

import { useState, useMemo } from 'react';
import { FolderTree } from '@/components/documents/FolderTree';
import { DocumentList } from '@/components/documents/DocumentList';
import { DocumentDetailsPanel } from '@/components/documents/DocumentDetailsPanel';
import { ManagePermissionsModal } from '@/components/documents/ManagePermissionsModal';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { getAllApplications, getAllClients, getAllDocuments } from '@/data/seed';
import { Document } from '@/types';
import { useHydration, useDemoStore } from '@/store/demo';
import { toast } from 'sonner';

export default function DocumentsPage() {
  const hydrated = useHydration();
  const deleteDocument = useDemoStore(state => state.deleteDocument);
  const deletedDocuments = useDemoStore(state => state.deletedDocuments);

  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [selectedApplicationId, setSelectedApplicationId] = useState<string | null>(null);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [permissionsModalOpen, setPermissionsModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // Get all data
  const applications = useMemo(() => getAllApplications(), []);
  const clients = useMemo(() => getAllClients(), []);
  const allDocuments = useMemo(() => getAllDocuments(), []);

  // Filter documents based on selected application and exclude deleted
  const documents = useMemo(() => {
    if (!selectedApplicationId) return [];

    return allDocuments
      .filter(doc => doc.applicationId === selectedApplicationId)
      .filter(doc => !deletedDocuments.includes(doc.id));
  }, [allDocuments, selectedApplicationId, deletedDocuments]);

  const handleSelectPath = (path: string, type: 'agency' | 'country' | 'client' | 'application', id?: string) => {
    setSelectedPath(path);
    if (type === 'application' && id) {
      setSelectedApplicationId(id);
    } else {
      setSelectedApplicationId(null);
    }
    setSelectedDocument(null);
  };

  const handleManagePermissions = () => {
    if (selectedDocument) {
      setPermissionsModalOpen(true);
    }
  };

  const handleDeleteClick = () => {
    if (selectedDocument) {
      setDeleteDialogOpen(true);
    }
  };

  const handleDeleteConfirm = () => {
    if (selectedDocument) {
      deleteDocument(selectedDocument.id);
      toast.success('Document deleted', {
        description: `${selectedDocument.name} has been permanently deleted. This is a demo action with local state only.`
      });
      setSelectedDocument(null);
      setDeleteDialogOpen(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-sm text-[#6B7280]">Loading...</div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col lg:flex-row">
      {/* Folder Tree - Left Panel */}
      <div className="lg:w-64 lg:border-r border-[#E5E7EB] lg:overflow-y-auto">
        <FolderTree
          applications={applications}
          clients={clients}
          selectedPath={selectedPath}
          onSelect={handleSelectPath}
        />
      </div>

      {/* Document List - Center Panel */}
      <div className="flex-1 lg:min-w-0 overflow-y-auto border-b lg:border-b-0 lg:border-r border-[#E5E7EB]">
        <DocumentList
          documents={documents}
          selectedDocumentId={selectedDocument?.id || null}
          onSelectDocument={setSelectedDocument}
        />
      </div>

      {/* Details Panel - Right Panel */}
      <div className="lg:w-96 lg:overflow-y-auto">
        <DocumentDetailsPanel
          document={selectedDocument}
          onManagePermissions={handleManagePermissions}
          onDelete={handleDeleteClick}
        />
      </div>

      {/* Manage Permissions Modal */}
      {permissionsModalOpen && selectedDocument && (
        <ManagePermissionsModal
          document={selectedDocument}
          onClose={() => setPermissionsModalOpen(false)}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {deleteDialogOpen && selectedDocument && (
        <ConfirmDialog
          open={deleteDialogOpen}
          title="Delete Document"
          description={`Are you sure you want to delete "${selectedDocument.name}"? This action cannot be undone.`}
          confirmLabel="Delete"
          cancelLabel="Cancel"
          variant="danger"
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteDialogOpen(false)}
        />
      )}
    </div>
  );
}
