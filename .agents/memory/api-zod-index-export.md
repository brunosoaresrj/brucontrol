---
name: api-zod index export type
description: The lib/api-zod/src/index.ts must use `export type *` for the types barrel to avoid value/type name conflicts.
---

`lib/api-zod/src/index.ts` re-exports from two generated files:
- `./generated/api` — Zod schema consts (values)
- `./generated/types` — TypeScript types (types only)

Using `export * from "./generated/types"` causes TS2308 when any type name matches a Zod const name from `./generated/api`.

**Fix:** Use `export type * from "./generated/types"` so TypeScript treats them as type-only re-exports and avoids the ambiguity.

**Why:** Zod schema consts are values; TypeScript types are type-level. `export type *` only re-exports types, which never collide with value exports.

**How to apply:** Always keep `lib/api-zod/src/index.ts` as:
```ts
export * from "./generated/api";
export type * from "./generated/types";
```
