import { formatDate, formatDateTime } from "../../i18n/format";
import { useTranslation } from "react-i18next";


/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { callApi } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { useUrlState } from "../../hooks/useUrlState";
import { AdminPageHeader } from "../../components/admin/AdminPageHeader";
import { DataTable, type ColumnDef } from "../../components/ui/DataTable";
import { FilterBar } from "../../components/ui/FilterBar";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { DetailDrawer } from "../../components/admin/DetailDrawer";
interface Assignment {
  id: number;
  title: string;
  course?: { name: string } | null;
  status: string;
  submissions_count?: number;
  questions_count?: number;
  due_at?: string | null;
  created_at?: string | null;
}

export function AdminAssignmentsPage() {
  const { t } = useTranslation();
  const { token } = useAuth();
  const { searchParams } = useUrlState();
  const [selectedItem, setSelectedItem] = useState<Assignment | null>(null);

  const queryParams = new URLSearchParams(searchParams);
  if (!queryParams.has("page")) queryParams.set("page", "1");

  const { data: res, isLoading } = useQuery({
    queryKey: ["admin", "assignments", queryParams.toString()],
    queryFn: () => callApi("GET", `/teacher/assignments?${queryParams.toString()}`, { token }),
    placeholderData: (prev) => prev,
  });

  const columns: ColumnDef<Assignment>[] = [
    {
      key: "title",
      header: t("ui.title"),
      sortable: true,
      render: (a) => (
        <div>
          <div className="font-medium text-text">{a.title}</div>
          <div className="text-xs text-muted">{a.course?.name}</div>
        </div>
      ),
    },
    {
      key: "status",
      header: t("ui.status"),
      sortable: true,
      render: (a) => <StatusBadge status={a.status} type="assignment" />,
    },
    {
      key: "submissions_count",
      header: t("ui.submissions"),
      sortable: true,
      render: (a) => a.submissions_count || 0,
    },
    {
      key: "due_at",
      header: t("ui.dueDate"),
      sortable: true,
      render: (a: Assignment) => (
        <span className={a.due_at && new Date(a.due_at) < new Date() ? "text-danger" : "text-muted"}>
          {a.due_at ? formatDate(new Date(a.due_at)) : t("ui.noDueDate")}
        </span>
      ),
    },
    {
      key: "created_at",
      header: t("ui.created"),
      sortable: true,
      render: (a: Assignment) => <span className="text-muted" title={a.created_at || undefined}>{a.created_at ? formatDate(new Date(a.created_at)) : ""}</span>,
    },
  ];

  const filters = [
    {
      key: "status",
      label: t("ui.allStatuses"),
      options: [
        { label: t("ui.draft"), value: "draft" },
        { label: t("ui.published"), value: "published" },
        { label: t("ui.closed"), value: "closed" },
      ],
    },
    {
      key: "due_window",
      label: t("ui.allTimelines"),
      options: [
        { label: t("ui.pastDue"), value: "past" },
        { label: t("ui.upcoming"), value: "upcoming" },
        { label: t("ui.noDueDate2"), value: "none" },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={t("ui.assignmentsManagement")}
        description={t("ui.monitorAssignmentsAcrossAllCoursesAndTeachers")}
      />
      
      <FilterBar filters={filters} searchPlaceholder={t("ui.searchAssignments")} />
      
      <DataTable<any>
        data={(res?.data as any[]) || []}
        meta={res?.meta as { current_page: number; last_page: number; total: number; per_page: number }}
        columns={columns}
        keyField="id"
        isLoading={isLoading}
        onRowClick={setSelectedItem}
      />

      <DetailDrawer
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        title={selectedItem?.title || t("ui.assignmentDetails")}
      >
        {selectedItem && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium text-muted uppercase tracking-wider mb-2">{t("ui.generalInformation")}</h3>
              <div className="bg-surface border border-border rounded-lg p-4 space-y-4">
                <div>
                  <span className="block text-xs text-muted mb-1">{t("ui.status")}</span>
                  <StatusBadge status={selectedItem.status} />
                </div>
                <div>
                  <span className="block text-xs text-muted mb-1">{t("ui.course2")}</span>
                  <p className="text-sm font-medium text-text">{selectedItem.course?.name}</p>
                </div>
                <div>
                  <span className="block text-xs text-muted mb-1">{t("ui.dueDate")}</span>
                  <p className="text-sm text-text">{selectedItem.due_at ? formatDateTime(new Date(selectedItem.due_at)) : t("ui.none")}</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-muted uppercase tracking-wider mb-2">{t("ui.metrics")}</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-surface border border-border rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-text mb-1">{selectedItem.submissions_count || 0}</div>
                  <div className="text-xs text-muted">{t("ui.totalSubmissions")}</div>
                </div>
                <div className="bg-surface border border-border rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-text mb-1">{selectedItem.questions_count || 0}</div>
                  <div className="text-xs text-muted">{t("ui.questions2")}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
}
