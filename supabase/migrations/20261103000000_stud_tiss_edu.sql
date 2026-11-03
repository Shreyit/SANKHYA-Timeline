-- Registration email: @tiss.edu becomes @stud.tiss.edu (alongside @stud.tiss.ac.in).
-- Paste into Supabase → SQL Editor → Run. Safe to run more than once.

alter table public.volunteers drop constraint if exists volunteers_email_check;

alter table public.volunteers add constraint volunteers_email_check
  check (email = lower(email) and email ~ '@(stud\.tiss\.ac\.in|stud\.tiss\.edu)$');
