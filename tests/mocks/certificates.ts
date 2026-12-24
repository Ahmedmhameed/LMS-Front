import { http, HttpResponse } from "msw";
import { API_BASE } from "./handlers";

export const certificate = {
  id: 37,
  certificate_number: "CERT-2026+ABC",
  student_id: 1,
  course_id: 3,
  completion_id: 9,
  student_name: "Test Learner",
  course_name: "Intro to Computing",
  issued_at: "2026-06-12T12:00:00.000Z",
  status: "active",
  revoked_at: null,
  revocation_reason: null,
  download_url: `${API_BASE}/certificates/37/download`,
  verification_url: `${API_BASE}/certificates/CERT-2026%2BABC/verify`,
} as const;

export function publicCertificateHandler(
  observe?: (number: string, authorization: string | null) => void,
  legacyRevocationReason?: string,
) {
  return http.get(`${API_BASE}/certificates/:certificateNumber/verify`, ({ params, request }) => {
    const number = String(params.certificateNumber);
    observe?.(number, request.headers.get("Authorization"));
    if (number === "CERT-2026-UNKNOWN") {
      return HttpResponse.json({ is_valid: false, message: "Certificate not found or invalid certificate number." }, { status: 404 });
    }
    if (number === "CERT-2026-ERROR") return HttpResponse.json({}, { status: 500 });

    const revoked = number === "CERT-2026-REVOKED";
    return HttpResponse.json({
      is_valid: !revoked,
      certificate_number: number,
      student_name: certificate.student_name,
      course_name: certificate.course_name,
      issued_at: certificate.issued_at,
      status: revoked ? "revoked" : "active",
      revoked_at: revoked ? "2026-06-13T12:00:00.000Z" : null,
      ...(revoked && legacyRevocationReason ? { revocation_reason: legacyRevocationReason } : {}),
    });
  });
}
