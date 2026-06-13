---
name: Orval Zod naming clash
description: How to avoid conflicts between Zod schema const names and TypeScript type names in generated code.
---

When Orval generates code in `zod` mode with `schemas: { path: "generated/types" }`:

- `generated/api.ts` exports **Zod schema consts** named after operation responses (e.g. `ForgotPasswordResponse` from operationId `forgotPassword`).
- `generated/types/` exports **TypeScript types** named after every `components/schemas` entry (e.g. `ForgotPasswordResponse`).

If a `components/schemas` entry has the same name as an auto-generated operation response const, both are exported and re-exported from `lib/api-zod/src/index.ts` causing TS2308.

**Rule:** Never name a `components/schemas` schema with the same PascalCase as `{operationId}Response`. Rename the schema (e.g. `ForgotPasswordResponse` → `PasswordResetResult`) to break the clash.

**Why:** Orval derives operation Zod schema names from `{OperationId}Response` pattern; component schema types share the exact same name. TypeScript can't distinguish value vs type when both are re-exported with `export *`.

**How to apply:** Before adding a new schema to `components/schemas`, check if its name matches any `{operationId}Response` pattern in the paths. If yes, rename the schema.
