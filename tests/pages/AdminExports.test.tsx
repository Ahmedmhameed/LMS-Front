import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { AuthProvider } from "../../src/context/AuthContext";
import { safeStorage } from "../../src/lib/safeStorage";
import { AdminActivityLog } from "../../src/pages/admin/AdminActivityLog";
import { AdminAnalytics } from "../../src/pages/admin/AdminAnalytics";
import { AdminUsers } from "../../src/pages/admin/AdminUsers";
import { API_BASE } from "../mocks/handlers";
import { server } from "../mocks/server";

const analytics = {
  range: { from: "2026-11-18", to: "2026-11-25", course_id: 12 },
  stats: null,
  ai_metrics: null,
  course_override_rates: [],
  time_series: [],
};

afterEach(() => {
  safeStorage.removeItem("LMS_token");
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it.each([
  {
    resource: "users", Page: AdminUsers, query: "?role=teacher&status=verified&page=2",
    filters: { role: "teacher", status: "verified" },
  },
  {
    resource: "activity-log", Page: AdminActivityLog, query: "",
    filters: { category: "AI" },
  },
  {
    resource: "analytics", Page: AdminAnalytics, query: "",
    filters: { range: "custom", from: "2026-11-18", to: "2026-11-25", course: "12" },
  },
])("downloads the $resource export with the current filters and bearer token", async ({ resource, Page, query, filters }) => {
  const receive = vi.fn();
  const download = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  vi.stubGlobal("URL", class extends URL {
    static createObjectURL = vi.fn(() => "blob:test-csv");
    static revokeObjectURL = vi.fn();
  });
  safeStorage.setItem("LMS_token", "admin-token");

  server.use(
    http.get(`${API_BASE}/auth/me`, () => HttpResponse.json({ data: { id: 1, name: "Admin", roles: ["admin"] } })),
    http.get(`${API_BASE}/admin/${resource}`, () => HttpResponse.json({ data: resource === "analytics" ? analytics : [] })),
    http.get(`${API_BASE}/admin/${resource}/export`, ({ request }) => {
      receive(Object.fromEntries(new URL(request.url).searchParams), request.headers.get("Authorization"));
      return new HttpResponse("Column\nValue\n", {
        headers: { "Content-Type": "text/csv", "Content-Disposition": 'attachment; filename="export.csv"' },
      });
    }),
  );

  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter initialEntries={[`/admin/${resource}${query}`]}>
          <Page />
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  );

  if (resource === "activity-log") {
    fireEvent.change(await screen.findByRole("combobox", { name: "Category" }), { target: { value: "AI" } });
  }

  const button = await screen.findByRole("button", { name: "Export CSV" });
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(button);
  await waitFor(() => expect(download).toHaveBeenCalledOnce());

  expect(receive).toHaveBeenCalledExactlyOnceWith(filters, "Bearer admin-token");
  expect(download.mock.contexts[0]).toHaveProperty("download", "export.csv");
});
