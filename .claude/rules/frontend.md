---
paths:
  - 'apps/web/**'
---

# Frontend architecture (Feature-Sliced Design)

For any "where does this code go?" decision, load the `feature-sliced-design` skill.

## Layers

```
apps/web/src/
├─ app/       providers, global styles, app shell (no slices)
├─ pages/     one slice per page: pages/<name>/{index.ts, ui/, api/, model/}
├─ features/  only once a user action is reused by several pages
├─ entities/  only once a business model is reused by several slices
└─ shared/    no business logic: api/ (call, ApiError), ui/, lib/, config/
```

- Imports only go down: `app → pages → features → entities → shared`. ESLint enforces this.
- Slices are imported only through their `index.ts` (`@/pages/users`, not `@/pages/users/ui/users-page`). No imports between slices on the same layer.
- Use the `@/` alias for imports across layers and relative imports inside a slice.
- **Pages first:** code starts in the page that uses it. Extract to `features/` / `entities/` / `shared/` only when several places use it _now_. Don't create empty layers or folders.

## Data fetching

- API calls go through `call(contract.x.y, …)` from `@/shared/api` (typed by `@app/contracts`).
- Query and mutation hooks live in the slice's `api/` segment (`pages/users/api/users.ts`) with a local query-key object. Move them to `shared/api` only once several slices use them.
- Mutations invalidate the query keys they affect.

## Naming

- Files are kebab-case (`users-page.tsx`). Components are PascalCase.
- Name files by domain (`users.ts`, `upload-file.ts`), not by technical role (`types.ts`, `utils.ts`, `helpers.ts`).
