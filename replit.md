# BRUCONTROL

Sistema web de gerenciamento de equipamentos de TI — controle centralizado de notebooks, smartphones, tablets e linhas SIM/eSIM, com autenticação JWT e controle de acesso por perfil.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, path /api)
- `pnpm --filter @workspace/capcontrol run dev` — run the frontend (port 21203, path /)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 + JWT (jsonwebtoken) + bcryptjs + multer + nodemailer
- Frontend: React + Vite + Tailwind CSS + Wouter + React Query
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — source of truth for all API contracts
- `lib/db/src/schema/` — Drizzle table definitions (users, holders, notebooks, devices, lines, tickets)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/api-server/src/middlewares/auth.ts` — JWT authentication middleware
- `artifacts/api-server/src/services/email.ts` — Nodemailer email service (SMTP or console fallback)
- `artifacts/capcontrol/src/` — React frontend (pages, components, hooks)
- `lib/api-client-react/src/generated/` — generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/` — generated Zod schemas for backend validation

## Architecture decisions

- JWT stored in `localStorage` as `capcontrol_token`, injected via `setAuthTokenGetter` from `@workspace/api-client-react`
- Role-based access: `admin` (full CRUD + user management), `padrao` (read-only), `suporte` (tickets management), `colaborador` (portal only)
- PostgreSQL used instead of MySQL (equivalent functionality, native to Replit)
- All API endpoints protected with `requireAuth` middleware; write endpoints also require `requireAdmin` or `requireAdminOrSupport`
- OpenAPI-first: spec gates codegen, which gates the frontend — all types are generated, not hand-written
- `lib/api-zod/src/index.ts` uses `export type *` for `./generated/types` to avoid value/type name conflicts with Zod schema consts
- Schema names in `components/schemas` must NOT match `{operationId}Response` pattern (Orval naming clash)
- JWT payload includes `holderId` and `passwordChangeRequired` fields in addition to `userId`, `email`, `role`
- Email service reads `SMTP_HOST/PORT/USER/PASS/FROM` env vars; falls back to `logger.info` (dev mode)

## Product

- **Dashboard:** Stats cards showing equipment counts by status (em_estoque / em_uso / danificado) for notebooks, smartphones/tablets, and lines
- **Notebooks, Smartphones, Tablets, Linhas:** Searchable tables with full CRUD for admins
- **Colaboradores:** Manage holders with extended fields: cargo, email, area, celular (BR phone mask). Categories: Executivo / Diretor / Padrao
- **Area Executiva:** Dedicated view showing all equipment assigned to Executivos and Diretores
- **Busca Global:** Header search bar that queries all entities simultaneously (serial, IMEI, patrimonio, nome, etc.)
- **Usuarios:** Admin-only screen to manage system users, roles, and holderId linking
- **Chamados (Tickets):** Admin/suporte screen — list/filter tickets, view detail, update status, add messages
- **Portal do Colaborador:** For users with role `colaborador` — shows own equipment (notebooks/devices/lines) and own tickets; can open new tickets and reply to messages
- **Forgot Password:** Login screen "Esqueceu a senha?" flow — generates temp password, sends email (or logs in dev), sets `passwordChangeRequired=true`
- **Force Change Password:** Modal overlay on any protected page when `user.passwordChangeRequired === true` — enforces password change before proceeding

## User preferences

- Portuguese language throughout the UI
- No emojis in the UI
- Status badges: em_estoque (yellow), em_uso (green), danificado (red), vago (gray), em_utilizacao (blue)

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml`
- Always run `pnpm --filter @workspace/db run push` after changing DB schema files
- Deep imports from `@workspace/api-client-react/src/*` are not exported — always import from `@workspace/api-client-react` only
- `SESSION_SECRET` env var is available; `JWT_SECRET` falls back to a hardcoded default (set it in production)
- `lib/api-zod/src/index.ts` must use `export type *` for types barrel (see Architecture decisions)
- Orval Zod clash: never name a `components/schemas` entry the same as `{operationId}Response`

## Default credentials (seed data)

- **Admin:** admin@brucontrol.ti / password
- **Admin:** admin@capcontrol.com / password (legacy)
- **Padrao:** joao.silva@empresa.com / password

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
