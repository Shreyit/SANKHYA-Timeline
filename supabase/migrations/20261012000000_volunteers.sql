-- Sankhya '27 volunteer applications.
-- Paste into Supabase → SQL Editor → Run (or `supabase db push`).
-- The rules are repeated as CHECK constraints so bad rows can never get in,
-- even if someone skips the website. Keep them in sync with
-- supabase/functions/volunteer/index.ts and src/features/volunteer-options.js.

create table if not exists public.volunteers (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text not null check (char_length(name) between 2 and 120),
  whatsapp    text not null unique check (whatsapp ~ '^\+91[6-9][0-9]{9}$'),
  email       text not null unique check (email = lower(email) and email ~ '@(stud\.tiss\.ac\.in|tiss\.edu)$'),
  course      text not null check (course in ('bs-ass', 'msc-analytics')),
  batch       text not null,
  committee   text not null,
  status      text not null default 'applied' check (status in ('applied', 'selected', 'waitlisted', 'withdrawn')),
  email_sent  boolean not null default false,
  email_error text not null default '',
  constraint batch_matches_course check (
    (course = 'bs-ass'        and batch in ('2023-27', '2024-28', '2025-29', '2026-30')) or
    (course = 'msc-analytics' and batch in ('2025-27', '2026-28'))
  ),
  constraint volunteers_committee_check check (committee in ('logistics', 'pr-sponsorship', 'finance', 'design', 'digital-media', 'prakriti', 'decor', 'stalls')),
  constraint finance_only_bs_2024_28 check (
    committee <> 'finance' or (course = 'bs-ass' and batch = '2024-28')
  )
);

-- Safe to run again on a table created by an earlier version of this file:
-- "create table if not exists" leaves an existing table untouched, so the
-- committee list is replaced explicitly here.
alter table public.volunteers drop constraint if exists volunteers_committee_check;
alter table public.volunteers add constraint volunteers_committee_check
  check (committee in ('logistics', 'pr-sponsorship', 'finance', 'design', 'digital-media', 'prakriti', 'decor', 'stalls'));

-- Row Level Security on with no policies: the public (anon) key can neither
-- read nor write. Only the Edge Function (service role) inserts, and only you
-- see the rows in the dashboard.
alter table public.volunteers enable row level security;

-- Handy view for the dashboard: head-count per committee.
create or replace view public.volunteer_counts with (security_invoker = on) as
  select committee, count(*) as applicants
  from public.volunteers
  group by committee
  order by applicants desc;
