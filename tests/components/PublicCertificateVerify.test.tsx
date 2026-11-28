import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";
import { formatDate } from "../../src/i18n/format";
import { safeStorage } from "../../src/lib/safeStorage";
import { certificate, publicCertificateHandler } from "../mocks/certificates";
import { API_BASE } from "../mocks/handlers";
import { renderCertificateApp } from "../mocks/renderCertificateApp";
import { server } from "../mocks/server";

const navigationWait = { timeout: 8_000 };

describe("PublicCertificateVerify", () => {
  afterEach(() => safeStorage.removeItem("LMS_token"));

  it("opens a valid verification link without authentication and displays the four public fields", { timeout: 12_000 }, async () => {
    const observe = vi.fn();
    server.use(publicCertificateHandler(observe));
    const path = `/verify/${encodeURIComponent(certificate.certificate_number)}`;
    const user = userEvent.setup();
    renderCertificateApp(path);

    const status = await screen.findByText("Valid Certificate", {}, navigationWait);
    const result = within(status.closest("dl")!);
    expect(result.getByText(certificate.student_name)).toBeInTheDocument();
    expect(result.getByText(certificate.course_name)).toBeInTheDocument();
    expect(result.getByText(formatDate(new Date(certificate.issued_at)))).toBeInTheDocument();
    expect(result.getByText("Valid Certificate")).toBeInTheDocument();
    expect(result.queryByText(certificate.certificate_number)).not.toBeInTheDocument();
    const shareUrl = new URL(path, window.location.origin).href;
    expect(screen.getByLabelText("Verification link")).toHaveValue(shareUrl);
    await user.click(screen.getByRole("button", { name: "Copy link" }));
    expect(await navigator.clipboard.readText()).toBe(shareUrl);
    expect(screen.getByRole("status")).toHaveTextContent("Link copied.");
    expect(observe).toHaveBeenCalledWith(certificate.certificate_number, null);
  });

  it("does not send the auth token after searching by certificate number", { timeout: 12_000 }, async () => {
    const observe = vi.fn();
    const existingSession = "student-token";
    safeStorage.setItem("LMS_token", existingSession);
    server.use(publicCertificateHandler(observe), http.get(`${API_BASE}/auth/me`, () =>
      HttpResponse.json({ data: { id: 1, roles: ["student"] } }),
    ));
    const user = userEvent.setup();
    renderCertificateApp("/verify");

    await user.type(await screen.findByLabelText("Certificate Number", {}, navigationWait), ` ${certificate.certificate_number} `);
    await user.click(screen.getByRole("button", { name: "Verify Certificate" }));
    expect(await screen.findByText("Valid Certificate", {}, navigationWait)).toBeInTheDocument();
    expect(observe).toHaveBeenCalledWith(certificate.certificate_number, null);
  });

  it("shows a not-found state for 404", { timeout: 12_000 }, async () => {
    server.use(publicCertificateHandler());
    renderCertificateApp("/verify/CERT-2026-UNKNOWN");

    expect(await screen.findByText("Certificate not found or invalid certificate number.", {}, navigationWait)).toBeInTheDocument();
    expect(screen.queryByText("Valid Certificate")).not.toBeInTheDocument();
  });

  it("shows the revoked status with the public API response", { timeout: 12_000 }, async () => {
    server.use(publicCertificateHandler());
    renderCertificateApp("/verify/CERT-2026-REVOKED");

    expect(await screen.findByText("Revoked Certificate", {}, navigationWait)).toBeInTheDocument();
  });

  it("does not render a revocation reason from a legacy public API response", { timeout: 12_000 }, async () => {
    const reason = "Private revocation detail";
    server.use(publicCertificateHandler(undefined, reason));
    const { container } = renderCertificateApp("/verify/CERT-2026-REVOKED");

    expect(await screen.findByText("Revoked Certificate", {}, navigationWait)).toBeInTheDocument();
    expect(container).not.toHaveTextContent(reason);
    expect(container).not.toHaveTextContent("Revocation Reason");
  });

  it("distinguishes a server error from a missing certificate", { timeout: 12_000 }, async () => {
    server.use(publicCertificateHandler());
    renderCertificateApp("/verify/CERT-2026-ERROR");

    const alert = await screen.findByRole("alert", {}, navigationWait);
    expect(alert).toHaveTextContent("Unable to verify certificate");
    expect(alert).toHaveTextContent("Check the certificate number and try again.");
    expect(screen.queryByText("Certificate not found or invalid certificate number.")).not.toBeInTheDocument();
  });
});
