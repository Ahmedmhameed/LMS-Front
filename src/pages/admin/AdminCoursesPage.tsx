
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { callApi } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { useUrlState } from "../../hooks/useUrlState";
import { AdminPageHeader } from "../../components/admin/AdminPageHeader";
import { DataTable, type ColumnDef } from "../../components/admin/DataTable";
import { FilterBar } from "../../components/admin/FilterBar";
import { StatusBadge } from "../../components/admin/StatusBadge";
import { DetailDrawer } from "../../components/admin/DetailDrawer";
import type { Course } from "../../types";

export function AdminCoursesPage() {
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
      header: "Course Name",
      sortable: true,
      render: (c) => (
        <div className="font-medium text-text">{c.name}</div>
      ),
    },
    {
      key: "teacher",
      header: "Teacher",
      render: (c) => (
        <div className="text-muted">
          {c.teacher?.name || <span className="text-danger italic">No teacher assigned</span>}
        </div>
      ),
    },
    {
      key: "students_count",
      header: "Students",
      sortable: true,
      render: (c) => c.students_count || 0,
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (c) => <StatusBadge status={c.status} type="course" />,
    },
    {
      key: "created_at",
      header: "Created",
      sortable: true,
      render: (c: Course) => <span className="text-muted" title={c.created_at || undefined}>{c.created_at ? new Date(c.created_at).toLocaleDateString() : ""}</span>,
    },
  ];

  const filters = [
    {
      key: "status",
      label: "All Statuses",
      options: [
        { label: "Draft", value: "draft" },
        { label: "Published", value: "published" },
        { label: "Archived", value: "archived" },
      ],
    },
    {
      key: "release_mode",
      label: "All Modes",
      options: [
        { label: "Auto Release", value: "auto_release" },
        { label: "Review Required", value: "review_required" },
      ],
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4">
      <AdminPageHeader
        title="Courses Management"
        description="Monitor and manage all courses across the platform."
      />
      
      <FilterBar filters={filters} searchPlaceholder="Search courses..." />
      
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
        title={selectedCourse?.name || "Course Details"}
      >
        {selectedCourse && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium text-muted uppercase tracking-wider mb-2">General Information</h3>
              <div className="bg-surface border border-border rounded-lg p-4 space-y-4">
                <div>
                  <span className="block text-xs text-muted mb-1">Status</span>
                  <StatusBadge status={selectedCourse.status} />
                </div>
                <div>
                  <span className="block text-xs text-muted mb-1">Description</span>
                  <p className="text-sm text-text">{selectedCourse.description || <span className="italic text-muted">No description provided</span>}</p>
                </div>
                <div>
                  <span className="block text-xs text-muted mb-1">Teacher</span>
                  <p className="text-sm font-medium text-text">{selectedCourse.teacher?.name || "Unassigned"}</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-muted uppercase tracking-wider mb-2">Metrics</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-surface border border-border rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-text mb-1">{selectedCourse.students_count || 0}</div>
                  <div className="text-xs text-muted">Enrolled Students</div>
                </div>
                <div className="bg-surface border border-border rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-text mb-1">{selectedCourse.assignments_count || 0}</div>
                  <div className="text-xs text-muted">Assignments</div>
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
