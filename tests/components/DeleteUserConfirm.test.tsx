import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "../../src/context/AuthContext";
import { safeStorage } from "../../src/lib/safeStorage";
import { DeleteUserConfirm } from "../../src/pages/admin/DeleteUserConfirm";
import { API_BASE } from "../mocks/handlers";
import { server } from "../mocks/server";

const account = {
  id: 42,
  name: "Example Learner",
  email: "learner@example.com",
  roles: ["student"],
  status: "active",
  email_verified_at: null,
  created_at: "2026-01-01",
};

describe("ConfirmDialog in the admin user flow", () => {
  afterEach(() => safeStorage.removeItem("LMS_token"));

  function renderDeleteDialog() {
    const onClose = vi.fn();
    const onDeleted = vi.fn();
    const deleteRequest = vi.fn();
    safeStorage.setItem("LMS_token", "admin-test-token");

    server.use(
      http.get(`${API_BASE}/auth/me`, () => HttpResponse.json({ data: { id: 1, roles: ["admin"] } })),
      http.delete(`${API_BASE}/admin/users/${account.id}`, ({ request }) => {
        deleteRequest(request.headers.get("Authorization"));
        return new HttpResponse(null, { status: 204 });
      }),
    );

    function AuthenticatedDialog() {
      const { isAuthenticated } = useAuth();
      return isAuthenticated
        ? <DeleteUserConfirm user={account} currentPage={1} onClose={onClose} onDeleted={onDeleted} />
        : null;
    }

    render(
      <QueryClientProvider client={new QueryClient()}>
        <AuthProvider>
          <AuthenticatedDialog />
        </AuthProvider>
      </QueryClientProvider>,
    );
    return { onClose, onDeleted, deleteRequest };
  }

  it("sends the deletion request when the matching email is confirmed", async () => {
    const { deleteRequest, onDeleted, onClose } = renderDeleteDialog();
    const user = userEvent.setup();

    await user.type(await screen.findByPlaceholderText(account.email), account.email);
    await user.click(screen.getByRole("button", { name: "Delete User" }));

    await waitFor(() => expect(onDeleted).toHaveBeenCalledTimes(1));
    expect(deleteRequest).toHaveBeenCalledExactlyOnceWith("Bearer admin-test-token");
    expect(onClose).not.toHaveBeenCalled();
  });

  it("cancels without sending a deletion request, even with the matching email entered", async () => {
    const { deleteRequest, onDeleted, onClose } = renderDeleteDialog();
    const user = userEvent.setup();

    await user.type(await screen.findByPlaceholderText(account.email), account.email);
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(deleteRequest).not.toHaveBeenCalled();
    expect(onDeleted).not.toHaveBeenCalled();
  });
});
