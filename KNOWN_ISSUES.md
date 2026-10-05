# Known Issues

**Version:** v1.0.0-rc.1  
**Last Updated:** 2026-08-11

---

## High Priority

| # | Issue | Status | Workaround |
|---|-------|--------|------------|
| — | None | — | — |

## Medium Priority

| # | Issue | Status | Workaround |
|---|-------|--------|------------|
| 1 | `TeacherDashboard` "Pending Reviews" stat removed pending backend endpoint | Planned | Teachers can navigate to `/submissions` to see pending reviews |
| 2 | `TeacherAnalytics` uses `GET /analytics` which returns teacher-scoped data but lacks per-course detail | Planned | Analytics shows course overview when data is available |
| 3 | Debug `console.log` removed from `AdminAnalytics` and `ActivityLogTable` | Fixed | — |
| 4 | Type bypass in `TeacherSubmissions` fixed via `assignment_title` in `SubmissionResource` | Fixed | — |

## Low Priority / Technical Debt

| # | Issue | Status | Workaround |
|---|-------|--------|------------|
| 1 | ESLint `set-state-in-effect` disable comments remain in 3 admin files | Deferred | No functional impact |
| 2 | `TeacherCourseDetail` uses native `window.confirm()` instead of custom modal | Deferred | No functional impact |
| 3 | Frontend `VITE_API_URL` points to localhost | Planned | Update during production deployment |
| 4 | No mobile hamburger menu | Deferred | Desktop-only usage for v1.0 |
| 5 | No notification bell/polling | Deferred | Notifications exist in backend but not surfaced in UI |
| 6 | No search/filter on list pages | Deferred | Client-side filtering on full datasets |

## Not Reproducible / Won't Fix

| # | Issue | Reason |
|---|-------|--------|
| — | None | — |

---

**Note:** This file should be updated as issues are discovered during staging/production use.
