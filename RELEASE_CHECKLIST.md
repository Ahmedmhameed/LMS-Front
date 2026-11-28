# Release Checklist

**Version:** v1.0.0-rc.1  
**Date:** 2026-08-11  
**Status:** Release Candidate

---

## Security

- [ ] Confirm historical provider credentials have been revoked
- [x] `.env` is gitignored (`2f5e20f`).
- [x] `.env.example` is tracked with development placeholders (`2f5e20f`, backend `6f6a33c`).
- [ ] `APP_KEY` rotated for production environment
- [ ] `OPENAI_API_KEY` rotated for production environment
- [ ] Database password rotated for production environment
- [ ] `APP_DEBUG=false` in production
- [ ] HTTPS configured
- [x] Backend CORS allowlist and request tests implemented (backend `6f6a33c`).
- [ ] Set backend `FRONTEND_URL` to the deployed SPA origin (scheme, host and port). Verify the API CORS response from that origin.

## Backend

- [x] Backend tests and PHPStan pass locally (backend `f5b317c`).
- [x] Selected role boundaries covered by backend feature tests (backend `f5b317c`).
- [ ] Complete release-wide IDOR review.
- [x] Teacher submissions endpoint exists (backend `be9ad83` route inventory).
- [x] Teacher submissions feature tests pass (backend `044e630`, verified at `f5b317c`).
- [ ] Production `.env` configured
- [ ] Queue worker configured (Supervisor/systemd)
- [ ] Database backups configured
- [ ] Storage configured for curriculum uploads
- [ ] Mail provider configured (replace `MAIL_MAILER=log`)

## Frontend

- [x] TypeScript passes locally at `fc7c254`.
- [x] ESLint passes locally at `fc7c254`.
- [x] Production build succeeds locally at `fc7c254`.
- [ ] Student end-to-end staging workflow.
- [ ] Teacher end-to-end staging workflow.
- [ ] Admin end-to-end staging workflow.
- [x] Local Playwright role navigation and RTL/LTR checks passed for student, teacher and admin (frontend `fc7c254`, backend `f5b317c`).
- [x] Removed the unused external grading demo (`fc7c254`).
- [x] TypeScript static checks pass at `fc7c254`.
- [x] Admin analytics and activity-log debug logging reviewed (`f7a88a0`).
- [ ] Set `VITE_API_BASE_URL` to the production API URL including `/api/v1` before running `npm run build`.
- [ ] Configure the static host to serve `index.html` for SPA navigation. Verify a direct visit and refresh on `/forgot-password`; serve assets and API requests separately.
- [ ] Verify signed-in notification polling on staging.

## Infrastructure

- [ ] Staging environment deployed
- [ ] Staging smoke test passed
- [ ] Production database provisioned
- [ ] Production backups verified
- [ ] Queue worker running in production
- [ ] Object storage configured (if required)
- [ ] Monitoring/alerting configured
- [ ] CI/CD pipeline configured

## Documentation

- [ ] RC audit report (`reportfull-v2.md`).
- [x] Release prerequisites documented (`f7a88a0`).
- [x] Project overview and setup in `docs/project.md` (`f7a88a0`).
- [ ] `DEPLOYMENT.md` — deployment instructions
- [ ] `CHANGELOG.md` — version history
- [ ] `QA_REPORT.md` — QA findings and sign-off
- [x] Known limitations recorded in `KNOWN_ISSUES.md` (`f7a88a0`).

- [x] Manual staging smoke test plan documented (backend `f5b317c`).

## Final Gates

- [ ] All security items above addressed
- [ ] All backend tests pass in CI
- [ ] All frontend checks pass in CI
- [ ] Staging smoke test passed
- [ ] Team sign-off on RC
- [ ] Tag created: `v1.0.0-rc.1`

---

**Signed off by:** _______________  
**Date:** _______________
