
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { callApi } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { useUrlState } from "../../hooks/useUrlState";
import { AdminPageHeader } from "../../components/admin/AdminPageHeader";
import { DataTable, type ColumnDef } from "../../components/admin/DataTable";
import { FilterBar } from "../../components/admin/FilterBar";
import { StatusBadge } from "../../components/admin/StatusBadge";
import { DetailDrawer } from "../../components/admin/DetailDrawer";
import { BulkActionBar } from "../../components/admin/BulkActionBar";

export function AdminSubmissionsPage() {
  const { token } = useAuth();
  const { searchParams } = useUrlState();
  const queryClient = useQueryClient();
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string | number>>(new Set());

  const queryParams = new URLSearchParams(searchParams);
  if (!queryParams.has("page")) queryParams.set("page", "1");

  const { data: res, isLoading } = useQuery({
    queryKey: ["admin", "submissions", queryParams.toString()],
    queryFn: () => callApi("GET", `/admin/submissions?${queryParams.toString()}`, { token }),
    placeholderData: (prev) => prev,
  });

  const bulkReleaseMutation = useMutation({
    mutationFn: (ids: number[]) => callApi("POST", "/admin/submissions/bulk-release", { token, body: { submission_ids: ids } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "submissions"] });
      setSelectedIds(new Set());
    },
  });

  const handleBulkRelease = () => {
    if (selectedIds.size === 0) return;
    bulkReleaseMutation.mutate(Array.from(selectedIds) as number[]);
  };

  const columns: ColumnDef<any>[] = [
    {
      key: "student_name",
      header: "Student",
      sortable: true,
      render: (s) => (
        <div className="font-medium text-text">{s.student?.name}</div>
      ),
    },
    {
      key: "assignment",
      header: "Assignment & Course",
      render: (s) => (
        <div>
          <div className="font-medium text-text">{s.assignment?.title}</div>
          <div className="text-xs text-muted">{s.assignment?.course?.name}</div>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (s) => <StatusBadge status={s.status} type="submission" />,
    },
    {
      key: "total_score",
      header: "Score",
      sortable: true,
      render: (s) => s.total_score !== null ? `${s.total_score}` : "-",
    },
    {
      key: "submitted_at",
      header: "Submitted",
      sortable: true,
      render: (s: unknown) => (<span className="text-muted" title={(s as any).submitted_at}>{(s as any).submitted_at ? new Date((s as any).submitted_at).toLocaleDateString() : ""}</span>),
    },
  ];

  const filters = [
    {
      key: "status",
      label: "All Statuses",
      options: [
        { label: "Submitted", value: "submitted" },
        { label: "Processing (AI)", value: "processing" },
        { label: "Graded", value: "graded" },
        { label: "Released", value: "released" },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Submissions Management"
        description="Monitor and manage student submissions across all courses."
      />
      
      <FilterBar filters={filters} searchPlaceholder="Search students..." />
      
      <DataTable<any>
        data={(res?.data as any[]) || []}
        meta={res?.meta as { current_page: number; last_page: number; total: number; per_page: number }}
        columns={columns}
        keyField="id"
        isLoading={isLoading}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        onRowClick={setSelectedItem}
      />

      <BulkActionBar 
        selectedCount={selectedIds.size} 
        onClear={() => setSelectedIds(new Set())}
        actions={
          <button
            onClick={handleBulkRelease}
            disabled={bulkReleaseMutation.isPending}
            className="px-4 py-2 bg-primary text-on-primary text-sm font-semibold rounded-lg hover:bg-primary-hover disabled:opacity-50 transition-colors"
          >
            {bulkReleaseMutation.isPending ? "Releasing..." : "Release Selected"}
          </button>
        }
      />

      <DetailDrawer
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        title="Submission Details"
      >
        {selectedItem && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium text-muted uppercase tracking-wider mb-2">General Information</h3>
              <div className="bg-surface border border-border rounded-lg p-4 space-y-4">
                <div>
                  <span className="block text-xs text-muted mb-1">Status</span>
                  <StatusBadge status={selectedItem.status} />
                </div>
                <div>
                  <span className="block text-xs text-muted mb-1">Student</span>
                  <p className="text-sm font-medium text-text">{selectedItem.student?.name}</p>
                </div>
                <div>
                  <span className="block text-xs text-muted mb-1">Assignment</span>
                  <p className="text-sm font-medium text-text">{selectedItem.assignment?.title}</p>
                </div>
                <div>
                  <span className="block text-xs text-muted mb-1">Submitted At</span>
                  <p className="text-sm text-text">{selectedItem.submitted_at ? new Date(selectedItem.submitted_at).toLocaleString() : "N/A"}</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-muted uppercase tracking-wider mb-2">Metrics</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-surface border border-border rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-text mb-1">{selectedItem.total_score !== null ? selectedItem.total_score : "-"}</div>
                  <div className="text-xs text-muted">Total Score</div>
                </div>
                <div className="bg-surface border border-border rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-text mb-1">{selectedItem.answers_count || 0}</div>
                  <div className="text-xs text-muted">Answers</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
}
