# Frontend conventions

- Name React components in PascalCase and match the filename to the primary component, as in `CalendarPage.tsx`. Name hooks with the `use` prefix, as in `useRole.ts`.
- Put reusable UI components in `src/components/ui`, such as `ConfirmDialog`, `FilterBar`, and `StatusBadge`. Keep components specific to a feature beside that feature, as in `src/components/calendar` and `src/components/module-section`.
- Use `callApi` from `src/api/client.ts` for JSON API requests. Use `fetchApiDownload` from the same client for authenticated resource downloads. The client owns `VITE_API_BASE_URL` and attaches tokens supplied by callers. Public requests such as certificate verification omit the token.
- Use the existing `LoadingState`, `ErrorState`, and `EmptyState` from `src/components/ui/StateViews.tsx` for page and panel feedback. `StudentCourses` and `StudentGradebook` show these states in use.
