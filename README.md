# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## Manual administrator setup

There is no administrator-creation button or application endpoint. Register an ordinary account first. Administrator rights live only in protected `public.user_roles` records, never in a profile or user-editable metadata. Database policies check `public.has_role(auth.uid(), 'admin')` without selecting from `auth.users`.

**Architecture difference:** the project requires a separate role table, so the requested `app_metadata.is_admin` authorization model is not implemented. Setting that claim alone does not grant newsroom access.

On your own Supabase deployment, the project owner runs this exact script in the SQL editor after replacing `OWNER_EMAIL_HERE` with the registered account's email:

```sql
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role
FROM auth.users
WHERE email = 'OWNER_EMAIL_HERE'
ON CONFLICT (user_id, role) DO NOTHING;
```

No matching account means no administrator is added. Assign additional admins the same way. Sign out and sign in again to refresh the displayed role. On Lovable Cloud, direct SQL editor access is not available; ask the editor's assistant for an owner-authorized role assignment to a specific registered account. No application endpoint performs this assignment.

To revoke newsroom access on your own deployment:

```sql
DELETE FROM public.user_roles
WHERE role = 'admin'
  AND user_id IN (SELECT id FROM auth.users WHERE email = 'OWNER_EMAIL_HERE');
```

## Environment variables

| Variable | Where read | Required |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Browser client and rendering | Yes: browser-reachable backend URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Browser client and rendering | Yes: public publishable key |
| `SUPABASE_URL` | Server news queries, authenticated middleware, client SSR fallback | Yes: server-reachable backend URL |
| `SUPABASE_PUBLISHABLE_KEY` | Server news queries, authenticated middleware, client SSR fallback | Yes: public publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | Generated privileged server client; read lazily only when used | Optional, unused by normal features; required only for future authorized privileged operations that use that client |
| `LOVABLE_CRON_SECRET` | Generated cron authorization helper | Optional; no current application endpoint uses it |
| `LOVABLE_CRON_SECRET_PREVIOUS` | Generated cron authorization helper for rotation | Optional; no current application endpoint uses it |
| `LOVABLE_API_KEY` | Server-only editorial AI requests | Required only for the newsroom AI assistant; set as a private environment variable on Vercel, never with a `VITE_` prefix |

Public news, sign-in, profiles, personal stories and newsroom actions do not require `SUPABASE_SERVICE_ROLE_KEY`. Privileged credentials must remain server-only, must never use a `VITE_` prefix, and must never be committed. Lovable Cloud manages its credentials; obtaining a service-role key is not necessary for this app. Build and browser-check environment settings are tooling, not application configuration.

## Portable SQL migrations

## Editorial AI assistant

Administrators can draft from source notes, rewrite, suggest headlines, summarize and review stories in the newsroom. The assistant uses ChatGPT (GPT-6 Astra) through Lovable AI Gateway. Each request verifies the signed-in account and its protected admin role on the server. Results are suggestions only: nothing is saved, published, rejected or featured automatically. Inputs and suggestions are not stored as conversation history. Submitted text is sent to the AI service; review source accuracy before using any result. The assistant cannot independently verify facts or browse sources. AI usage consumes workspace credits after the free allowance. For your Vercel deployment, configure `LOVABLE_API_KEY` as a private server environment variable; existing account and database configuration is unchanged.

## Portable SQL migrations

The complete SQL history is committed in `drizzle/migrations/`: `0000_migration.sql` (initial schema and sample stories), `0001_private_user_profiles.sql` (private profiles), and `0002_manual_admin_only.sql` (removes public admin setup and locks role writes). These are ordinary PostgreSQL SQL files, not ORM-generated models.

**Platform limitation:** this project's migration tool writes to `drizzle/migrations/`; direct creation of `supabase/migrations/` is blocked. The requested timestamped location could not be added here. When preparing a separate local checkout for your own deployment, copy the files byte-for-byte into a fresh Supabase CLI project using these timestamped names:

| Committed source | Destination in your separate Supabase project |
| --- | --- |
| `drizzle/migrations/0000_migration.sql` | `supabase/migrations/20261105180000_initial_news.sql` |
| `drizzle/migrations/0001_private_user_profiles.sql` | `supabase/migrations/20261105181000_private_profiles.sql` |
| `drizzle/migrations/0002_manual_admin_only.sql` | `supabase/migrations/20261105182100_manual_admin_only.sql` |

Apply them in timestamp order on an empty database, or link that separate project and run `supabase db push`. Do not apply them over an existing copy of this schema. Keep Lovable's existing migration history intact. The initial historical migration contains the old setup function; the final migration removes it, so finish all migrations before making the deployment available.

Configure the variables above, sign-in providers, redirect URLs and email delivery in the new deployment. Schema migrations do not transfer existing accounts, edited stories or uploaded media; export and transfer those separately.

## Required environment variables

Set real values in **Vercel → Project Settings → Environment Variables**, for Production and the Preview environments you use, then redeploy. `.env.example` contains names only; never put private keys in browser-prefixed variables.

| Variable | Purpose |
| --- | --- |
| `SUPABASE_URL` | Server account verification and public news reads |
| `SUPABASE_PUBLISHABLE_KEY` | Server public backend access |
| `VITE_SUPABASE_URL` | Browser backend access |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Browser public backend access |
| `VITE_SUPABASE_PROJECT_ID` | Generated browser project configuration |
| `SUPABASE_PROJECT_ID` | Project configuration identifier |
| `LOVABLE_API_KEY` | Private server key required only for the editorial assistant on Vercel |

Normal news, accounts and newsroom actions do not require the AI key or a service-role key. A missing AI key returns HTTP 503 only when the assistant is used; the newsroom still loads. The current integration calls the Lovable AI Gateway with a workspace API key, not a direct OpenAI key. Availability and billing for this particular external Vercel deployment have not been verified. If the gateway cannot be used there, replace the gateway base URL, model identifier, provider key/header configuration and gateway run-ID handling in `src/lib/editorial-assistant.server.ts` and `src/lib/ai/responses.server.ts` with a supported direct provider integration; retain server-side account/admin checks and suggestion-only behavior.

**Environment-file limitation:** this editor requires `.env` to remain tracked for preview/published builds and refused `git rm --cached .env`. It was left unchanged, and `.env` ignore rules were not kept because the editor explicitly prohibits them. In your independent Vercel checkout, add `.env` and `.env.*` to `.gitignore`, with `!.env.example`, and run `git rm --cached .env` before committing. The current file contains public configuration only, not a private AI/service-role key. Removing a file from tracking does not erase earlier Git history; rotate any private key previously committed.

## Supabase Auth setup

For your independently managed Vercel backend (no provider settings were changed here):

- Enable the **Google** provider and configure its credentials.
- Set **Site URL** to the production Vercel URL.
- Add the production URL, `<production-url>/reset-password`, and the preview URLs you use to the redirect allow-list.
- Set the minimum password length to **8** in Auth settings, matching the form requirement.

Google continues to use built-in OAuth with `redirectTo: window.location.origin`. Email sign-in returns to a validated internal destination; Google return-path handling is unchanged.

## Hardening brief delivery (points 1–9)

| Point | Changes and files | Manual action |
| --- | --- | --- |
| 1 | `drizzle/migrations/0003_harden_articles.sql` protects contributor featured/publication fields; journal registered by the migration tool. `src/test/admin-security.test.ts` covers the rules. | Applied to the editor-connected database; apply the exact SQL to your separate Vercel backend too. |
| 2 | Same migration restricts contributor deletion to unpublished stories. Administrators retain their existing delete policy. | Apply migration on the Vercel backend. |
| 3 | Same trigger takes new contributor bylines from their profile and preserves protected identity fields on edits; admin publishing bypass remains. | Apply migration on the Vercel backend. |
| 4 | Added empty `.env.example`; documented Vercel configuration. Untracking `.env` is blocked here, so `.env` and `.gitignore` remain unchanged. | Complete the ignore/untrack steps above in your independent checkout. |
| 5 | `src/routes/index.tsx` and `src/lib/articles.ts` exclude carousel IDs only from the default grid, including the existing empty state. | None. |
| 6 | Same files normalize empty search parameters to undefined and omit them when searching/clearing; stable query keys retained. | None. |
| 7 | `src/lib/account-redirect.ts`, `src/components/auth/AccountForm.tsx`, `src/routes/login.tsx`, `register.tsx`, `auth.tsx`, and `_authenticated/route.tsx` preserve safe login destinations and reject external paths. | None; Google still returns to the origin. |
| 8 | `src/lib/editorial-assistant.server.ts` clarifies missing-key HTTP 503; assistant errors remain isolated from newsroom controls. This README lists requirements. | Set `LOVABLE_API_KEY` on Vercel, or adapt to a direct provider if gateway access is unavailable. |
| 9 | `src/components/auth/AccountForm.tsx` gives a friendly Google failure message; this README adds the Auth checklist. | Complete the Google, Site URL, allow-list and password-length settings above. |

Regression coverage also lives in `src/test/news-account.test.ts` and `src/test/editorial-assistant.test.ts`; shared safety rules are recorded in `AGENTS.md` and work is tracked in `roadmap.md`. Generated application files were not hand-edited.
