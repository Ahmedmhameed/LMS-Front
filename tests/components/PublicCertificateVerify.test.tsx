import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { PublicCertificateVerify } from "../../src/components/academic/PublicCertificateVerify";
import { API_BASE } from "../mocks/handlers";
import { server } from "../mocks/server";

async function verify(number: string) {
  render(<PublicCertificateVerify />);
  const user = userEvent.setup();
  await user.type(screen.getByPlaceholderText(/CERT-2026/), number);
  await user.click(screen.getByRole("button", { name: "Verify Certificate" }));
}

describe("PublicCertificateVerify", () => {
  const verifyEndpoint = `${API_BASE}/certificates/:certificateNumber/verify`;

  it("verifies a valid certificate through the public endpoint without a token", async () => {
    const receivedRequest = vi.fn();
    server.use(http.get(verifyEndpoint, ({ params, request }) => {
      receivedRequest(params.certificateNumber, request.headers.get("Authorization"));
      return HttpResponse.json({
        is_valid: true,
        certificate_number: "CERT-2026+ABC",
        student_name: "Test Learner",
        course_name: "Intro to Computing",
        status: "active",
      });
    }));

    await verify(" CERT-2026+ABC ");

    expect(await screen.findByText("Valid Certificate", { exact: true })).toBeInTheDocument();
    expect(screen.getByText("Test Learner")).toBeInTheDocument();
    expect(screen.getByText("Intro to Computing")).toBeInTheDocument();
    expect(receivedRequest).toHaveBeenCalledWith("CERT-2026+ABC", null);
  });

  it("shows the not-found message for an unknown certificate number", async () => {
    const message = "Certificate not found or invalid certificate number.";
    server.use(http.get(verifyEndpoint, () => {
      return HttpResponse.json({ is_valid: false, message }, { status: 404 });
    }));

    await verify("CERT-2026-UNKNOWN");

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.queryByText("Valid Certificate", { exact: true })).not.toBeInTheDocument();
  });
});
