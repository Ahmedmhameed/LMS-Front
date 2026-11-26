import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";
import { safeStorage } from "../../src/lib/safeStorage";
import { certificate } from "../mocks/certificates";
import { API_BASE } from "../mocks/handlers";
import { renderCertificateApp } from "../mocks/renderCertificateApp";
import { server } from "../mocks/server";

const token = "student-session";
const navigationWait = { timeout: 8_000 };

function signInStudent(certificates: readonly unknown[]) {
  safeStorage.setItem("LMS_token", token);
  const listAuthorization = vi.fn();
  server.use(
    http.get(`${API_BASE}/auth/me`, () => HttpResponse.json({ data: { id: 1, roles: ["student"] } })),
    http.get(`${API_BASE}/notifications`, () => HttpResponse.json({ data: [] })),
    http.get(`${API_BASE}/student/certificates`, ({ request }) => {
      listAuthorization(request.headers.get("Authorization"));
      return HttpResponse.json({ data: certificates });
    }),
  );
  return listAuthorization;
}

describe("StudentCertificates", () => {
  afterEach(() => {
    safeStorage.removeItem("LMS_token");
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("does not show the certificate navigation to a guest", async () => {
    renderCertificateApp("/");

    expect(await screen.findByRole("heading", { name: /courses, assignments and grading/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "My Certificates" })).not.toBeInTheDocument();
  });

  it("shows the student navigation and an empty state with an authenticated request", { timeout: 12_000 }, async () => {
    const listAuthorization = signInStudent([]);
    renderCertificateApp("/certificates");

    expect(await screen.findByText("No certificates yet", {}, navigationWait)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "My Certificates" })).toHaveAttribute("href", "/certificates");
    expect(listAuthorization).toHaveBeenCalledWith(`Bearer ${token}`);
  });

  it("opens the certificate and uses a translated fallback for a missing issue date", { timeout: 12_000 }, async () => {
    signInStudent([{ ...certificate, issued_at: null }]);
    const user = userEvent.setup();
    renderCertificateApp("/certificates");

    expect(await screen.findByRole("heading", { name: certificate.course_name }, navigationWait)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Open certificate" }));
    const dialog = within(screen.getByRole("dialog"));
    expect(dialog.getByText(certificate.student_name)).toBeInTheDocument();
    expect(dialog.getByText("N/A")).toBeInTheDocument();
    expect(dialog.getByRole("link", { name: "Open public verification" })).toHaveAttribute("href", "/verify/CERT-2026%2BABC");
  });

  it.each([
    { status: "revoked", reason: "Private fixture reason", visible: true },
    { status: "active", reason: "Private fixture reason", visible: false },
    { status: "revoked", reason: "   ", visible: false },
    { status: "revoked", reason: null, visible: false },
  ] as const)("shows a reason only for revoked certificates with a non-blank reason ($status, $reason)", { timeout: 12_000 }, async ({ status, reason, visible }) => {
    signInStudent([{ ...certificate, status, revocation_reason: reason }]);
    const user = userEvent.setup();
    renderCertificateApp("/certificates");

    await user.click(await screen.findByRole("button", { name: "Open certificate" }, navigationWait));
    const dialog = within(screen.getByRole("dialog"));
    if (visible) {
      expect(dialog.getByText("Revocation reason")).toBeInTheDocument();
      expect(dialog.getByText(reason)).toBeInTheDocument();
    } else {
      expect(dialog.queryByText("Revocation reason")).not.toBeInTheDocument();
      expect(dialog.queryByText("Private fixture reason")).not.toBeInTheDocument();
    }
  });

  it("downloads the PDF with the current bearer token and does not navigate to the API URL", { timeout: 12_000 }, async () => {
    signInStudent([certificate]);
    const downloadRequest = vi.fn();
    server.use(http.get(`${API_BASE}/certificates/${certificate.id}/download`, ({ request }) => {
      downloadRequest(request.headers.get("Authorization"));
      return new HttpResponse("%PDF-1.4", { headers: { "Content-Type": "application/pdf" } });
    }));
    const createObjectURL = vi.fn(() => "blob:certificate");
    const revokeObjectURL = vi.fn();
    vi.stubGlobal("URL", class extends URL {
      static createObjectURL = createObjectURL;
      static revokeObjectURL = revokeObjectURL;
    });
    const downloaded = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      downloaded({ url: this.getAttribute("href"), filename: this.download });
    });
    const user = userEvent.setup();
    renderCertificateApp("/certificates");

    await user.click(await screen.findByRole("button", { name: "Open certificate" }, navigationWait));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Download PDF Certificate" }));

    await waitFor(() => expect(downloaded).toHaveBeenCalledWith({
      url: "blob:certificate",
      filename: `Certificate-${certificate.certificate_number}.pdf`,
    }));
    expect(downloadRequest).toHaveBeenCalledWith(`Bearer ${token}`);
    await waitFor(() => expect(revokeObjectURL).toHaveBeenCalledWith("blob:certificate"), { timeout: 2_500 });
  });
});
