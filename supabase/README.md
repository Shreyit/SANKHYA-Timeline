# Volunteer registrations on Supabase (free tier)

```
volunteer.html form ──POST──▶ Edge Function "volunteer" ──▶ table public.volunteers
                                      └── after replying ──▶ Gmail SMTP (465) confirmation email
```

Nothing else runs anywhere. You read applications in the Supabase dashboard.

## One-time setup (about 10 minutes, all in the browser)

1. **Create a project** at <https://supabase.com/dashboard>. Pick the free plan and the Mumbai region (`ap-south-1`).
2. **Create the table.** Open SQL Editor → New query, paste [`migrations/20261012000000_volunteers.sql`](migrations/20261012000000_volunteers.sql) and click Run. Then do the same with [`migrations/20261012020000_stage_and_second_choice.sql`](migrations/20261012020000_stage_and_second_choice.sql) and [`migrations/20261015000000_committee_changes.sql`](migrations/20261015000000_committee_changes.sql).
3. **Add the secrets.** Go to Edge Functions → Secrets and add:

   | Name | Value |
   | :--- | :--- |
   | `SMTP_USER` | the Gmail address that owns the app password |
   | `SMTP_PASS` | the 16-letter Gmail app password (spaces are ignored) |
   | `ALLOWED_ORIGINS` | `https://your-site.vercel.app,http://localhost:5173` |
   | `MAIL_REPLY_TO` | optional, e.g. `sankhya@tiss.ac.in` |
   | `VOLUNTEERS_OPEN` | optional, set `false` to close the drive |

4. **Deploy the function.** Go to Edge Functions → Deploy a new function → Via editor, name it **`volunteer`**, and paste [`functions/volunteer/index.ts`](functions/volunteer/index.ts). Click Deploy.
   Then open the function's **Settings** and turn **"Verify JWT" off**, because the public form has no login.
   (CLI alternative: `supabase functions deploy volunteer --no-verify-jwt`.)
5. **Connect the site.** Copy the function URL (`https://<ref>.supabase.co/functions/v1/volunteer`):
   - Locally: create `.env.local` in the project root with `VITE_VOLUNTEER_URL=<that url>`, then restart `npm run dev`.
   - On Vercel: Project → Settings → Environment Variables → `VITE_VOLUNTEER_URL`, then redeploy.

## Seeing registrations

- **Table Editor → volunteers**: every application. You can filter by committee or batch, sort, and use **Export → CSV** for a spreadsheet.
- **`volunteer_counts`** shows the head-count per committee.
- **`email_sent` / `email_error`** show whether the confirmation went out. If it failed, the reason is stored next to the row.
- Change `status` (applied / selected / waitlisted / withdrawn) directly in the table.

Row Level Security is on with no policies, so the public can neither read nor write the table. Only the function and you (in the dashboard) can.

## Rules (enforced in three places; change all three together)

The rules live in `src/features/volunteer-options.js` (form), `functions/volunteer/index.ts` (server), and the CHECK constraints in the SQL (database).

- The email must end in `@stud.tiss.ac.in` or `@stud.tiss.edu`.
- BSASS students pick batch 2023-27, 2024-28, 2025-29 or 2026-30. MSc Analytics students pick 2025-27 or 2026-28.
- Each applicant picks one committee; BSASS 2024-28 may add a second choice (`committee_2`).
- Only one application is allowed per email and per WhatsApp number.

Free-tier note: a project that gets no traffic for 7 days is paused. Open the dashboard and click Restore, or just keep the form live, since submissions count as activity.
