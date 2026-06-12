# CAPCONTROL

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
- API: Express 5 + JWT (jsonwebtoken) + bcryptjs
- Frontend: React + Vite + Tailwind CSS + Wouter + React Query
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — source of truth for all API contracts
- `lib/db/src/schema/` — Drizzle table definitions (users, holders, notebooks, devices, lines)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/api-server/src/middlewares/auth.ts` — JWT authentication middleware
- `artifacts/capcontrol/src/` — React frontend (pages, components, hooks)
- `lib/api-client-react/src/generated/` — generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/` — generated Zod schemas for backend validation

## Architecture decisions

- JWT stored in `localStorage` as `capcontrol_token`, injected via `setAuthTokenGetter` from `@workspace/api-client-react`
- Role-based access: `admin` (full CRUD + user management) vs `padrao` (read-only)
- PostgreSQL used instead of MySQL (equivalent functionality, native to Replit)
- All API endpoints protected with `requireAuth` middleware; write endpoints also require `requireAdmin`
- OpenAPI-first: spec gates codegen, which gates the frontend — all types are generated, not hand-written

## Product

- **Dashboard:** Stats cards showing equipment counts by status (em_estoque / em_uso / danificado) for notebooks, smartphones/tablets, and lines
- **Notebooks, Smartphones, Tablets, Linhas:** Searchable tables with full CRUD for admins
- **Colaboradores:** Manage holders (Executivo / Diretor / Padrão categories)
- **Área Executiva:** Dedicated view showing all equipment assigned to Executivos and Diretores
- **Busca Global:** Header search bar that queries all entities simultaneously (serial, IMEI, patrimônio, nome, etc.)
- **Usuários:** Admin-only screen to manage system users and change roles

## User preferences

- Portuguese language throughout the UI
- No emojis in the UI
- Status badges: em_estoque (yellow), em_uso (green), danificado (red), vago (gray), em_utilizacao (blue)

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml`
- Always run `pnpm --filter @workspace/db run push` after changing DB schema files
- Deep imports from `@workspace/api-client-react/src/*` are not exported — always import from `@workspace/api-client-react` only
- `SESSION_SECRET` env var is available; `JWT_SECRET` falls back to a hardcoded default (set it in production)

## Default credentials (seed data)

- **Admin:** admin@capcontrol.com / password
- **Padrão:** joao.silva@empresa.com / password

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
