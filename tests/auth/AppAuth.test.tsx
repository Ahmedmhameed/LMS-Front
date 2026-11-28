import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, useLocation } from "react-router-dom";
import { http, HttpResponse } from "msw";
import App from "../../src/App";
import { AuthProvider } from "../../src/context/AuthContext";
import { ThemeContext } from "../../src/context/ThemeContextCore";
import { safeStorage } from "../../src/lib/safeStorage";
import { API_BASE } from "../mocks/handlers";
import { server } from "../mocks/server";

const email = "learner@example.com";
const token = "test-session";
const credentials = { email, password: "correct-password" };
const userProfile = { id: 1, name: "Test Learner", email, roles: ["student"] };
const navigationWait = { timeout: 8_000 };

function CurrentPath() {
  return <output aria-label="Current path">{useLocation().pathname}</output>;
}

function renderApp(path: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeContext.Provider value={{ theme: "light", resolvedTheme: "light", setTheme: vi.fn() }}>
        <AuthProvider>
          <MemoryRouter initialEntries={[path]}>
            <App />
            <CurrentPath />
          </MemoryRouter>
        </AuthProvider>
      </ThemeContext.Provider>
    </QueryClientProvider>,
  );
}

function signIn(password: string) {
  const dialog = within(screen.getByRole("dialog", { name: "Welcome back" }));
  fireEvent.change(dialog.getByLabelText("Email address"), { target: { value: email } });
  fireEvent.change(dialog.getByLabelText("Password", { exact: true }), { target: { value: password } });
  fireEvent.click(dialog.getByRole("button", { name: "Sign in" }));
}

describe("App authentication and route access", () => {
  const hasNativeShowModal = typeof HTMLDialogElement.prototype.showModal === "function";

  beforeAll(() => {
    if (!hasNativeShowModal) {
      Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
        configurable: true,
        value(this: HTMLDialogElement) {
          this.open = true;
        },
      });
    }
  });

  afterAll(() => {
    if (!hasNativeShowModal) Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal");
  });

  beforeEach(() => {
    safeStorage.removeItem("LMS_token");
    server.use(http.get(`${API_BASE}/notifications`, () => HttpResponse.json({ data: [] })));
  });
  afterEach(() => safeStorage.removeItem("LMS_token"));

  it("requests a reset link from the login screen without sending a bearer token", { timeout: 12_000 }, async () => {
    const received = vi.fn();
    server.use(http.post(`${API_BASE}/auth/forgot-password`, async ({ request }) => {
      received(await request.json(), request.headers.get("Authorization"));
      return HttpResponse.json({ message: "Accepted" });
    }));

    renderApp("/login");
    fireEvent.click(screen.getByRole("link", { name: "Forgot your password?" }));
    fireEvent.change(await screen.findByLabelText("Email address", undefined, navigationWait), { target: { value: email } });
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));

    expect(await screen.findByText("If an account exists for that email address, a password reset link will be sent.")).toBeInTheDocument();
    expect(received).toHaveBeenCalledWith({ email }, null);
  });

  it.each([200, 422])("handles password reset response %s without sending a bearer token", async (status) => {
    const received = vi.fn();
    const resetEmail = "learner+reset@example.com";
    const password = "new-passphrase";
    server.use(http.post(`${API_BASE}/auth/reset-password`, async ({ request }) => {
      received(await request.json(), request.headers.get("Authorization"));
      return HttpResponse.json({ message: "Server detail" }, { status });
    }));

    renderApp(`/reset-password?token=reset-ticket&email=${encodeURIComponent(resetEmail)}`);
    fireEvent.change(await screen.findByLabelText("New password"), { target: { value: password } });
    fireEvent.change(screen.getByLabelText("Confirm password"), { target: { value: password } });
    fireEvent.click(screen.getByRole("button", { name: "Reset password" }));

    if (status === 200) {
      expect(await screen.findByText("Your password has been reset. Sign in with your new password.")).toBeInTheDocument();
      expect(screen.getByLabelText("Current path")).toHaveTextContent("/login");
    } else {
      expect(await screen.findByRole("alert")).toHaveTextContent("This password reset link is invalid or has expired.");
      expect(screen.getByLabelText("Current path")).toHaveTextContent("/reset-password");
      expect(screen.queryByText("Server detail")).not.toBeInTheDocument();
    }
    expect(received).toHaveBeenCalledWith({
      token: "reset-ticket", email: resetEmail, password, password_confirmation: password,
    }, null);
  });

  it("signs in with valid credentials and opens the student dashboard", { timeout: 12_000 }, async () => {
    const receivedCredentials = vi.fn();
    const receivedAuthorization = vi.fn();
    server.use(
      http.post(`${API_BASE}/auth/login`, async ({ request }) => {
        receivedCredentials(await request.json());
        return HttpResponse.json({ data: userProfile, token });
      }),
      http.get(`${API_BASE}/auth/me`, ({ request }) => {
        receivedAuthorization(request.headers.get("Authorization"));
        return HttpResponse.json({ data: userProfile });
      }),
      ...["/student/courses", "/student/assignments", "/student/submissions", "/calendar"].map(
        (path) => http.get(`${API_BASE}${path}`, () => HttpResponse.json({ data: [] })),
      ),
    );

    renderApp("/login");
    signIn(credentials.password);

    expect(await screen.findByRole("heading", { name: "Student Dashboard" }, navigationWait)).toBeInTheDocument();
    expect(screen.getByLabelText("Current path")).toHaveTextContent("/dashboard");
    expect(receivedCredentials).toHaveBeenCalledWith(credentials);
    expect(receivedAuthorization).toHaveBeenCalledWith(`Bearer ${token}`);
    expect(safeStorage.getItem("LMS_token")).toBe(token);
  });

  it("shows the server error and stays on login after a wrong password", async () => {
    const receivedCredentials = vi.fn();
    const message = "These credentials do not match our records.";
    server.use(http.post(`${API_BASE}/auth/login`, async ({ request }) => {
      receivedCredentials(await request.json());
      return HttpResponse.json({ message }, { status: 401 });
    }));

    renderApp("/login");
    signIn("wrong-password");

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.getByLabelText("Current path")).toHaveTextContent("/login");
    expect(receivedCredentials).toHaveBeenCalledWith({ email, password: "wrong-password" });
    expect(safeStorage.getItem("LMS_token")).toBeNull();
  });

  it("clears the session and redirects to login when a protected request returns 401", { timeout: 12_000 }, async () => {
    const expiredRequest = vi.fn();
    safeStorage.setItem("LMS_token", token);
    server.use(
      http.get(`${API_BASE}/auth/me`, () => HttpResponse.json({ data: userProfile })),
      http.get(`${API_BASE}/calendar`, ({ request }) => {
        expiredRequest(request.headers.get("Authorization"));
        return HttpResponse.json({ message: "Unauthenticated." }, { status: 401 });
      }),
    );

    renderApp("/calendar");

    expect(await screen.findByRole("dialog", { name: "Welcome back" }, navigationWait)).toBeInTheDocument();
    expect(screen.getByLabelText("Current path")).toHaveTextContent("/login");
    expect(expiredRequest).toHaveBeenCalledWith(`Bearer ${token}`);
    expect(safeStorage.getItem("LMS_token")).toBeNull();
  });

  it.each(["student", "teacher"])("redirects a %s away from the admin users route", async (role) => {
    const requestedAdminUsers = vi.fn();
    safeStorage.setItem("LMS_token", token);
    server.use(
      http.get(`${API_BASE}/auth/me`, () => HttpResponse.json({ data: { ...userProfile, roles: [role] } })),
      http.get(`${API_BASE}/admin/users`, () => {
        requestedAdminUsers();
        return HttpResponse.json({ data: [] });
      }),
    );

    renderApp("/admin/users");

    await waitFor(() => expect(screen.getByLabelText("Current path").textContent).toBe("/"));
    expect(screen.getByRole("heading", { name: /courses, assignments and grading/i })).toBeInTheDocument();
    expect(requestedAdminUsers).not.toHaveBeenCalled();
    expect(safeStorage.getItem("LMS_token")).toBe(token);
  });
});
