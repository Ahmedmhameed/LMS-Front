# Showcase security notes

- The SPA retains a Sanctum bearer token in localStorage across reloads so the
  separately hosted API can authenticate requests using the Authorization header.
- The build injects a CSP that allows scripts only from the frontend origin
  and API connections only to the frontend and configured API origins. Build with
  the deployed `VITE_API_BASE_URL`. Google Fonts, inline styles and local/data/blob
  images are allowed. Remote images and embedded external lesson frames are blocked.
- Vite preview also sends `frame-ancestors 'none'` as a response header.
  Configure this header on the static host too. Browsers ignore that directive
  in a CSP meta tag. The Vite development server is for local editing with HMR.
- CSP reduces some XSS paths. JavaScript that executes with frontend privileges
  can still read the token and act as the signed-in user.
- Sanctum currently uses its package default `expiration = null`. This repository
  has no published expiration configuration. Logout revokes the current token
  and password reset revokes all tokens for that account.
- Planned migration: use an HttpOnly, Secure session cookie with an appropriate
  SameSite policy, credentialed requests from explicit trusted origins, and
  Sanctum CSRF cookie initialization plus XSRF token headers for state changes.
