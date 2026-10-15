-- Two committee changes:
--   Fashion (outfit design and styling for the fashion show) replaces
--   Finance, with no batch restriction this time.
--   Stalls folds into PR & Sponsorship (which already runs vendor outreach).
-- Paste into Supabase → SQL Editor → Run. Safe to run more than once.

-- drop the old constraints first so the renames below aren't rejected by
-- rules that don't know about the new committee names yet
alter table public.volunteers drop constraint if exists finance_only_bs_2024_28;
alter table public.volunteers drop constraint if exists volunteers_committee_check;
alter table public.volunteers drop constraint if exists volunteers_committee_2_check;

-- existing applicants keep their place under the new names
update public.volunteers set committee = 'fashion' where committee = 'finance';
update public.volunteers set committee_2 = 'fashion' where committee_2 = 'finance';
update public.volunteers set committee = 'pr-sponsorship' where committee = 'stalls';
update public.volunteers set committee_2 = 'pr-sponsorship' where committee_2 = 'stalls';
-- a volunteer who had chosen both stalls and pr-sponsorship (first + second
-- choice) would otherwise collide on the committee_2 <> committee check;
-- keep the row, just drop the now-redundant second choice
update public.volunteers set committee_2 = null where committee_2 = committee;

alter table public.volunteers add constraint volunteers_committee_check
  check (committee in ('logistics', 'pr-sponsorship', 'fashion', 'design', 'digital-media', 'prakriti', 'decor', 'stage'));

alter table public.volunteers add constraint volunteers_committee_2_check check (
  committee_2 is null or (
    committee_2 in ('logistics', 'pr-sponsorship', 'fashion', 'design', 'digital-media', 'prakriti', 'decor', 'stage')
    and committee_2 <> committee
    and course = 'bs-ass' and batch = '2024-28'
  )
);
