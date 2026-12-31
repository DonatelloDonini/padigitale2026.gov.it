# AGENTS.md

Website of PA Digitale 2026 (https://padigitale2026.gov.it): a Next.js 16 App Router
site that renders content from DatoCMS with Bootstrap Italia / Design React Kit,
deployed on Vercel.

## Environment

- Package manager and runtime: **Bun** (`bun.lock`). Do not use npm, yarn or pnpm and
  do not create other lockfiles.
- Nix is optional but preferred: the flake (`flake.nix`, loaded by direnv) provides Bun
  and Biome. Without Nix, install Bun directly. If Nix is available but `bun` is not on
  `PATH`, prefix commands with `nix develop -c`.
- Secrets live in `.env` (template: `.env.dist`). Never print, commit or copy values
  from `.env`. `lib/datocms.ts` throws at import time without `DATOCMS_API_TOKEN`.

## Commands

| Task                    | Command                                     |
| ----------------------- | ------------------------------------------- |
| Dev server              | `bun --bun run dev` (http://localhost:3000) |
| Lint (CI gate)          | `bun --bun run lint`                        |
| Format                  | `bun run format`                            |
| Type check              | `bun check`                                 |
| Production build        | `bun run build` (needs a valid `.env`)      |
| DatoCMS GraphQL types   | `bun run codegen`                           |
| Salesforce schema types | `bun run codegen:salesforce`                |
| Accessibility scan      | `BASE_URL=<url> bun run a11y:templates`     |

There are no unit tests. Before finishing a change, run `lint` and `bun check`;
run `build` when touching routing, data fetching, `next.config.ts` or styles.
CI runs Biome on every PR; Lighthouse and axe (`a11y/`) run on Vercel preview deployments.

## Layout

- `src/app/` – App Router routes. `[...slug]/page.tsx` renders generic CMS pages;
  `novita/`, `guide-e-risorse/`, `supporto/`, `open-data/` hold the other content types.
  `api/` holds route handlers (Algolia sync, Salesforce, newsletter, revalidation,
  draft mode, web previews, forms).
- `src/components/<Name>/index.tsx` + `index.module.scss` – one folder per component.
  `src/components/ModularContent.tsx` maps DatoCMS blocks to components
  (see `doc/COMPONENTS.md`).
- `graphql/*.graphql` – DatoCMS queries and fragments. `graphql/generated.ts` is
  generated: never edit it by hand, run `bun run codegen` after changing a query.
- `lib/` – server-side data access: `datocms.ts` (queries + `unstable_cache`),
  `blockData.ts` (shared collections sent only to the pages that need them),
  `salesforce*.ts`, breadcrumbs, links. `lib/salesforce-schema.d.ts` is generated.
- `src/styles/`, `src/app/globals.scss` – Sass on top of Bootstrap Italia.
- `a11y/` – Playwright + axe-core suite (see `a11y/README.md`).
- `doc/` – project docs in Italian (branching, components, libraries, redirects,
  release, Agentforce).

## Conventions

- TypeScript strict; import with the `@/` alias (repo root). Biome enforces
  `import type` for types and forbids `any`.
- Prefer Server Components; add `"use client"` only where interactivity requires it.
  Keep data serialized to the client small and load heavy blocks (charts, video,
  Agentforce) lazily, only on the pages that use them.
- Use Design React Kit / Bootstrap Italia components and utilities before writing
  custom markup or CSS. Bootstrap Italia only builds with Sass 1.x.
- Accessibility is a requirement: one `h1` per page, correct heading order, labelled
  controls, no new axe violations.
- Internal links must navigate client-side: use `next/link` with `prefetch={false}`,
  or `NoPrefetchLink` as the `tag` of Design React Kit components that render an `<a>`.
- Build query strings with `URLSearchParams`, never by interpolating values:
  `` `/cerca?${new URLSearchParams({ q: query, filters: "faq" })}` ``.
- Redirects: server-side in `next.config.ts`, FAQ hash redirects in
  `src/components/FragmentRedirect/faq_redirects.json` (see `doc/REDIRECTS.md`).
- Code, comments and commit messages in English; user-facing text in Italian.

## Git

- Conventional Commits with a scope where useful, imperative and lowercase:
  `fix(faq): encode the query in the link to all search results`.
  Allowed types: `fix`, `feat`, `build`, `chore`, `ci`, `docs`, `style`, `refactor`,
  `perf`, `test`.
- Keep the commit title within 50 characters and wrap body lines at 72 characters.
- Work on feature branches (`fix/…`, `feat/…`, `perf/…`, `chore/…`, `refactor/…`)
  created from `main`, and open pull requests against `main`. Never commit directly to
  `main`: every merge to `main` deploys to production.
- Each pull request contains a single commit: squash fixups into it and force-push
  (`git push --force-with-lease`) instead of adding new commits.
- Do not edit `bun.lock` by hand; Renovate manages dependency updates.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
