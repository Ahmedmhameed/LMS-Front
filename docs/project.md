# LMS Front

LMS Front is the Arabic and English React client for students, teachers and administrators. React Router selects the screen, the authentication context supplies the bearer token, and the backend enforces access to each resource.

| Location | Responsibility |
|---|---|
| `src/App.tsx`, `src/routes/` | Public paths, signed-in routes and role checks |
| `src/layouts/`, `src/pages/` | Application navigation and role-specific pages |
| `src/components/` | Learning workflows and shared UI controls |
| `src/api/client.ts` | JSON requests, bearer tokens and authenticated downloads |
| `src/i18n/` | Locale selection, text direction, translations and formatting |
| `tests/` | Vitest tests and MSW API mocks |

## Local development

Run `npm ci` and `npm run dev` from this repository. Set `VITE_API_BASE_URL` to the API URL including `/api/v1` before starting Vite or building for deployment. The development fallback is `http://127.0.0.1:8000/api/v1`.

Run `npm run lint`, `npx tsc --noEmit`, `npx vitest run` and `npm run build` to verify a checkout. The build writes static assets to `dist/`.

See the [page inventory](pages.md), [API reference](../API.md) and [release checklist](../RELEASE_CHECKLIST.md).
