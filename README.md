# DN DebRIEF

![Version 2.26.0-beta.28](https://img.shields.io/badge/Version-2.26.0--beta.28-blue)
![AGPL License](https://img.shields.io/badge/License-AGPL-28CF8D)
![Nuxt](https://img.shields.io/badge/Nuxt-1D293D?logo=nuxt&logoColor=%2300DC82&link=https%3A%2F%2Fnuxt.com)

![banner.webp](.github/assets/banner.webp)

**DN DebRIEF** (DebRIEF II - Sunlake) is a modern debate platform for the community of the Slovak Debate Association (_Slovenská debatná asociácia_, SDA). It covers the full life cycle of debate activity — events and registrations, clubs and memberships, payments, methodology materials, and user records.

The user-facing application is in Slovak; the codebase and documentation are in English.

## Features

- **Events** — tournaments, workshops, and other events with rich-text descriptions (Tiptap), a schedule/agenda builder, thumbnails, motions, target league and region, and organizer management.
- **Registrations** — built-in or external registration forms. Organizers define registration roles (contestant / adjudicator / other) with fees, credential requirements, and team variants; questions support sections with conditional visibility. Soft and hard deadlines, legal-guardian confirmation for minors, per-event registration management, and Excel export.
- **Clubs & memberships** — club registry with managers, season-based memberships (junior/senior student, graduate, teacher), membership confirmation, and payments.
- **Profiles & credentials** — user profiles with credentials, awards, club memberships, event registrations, and payment history.
- **Payments** — Stripe Checkout for event and membership fees, webhook processing, manual resolution/adjustment/waivers, and Excel exports.
- **Methodology library** — upload files or link external methodology and rules documents; public files are served directly, private files via presigned URLs.
- **Administration** — role-aware dashboard (`/manage`) for users, clubs, events, content, payments, and managed clubs, with quick access to the external Tabbycat tournament system.
- **Authentication** — email/password with verification and password reset, plus Google and GitHub OAuth, built on Better-Auth with custom roles.
- **API** — type-safe Nitro endpoints with OpenAPI metadata and interactive documentation.
- **Transactional email** — Maizzle templates in `app/emails/`, compiled at build time and delivered through AWS SES.

## Built with

| Layer     | Technology                                                                                                      |
| --------- | --------------------------------------------------------------------------------------------------------------- |
| Framework | [Nuxt 4](https://nuxt.com) + Vue 3 (`<script setup lang="ts">`)                                                 |
| UI        | [Nuxt UI v4](https://ui.nuxt.com), Tailwind CSS v4, Motion V, Phosphor icons                                    |
| Backend   | [Nitro](https://nitro.build) server routes with runtime OpenAPI generation                                      |
| Database  | PostgreSQL 18 via [Drizzle ORM](https://orm.drizzle.team); embedded [PGlite](https://pglite.dev) in development |
| Auth      | [Better-Auth](https://better-auth.com) — email/password, Google, GitHub, admin plugin                           |
| Storage   | S3-compatible object storage ([RustFS](https://rustfs.com)) with presigned URLs; local files in development     |
| Email     | [Maizzle 6](https://maizzle.com) templates; AWS SES in production, console logging in development               |
| Payments  | [Stripe](https://stripe.com) Checkout and webhooks                                                              |
| Toolchain | [Vite+](https://viteplus.dev) (`vp`), TypeScript, Golar, pnpm                                                   |

## Getting Started

### Prerequisites

- Node.js 26 (pinned in `.node-version`, managed by Vite+)
- The Vite+ CLI:

  ```sh
  # macOS / Linux
  curl -fsSL https://vite.plus | bash

  # Windows (PowerShell)
  irm https://vite.plus/ps1 | iex
  ```

- Optional: Docker, if you want to run the full stack with PostgreSQL and S3-compatible storage

### Development

```sh
vp install
vp run dev
```

The app runs at [http://localhost:3000](http://localhost:3000). The Maizzle email preview runs alongside it at [http://localhost:4321](http://localhost:4321).

No external services are required for local development:

- The database is an embedded **PGlite** instance stored in `.data/database`; migrations run automatically on startup.
- File uploads are saved to `.data/uploads`.
- Emails are printed to the server console instead of being sent.
- Sign-up email verification is skipped.

Useful dev-only endpoints:

- `POST /api/users/me/promote` with `{ "role": "developer" }` — promote your own account to a role so you can access the management dashboard.
- `POST /api/sql` with `{ "query": "SELECT ..." }` — run raw SQL against the development database.
- `PUT /api/storage/upload` and `GET /api/storage/files/...` — local file upload/download used in place of S3.

### Environment Variables

Create a `.env` file (gitignored). Only some variables are needed locally:

| Variable                                                                                      | Needed in   | Notes                                                                                                                                                     |
| --------------------------------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BETTER_AUTH_SECRET`                                                                          | Production  | Session signing secret. Generate with `openssl rand -hex 32`.                                                                                             |
| `BETTER_AUTH_URL`                                                                             | Development | Public base URL, e.g. `http://localhost:3000`. Used for auth callbacks, email links, and local storage URLs.                                              |
| `DATABASE_URL`                                                                                | Production  | PostgreSQL connection string. Ignored in development, which uses embedded PGlite.                                                                         |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET`                                                   | Optional    | GitHub OAuth provider.                                                                                                                                    |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`                                                   | Optional    | Google OAuth provider.                                                                                                                                    |
| `S3_PUBLIC_ENDPOINT`                                                                          | Production  | Public S3 endpoint used to build presigned upload/download URLs and public file links.                                                                    |
| `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY`                                                   | Production  | S3 credentials.                                                                                                                                           |
| `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_FROM_EMAIL`, `AWS_FROM_NAME` | Production  | AWS SES sender configuration. In development emails are logged to the console. See [Transactional e-mail deliverability](./docs/email-deliverability.md). |
| `AWS_REPLY_TO_EMAIL`, `AWS_SES_CONFIGURATION_SET`                                             | Optional    | Reply-To address and SES configuration set for transactional mail.                                                                                        |
| `STRIPE_SECRET_KEY`                                                                           | Payments    | Stripe API key.                                                                                                                                           |
| `STRIPE_WEBHOOK_SECRET`                                                                       | Payments    | Stripe webhook signing secret.                                                                                                                            |

### Database Changes

1. Edit the schema files in `server/db/schema/`.
2. Run `vp run db:generate` to create a new migration in `server/db/migrations/`.
3. Run `vp run db:migrate` to apply it (uses `DATABASE_URL`; development applies migrations automatically).

### Email Templates

Templates live in `app/emails/` and are authored as Maizzle Vue SFCs. `@maizzle/nuxt` compiles them into `server/assets/emails/` during `vp run build`, and Nitro bundles the result. Start `vp run dev` and open [http://localhost:4321](http://localhost:4321) for the live preview. `server/utils/mail.ts` fills the compiled templates with escaped runtime values and sends the result through SES. Keep transactional emails free of images, web fonts, tracking pixels, and marketing copy; see [docs/email-deliverability.md](./docs/email-deliverability.md).

### Scripts

| Command              | Description                                          |
| -------------------- | ---------------------------------------------------- |
| `vp run dev`         | Start the Nuxt and Maizzle development servers       |
| `vp run build`       | Build for production (output in `.output/`)          |
| `vp run preview`     | Preview the production build                         |
| `vp run test`        | Run the Vitest suite                                 |
| `vp run check`       | Run Vite+ lint/format checks and the Nuxt type check |
| `vp run check:fix`   | Auto-fix linting and formatting, then type-check     |
| `vp run db:generate` | Generate a Drizzle migration from schema changes     |
| `vp run db:migrate`  | Apply pending database migrations                    |

## Project Structure

```text
.
├── app/                  # Nuxt frontend
│   ├── assets/           # Global CSS and media
│   ├── components/       # Vue components (event/, profile/, modal/, editor/)
│   ├── composables/      # Client composables (use-feed, use-auth-session, ...)
│   ├── emails/           # Maizzle email templates and their tsconfig
│   ├── layouts/          # Layouts (default, manage, content)
│   ├── middleware/       # Route middleware (auth, anonymous, profile)
│   ├── pages/            # File-based routes
│   ├── utils/            # Client utilities (auth client, payments)
│   └── app.vue           # Root component
├── server/               # Nitro backend
│   ├── api/              # HTTP endpoints ([resource]/index.get.ts, ...)
│   ├── auth/             # Better-Auth config and permissions
│   ├── db/               # Drizzle setup, schema/, migrations/
│   ├── integrations/     # External integrations (Tabbycat)
│   ├── lib/              # Server-side domain helpers (guardian confirmations)
│   ├── routes/           # Non-API routes (verify, confirmations, payment return)
│   └── utils/            # Server helpers (auth, storage, mail, settings)
├── shared/               # Code shared by app/ and server/
│   ├── types/            # Domain types (event, user, club, payment, ...)
│   └── utils/            # Pure helpers (dates, formatting, translations)
├── tests/                # Vitest tests
├── docs/                 # Operational runbooks
├── .github/workflows/    # CI and release automation
├── Dockerfile            # Multi-stage production image
└── nuxt.config.ts
```

Conventions:

- Client code belongs in `app/`, server code in `server/` — never import server code into `app/`.
- Shared types and pure helpers belong in `shared/` (imported as `#shared/*`).
- Database tables are modularized in `server/db/schema/*.ts`, with relations in `relations.ts`.
- Every API route documents itself with `defineRouteMeta` for the OpenAPI spec.
- Server authorization uses `requireUser(event, roles)`; client pages use the `auth` middleware with `allowedRoles` page meta.
- Email templates are the only Maizzle content and stay in `app/emails/`; do not use Nuxt UI components there.

## Roles

| Role                             | Scope                                                                 |
| -------------------------------- | --------------------------------------------------------------------- |
| `user`                           | Default member account.                                               |
| `organizer` / `junior_organizer` | Create and manage events.                                             |
| `motion_committee_member`        | Event management.                                                     |
| `chief_adjudicator`              | Event and user management.                                            |
| `admin`                          | Platform administration: users, clubs, events, content, and payments. |
| `developer`                      | Full access, including managing admins and impersonation.             |

## API Documentation

- Interactive Scalar UI: `/api/docs`
- OpenAPI specification: `/_docs/openapi.json`
- API metadata: `/api`

## Deployment

- `docker-compose.yml` — full local stack: PostgreSQL 18, RustFS object storage, database migration job, and the web app (`http://localhost:3000`, S3 API on `:9000`, console on `:9001`).
- `docker-compose.prod.yml` — production stack for [Dokploy](https://dokploy.com) using the published image `ghcr.io/slovakdebate/dn-debrief-web`.
- `Dockerfile` — multi-stage build: Vite+ build stage, minimal Node runtime serving `.output/`, and a separate `db-migrate` job for migrations.
- GitHub Actions — checks on every pull request (`check.yml`), a production build check (`build-check.yml`), and release builds that push to GHCR and trigger Dokploy (`deploy.yml`).

## Links

- [Contributing](CONTRIBUTING.md) · [AI contribution policy](AI_POLICY.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Security policy](SECURITY.md)
- [Changelog](CHANGELOG.md)

## License

[GNU AGPL v3](LICENSE) © Branislav Juhás
