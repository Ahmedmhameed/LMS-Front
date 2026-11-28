import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { http, HttpResponse } from "msw";
import { expect, it, vi } from "vitest";
import { StudentSubmissions } from "../../src/pages/student/StudentSubmissions";
import { API_BASE } from "../mocks/handlers";
import { server } from "../mocks/server";

vi.mock("../../src/context/AuthContext", () => ({
  useAuth: () => ({ token: "student-token" }),
}));

function renderSubmissions() {
  server.use(http.get(`${API_BASE}/student/submissions`, () => HttpResponse.json({
    data: [
      { id: 12, assignment_id: 3, assignment_title: "Database design", status: "released", total_score: 91 },
      { id: 13, assignment_id: 4, assignment_title: "  ", status: "submitted", total_score: null },
    ],
  })));
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter><StudentSubmissions /></MemoryRouter>
    </QueryClientProvider>,
  );
}

it("displays the API assignment title and a fallback for a blank title", async () => {
  renderSubmissions();
  expect(await screen.findByText("Database design")).toBeInTheDocument();
  expect(screen.getByText("Assignment #4")).toBeInTheDocument();
});
