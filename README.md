# Hassan frontend

React 19 / Vite frontend for the existing MERN application, with Three.js, Lenis, GSAP and Motion. This `client/` directory sits beside `NEW.md`, as requested. The reference backend remains in `../CodeWithHassan/server`; no backend code or production data was changed.

## Run locally

Requires Node.js 24 and npm.

```sh
cd client
npm ci
npm run dev
```

Vite prints its URL, normally http://localhost:5173. The review preview currently uses https://code-with-hassan-phi.vercel.app/

For a dedicated preview alongside another Vite session:

```sh
npm run dev -- --host 127.0.0.1 --port 5174 --strictPort --bypass-lock
```

API requests use `/api`, proxied to `http://localhost:5000/api` by default. Use `.env.example` as the template for an optional `.env` and restart Vite if the backend target changes. Configure a local/staging backend with a dedicated database before exercising real mutations. Without a running API, the website shows unavailable states and authentication cannot succeed. Test fixtures are only used by Playwright and are never runtime demo data.

Authentication uses cookie sessions, not localStorage tokens. Production API rewrites are preserved in `vercel.json`; this work has not been deployed.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local development |
| `npm run build` | Production assets in `dist/` |
| `npm run preview` | Serve built assets locally |
| `npm run lint` | Source lint |
| `npm test` | API/cache unit tests |
| `npm run test:e2e -- --workers=1` | Browser regression with intercepted API fixtures |
| `npm run test:security` | Build and check security scenarios under deployment headers |
| `npx playwright show-report` | Open latest browser test report |

Browser tests use installed Google Chrome and a dedicated Vite port 5174. Install Chrome or change Playwright's channel to an available supported browser. The test suite never sends real API mutations or emails.

## Design and delivery

Midnight blue, cyan and coral are coordinated across public pages, reader/admin authentication, dashboards and editors. A new unfolding glass sculpture replaces the old torus knot. Reduced-motion and unsupported-WebGL users see a static composition. Light mode uses cool mist surfaces and darker accents.

See the [architecture](../docs/v2/FRONTEND_ARCHITECTURE.md), [design system](../docs/v2/DESIGN_SYSTEM.md), [API integration](../docs/v2/API_INTEGRATION.md), [animation system](../docs/v2/ANIMATION_SYSTEM.md), [performance report](../docs/v2/PERFORMANCE_REPORT.md), [test report](../docs/v2/TEST_REPORT.md), and [change manifest](../docs/v2/FILES_CHANGED.md).

Implementation remains local. Real backend session issuance, database persistence and SMTP delivery require separate integration verification.

## Branding, SEO and security

See [branding and sitemap details](../docs/v2/SEO_BRANDING.md), [security findings](../docs/v2/SECURITY_REVIEW.md), and [cleanup inventory](../docs/v2/CLEANUP.md). The client dependency scan reported zero known vulnerabilities; the reference backend has outstanding dependency and tracked-environment findings documented in the security report. No backend remediation or deployment was performed.
