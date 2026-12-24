import { formatDate } from "../../i18n/format";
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
import type { Course } from "../../types";

export function AdminCoursesPage() {
  const { t } = useTranslation();
  const { token } = useAuth();
  const { searchParams } = useUrlState();
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  const queryParams = new URLSearchParams(searchParams);
  if (!queryParams.has("page")) queryParams.set("page", "1");

  const { data: res, isLoading } = useQuery({
    queryKey: ["admin", "courses", queryParams.toString()],
    queryFn: () => callApi("GET", `/courses?${queryParams.toString()}`, { token }),
    placeholderData: (prev) => prev,
  });

  const columns: ColumnDef<Course>[] = [
    {
      key: "name",
      header: t("ui.courseName"),
      sortable: true,
      render: (c) => (
        <div className="font-medium text-text">{c.name}</div>
      ),
    },
    {
      key: "teacher",
      header: t("ui.teacher"),
      render: (c) => (
        <div className="text-muted">
          {c.teacher?.name || <span className="text-danger italic">{t("ui.noTeacherAssigned")}</span>}
        </div>
      ),
    },
    {
      key: "students_count",
      header: t("ui.students"),
      sortable: true,
      render: (c) => c.students_count || 0,
    },
    {
      key: "status",
      header: t("ui.status"),
      sortable: true,
      render: (c) => <StatusBadge status={c.status} type="course" />,
    },
    {
      key: "created_at",
      header: t("ui.created"),
      sortable: true,
      render: (c: Course) => <span className="text-muted" title={c.created_at || undefined}>{c.created_at ? formatDate(new Date(c.created_at)) : ""}</span>,
    },
  ];

  const filters = [
    {
      key: "status",
      label: t("ui.allStatuses"),
      options: [
        { label: t("ui.draft"), value: "draft" },
        { label: t("ui.published"), value: "published" },
        { label: t("ui.archived"), value: "archived" },
      ],
    },
    {
      key: "release_mode",
      label: t("ui.allModes"),
      options: [
        { label: t("ui.autoRelease"), value: "auto_release" },
        { label: t("ui.reviewRequired"), value: "review_required" },
      ],
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4">
      <AdminPageHeader
        title={t("ui.coursesManagement")}
        description={t("ui.monitorAndManageAllCoursesAcrossThe")}
      />
      
      <FilterBar filters={filters} searchPlaceholder={t("ui.searchCourses")} />
      
      <DataTable
        data={(res?.data as Course[]) || []}
        meta={res?.meta as any}
        columns={columns}
        keyField="id"
        isLoading={isLoading}
        onRowClick={setSelectedCourse}
      />

      <DetailDrawer
        isOpen={!!selectedCourse}
        onClose={() => setSelectedCourse(null)}
        title={selectedCourse?.name || t("ui.courseDetails")}
      >
        {selectedCourse && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium text-muted uppercase tracking-wider mb-2">{t("ui.generalInformation")}</h3>
              <div className="bg-surface border border-border rounded-lg p-4 space-y-4">
                <div>
                  <span className="block text-xs text-muted mb-1">{t("ui.status")}</span>
                  <StatusBadge status={selectedCourse.status} />
                </div>
                <div>
                  <span className="block text-xs text-muted mb-1">{t("ui.description")}</span>
                  <p className="text-sm text-text">{selectedCourse.description || <span className="italic text-muted">{t("ui.noDescriptionProvided2")}</span>}</p>
                </div>
                <div>
                  <span className="block text-xs text-muted mb-1">{t("ui.teacher")}</span>
                  <p className="text-sm font-medium text-text">{selectedCourse.teacher?.name || t("ui.unassigned")}</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-muted uppercase tracking-wider mb-2">{t("ui.metrics")}</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-surface border border-border rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-text mb-1">{selectedCourse.students_count || 0}</div>
                  <div className="text-xs text-muted">{t("ui.enrolledStudents")}</div>
                </div>
                <div className="bg-surface border border-border rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-text mb-1">{selectedCourse.assignments_count || 0}</div>
                  <div className="text-xs text-muted">{t("ui.assignments")}</div>
                </div>
              </div>
            </div>
            
            {/* Future Actions could go here */}
          </div>
        )}
      </DetailDrawer>
    </div>
  );
}
