-- Adds the Stage & Anchoring committee, and an optional second committee for
-- BS Analytics & Sustainability Studies, batch 2024-28.
-- Paste into Supabase → SQL Editor → Run. Safe to run more than once.

alter table public.volunteers add column if not exists committee_2 text;

alter table public.volunteers drop constraint if exists volunteers_committee_check;
alter table public.volunteers add constraint volunteers_committee_check
  check (committee in ('logistics', 'pr-sponsorship', 'finance', 'design', 'digital-media', 'prakriti', 'decor', 'stalls', 'stage'));

-- a second choice: only for BSASS 2024-28, from the same list, not a repeat
alter table public.volunteers drop constraint if exists volunteers_committee_2_check;
alter table public.volunteers add constraint volunteers_committee_2_check check (
  committee_2 is null or (
    committee_2 in ('logistics', 'pr-sponsorship', 'finance', 'design', 'digital-media', 'prakriti', 'decor', 'stalls', 'stage')
    and committee_2 <> committee
    and course = 'bs-ass' and batch = '2024-28'
  )
);

-- head-count per committee, counting first and second choices separately
drop view if exists public.volunteer_counts;
create view public.volunteer_counts with (security_invoker = on) as
  select committee,
         count(*) filter (where choice = 1) as first_choice,
         count(*) filter (where choice = 2) as second_choice,
         count(*) as total
  from (
    select committee, 1 as choice from public.volunteers
    union all
    select committee_2, 2 from public.volunteers where committee_2 is not null
  ) picks
  group by committee
  order by total desc;
