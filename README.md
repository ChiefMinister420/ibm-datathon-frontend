# CivicPulse — Frontend

Next.js app for **CivicPulse**, a citizen-reporting tool. People sign in, drop a
pin on a map, describe a local problem, and everything shows up on a live
heatmap. Admins can moderate and delete reports.

> The app talks to a separate backend API through a server-side proxy
> (`src/app/api/[...path]/route.js`) so the API key never reaches the browser.

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the environment file and fill it in (`.env`):

   ```
   NEXT_PUBLIC_MAPBOX_TOKEN=pk....
   BETTER_AUTH_SECRET=...          # openssl rand -base64 32
   BETTER_AUTH_URL=http://localhost:3000
   BACKEND_URL=http://localhost:4000
   API_KEY=                        # optional; proxy adds it server-side
   ```

3. Run the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). The landing page is at
   `/` and the live map is at `/map`.

## Authentication

Auth is handled by [Better Auth](https://better-auth.com) with the
**email + password** provider only. Users sign up / sign in at `/sign-in`.

- Server config: `src/lib/auth.ts` (SQLite database `sqlite.db`).
- Client helpers: `src/lib/auth-client.ts`.
- API handler: `src/app/api/auth/[...all]/route.ts`.

Report creation and deletion are enforced server-side in the API proxy, not just
in the UI.

> After changing the auth config or on a fresh database, run the Better Auth
> migration to sync the schema:
>
> ```bash
> npx @better-auth/cli migrate
> ```

## Roles

Every user has a `role` of either `user` (default) or `admin`.

| Capability               | user | admin |
| ------------------------ | :--: | :---: |
| View the map and reports |  ✅  |  ✅   |
| Create a report          |  ✅  |  ✅   |
| Update a report's status |  ✅  |  ✅   |
| **Delete a report**      |  ❌  |  ✅   |

### Granting the admin role

Users must sign up first, then run:

```bash
npm run make-admin -- you@example.com
```

This sets the user's `role` to `admin` in `sqlite.db`. Pass a different role as a
second argument to change it back or set another value:

```bash
npm run make-admin -- you@example.com user
```

After granting the role, sign out and back in (or refresh) so the session picks
up the new role. Admins then see a delete button on each report.

## Scripts

| Command                         | Description                          |
| ------------------------------- | ------------------------------------ |
| `npm run dev`                   | Start the dev server                 |
| `npm run build`                 | Production build + type check        |
| `npm run start`                 | Run the production build             |
| `npm run lint`                  | Lint with oxlint                     |
| `npm run fmt` / `fmt:check`     | Format / check formatting with oxfmt |
| `npm run make-admin -- <email>` | Promote a user to admin              |
