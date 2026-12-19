---
paths:
  - 'apps/web/**'
---

# Frontend architecture (Feature-Sliced Design)

For any "where does this code go?" decision, load the `feature-sliced-design` skill.

## Layers

```
apps/web/src/
├─ app/       providers, router (routes + guards), layouts, global styles (no slices)
├─ pages/     one slice per page: pages/<name>/{index.ts, ui/, api/, model/}
├─ features/  only once a user action is reused by several pages
├─ entities/  only once a business model is reused by several slices
└─ shared/    no business logic: api/ (call, ApiError), auth/ (session), ui/ (all UI components), lib/, config/
```

- Imports only go down: `app → pages → features → entities → shared`. ESLint enforces this.
- Slices are imported only through their `index.ts` (`@/pages/users`, not `@/pages/users/ui/users-page`). No imports between slices on the same layer.
- Use the `@/` alias for imports across layers and relative imports inside a slice.
- **Pages first:** code starts in the page that uses it. Extract to `features/` / `entities/` / `shared/` only when several places use it _now_. Don't create empty layers or folders.

## Routing

- TanStack Router with code-based routes in `app/router.tsx` (no file-based codegen). Routes map to page slices.
- Guards are pathless layout routes: `guest` (sign-in / sign-up; a signed-in user is redirected to `/`) and `app` (everything else; a signed-out user is redirected to `/sign-in`). Both read `sessionQuery` from `@/shared/auth`.

## Auth

- The session lives in an httpOnly cookie, which JS can't read. `shared/auth` asks `/auth/me` (`sessionQuery`, `useSession()`), and `null` means signed out.
- Sign-in / sign-up store the returned session with `setSession`. `useSignOut` clears the whole query cache.
- Any 401 from the API marks the session `null` (`app/query-client.ts`), and the app layout sends the user to `/sign-in`.

## UI and styling

- Tailwind CSS v4 with the design tokens in `app/global.css` (`canvas`, `ink`, `ink-muted`, `line`, `accent`, `danger`). The look is Apple-like: system font, soft grey canvas, white cards, pill buttons, one blue accent.
- **All UI components live in `shared/ui`**, built on Headless UI (`Button`, `TextField`, `Card`, `Alert`, `Avatar`, `Dropdown…`). Pages compose them and don't define their own generic components.

## Forms

- React Hook Form + `zodResolver` with the request schema from `@app/contracts` (`SignUpSchema`), so the form validates exactly like the API. Spread `register('field')` into `TextField` and pass `error={errors.field?.message}`.

## Data fetching

- API calls go through `call(contract.x.y, …)` from `@/shared/api` (typed by `@app/contracts`).
- Query and mutation hooks live in the slice's `api/` segment (`pages/users/api/users.ts`) with a local query-key object. Move them to `shared/api` only once several slices use them.
- Mutations invalidate the query keys they affect.

## Naming

- Files are kebab-case (`users-page.tsx`). Components are PascalCase.
- Name files by domain (`users.ts`, `upload-file.ts`), not by technical role (`types.ts`, `utils.ts`, `helpers.ts`).
