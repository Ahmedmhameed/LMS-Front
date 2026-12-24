import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "../../src/context/AuthContext";
import { ProtectedRoute } from "../../src/routes/ProtectedRoute";
import { safeStorage } from "../../src/lib/safeStorage";
import { server } from "../mocks/server";
import { http, HttpResponse } from "msw";

const API_BASE = "http://127.0.0.1:8000/api/v1";

const TestComponent = () => <div>Protected Content</div>;
const LoginComponent = () => <div>Login Page</div>;
const Home = () => <div>Home Page</div>;

const renderWithAuth = (initialRoute = "/protected") => {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route
            path="/login"
            element={<LoginComponent />}
          />
          <Route
            path="/"
            element={<Home />}
          />
          <Route
            path="/protected"
            element={
              <ProtectedRoute>
                <TestComponent />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin-only"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <TestComponent />
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
};

describe("Auth & ProtectedRoute", () => {
  beforeEach(() => {
    safeStorage.removeItem("LMS_token");
    vi.clearAllMocks();
  });

  afterEach(() => {
    safeStorage.removeItem("LMS_token");
    vi.restoreAllMocks();
  });

  it("redirects unauthenticated users to /login", async () => {
    renderWithAuth("/protected");

    await waitFor(() => {
      expect(screen.getByText("Login Page")).toBeInTheDocument();
    });
    expect(screen.queryByText("Protected Content")).not.toBeInTheDocument();
  });

  it("renders protected content for authenticated users", async () => {
    const consoleLog = vi.spyOn(console, "log").mockImplementation(() => {});
    safeStorage.setItem("LMS_token", "valid-token");

    server.use(
      http.get(`${API_BASE}/auth/me`, () => {
        return HttpResponse.json({
          data: {
            id: 1,
            roles: ["student"],
          },
        });
      }),
    );

    renderWithAuth("/protected");

    await waitFor(() => {
      expect(screen.getByText("Protected Content")).toBeInTheDocument();
    });
    expect(screen.queryByText("Login Page")).not.toBeInTheDocument();
    expect(consoleLog).not.toHaveBeenCalled();
  });

  it("redirects to / when user lacks required role", async () => {
    safeStorage.setItem("LMS_token", "valid-token");

    server.use(
      http.get(`${API_BASE}/auth/me`, () => {
        return HttpResponse.json({
          data: {
            id: 1,
            roles: ["student"], // requires 'admin'
          },
        });
      }),
    );

    renderWithAuth("/admin-only");

    await waitFor(() => {
      expect(screen.getByText("Home Page")).toBeInTheDocument();
    });
    expect(screen.queryByText("Protected Content")).not.toBeInTheDocument();
  });

  it("shows UnauthorizedAccount when user has no roles", async () => {
    safeStorage.setItem("LMS_token", "valid-token");

    server.use(
      http.get(`${API_BASE}/auth/me`, () => {
        return HttpResponse.json({
          data: {
            id: 1,
            roles: [], // No roles assigned
          },
        });
      }),
    );

    renderWithAuth("/protected");

    await waitFor(() => {
      expect(screen.getByText(/Unauthorized Account/i)).toBeInTheDocument();
    });
    expect(screen.queryByText("Protected Content")).not.toBeInTheDocument();
  });
});
