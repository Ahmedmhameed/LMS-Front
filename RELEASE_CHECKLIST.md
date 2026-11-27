# Release Checklist

**Version:** v1.0.0-rc.1  
**Date:** 2026-08-11  
**Status:** Release Candidate

---

## Security

- [ ] Confirm historical provider credentials have been revoked
- [x] `.env` is gitignored
- [x] `.env.example` committed with placeholders
- [ ] `APP_KEY` rotated for production environment
- [ ] `OPENAI_API_KEY` rotated for production environment
- [ ] Database password rotated for production environment
- [ ] `APP_DEBUG=false` in production
- [ ] HTTPS configured
- [ ] Set backend `FRONTEND_URL` to the deployed SPA origin (scheme, host and port). Verify the API CORS response from that origin.

## Backend

- [x] Tests pass (56/56)
- [x] All authorization policies verified
- [x] IDOR vulnerabilities checked
- [x] New `GET /teacher/submissions` endpoint added
- [x] New tests cover teacher submissions endpoint
- [ ] Production `.env` configured
- [ ] Queue worker configured (Supervisor/systemd)
- [ ] Database backups configured
- [ ] Storage configured for curriculum uploads
- [ ] Mail provider configured (replace `MAIL_MAILER=log`)

## Frontend

- [x] TypeScript passes (0 errors)
- [x] ESLint passes (0 errors)
- [x] Production build succeeds
- [x] Student workflow complete
- [x] Teacher workflow complete
- [x] Admin workflow complete
- [x] RTL/LTR bug fixed
- [x] Dead code removed
- [x] Type safety improved
- [x] Debug logging removed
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

- [x] `reportfull-v2.md` — RC audit report
- [x] `RELEASE_CHECKLIST.md` — this file
- [ ] `README.md` — project overview and setup
- [ ] `DEPLOYMENT.md` — deployment instructions
- [ ] `CHANGELOG.md` — version history
- [ ] `QA_REPORT.md` — QA findings and sign-off
- [ ] `KNOWN_ISSUES.md` — known limitations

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
