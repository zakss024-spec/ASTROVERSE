-- ASTROVERSE public feedback storage
-- Run this once in Supabase SQL Editor. Keep the service-role key server-only.
create table if not exists public.bug_reports (
  id bigint generated always as identity primary key,
  category text not null default 'Bug' check (char_length(category) <= 40),
  title text not null check (char_length(title) between 4 and 120),
  description text not null check (char_length(description) between 12 and 3000),
  page text not null default 'Tidak diketahui',
  contact text,
  status text not null default 'new' check (status in ('new','reviewing','resolved')),
  created_at timestamptz not null default now()
);

create table if not exists public.site_ratings (
  id bigint generated always as identity primary key,
  stars smallint not null check (stars between 1 and 5),
  comment text check (comment is null or char_length(comment) <= 500),
  created_at timestamptz not null default now()
);

alter table public.bug_reports enable row level security;
alter table public.site_ratings enable row level security;
-- No anon/authenticated policies: all access goes through validated server routes.
revoke all on public.bug_reports from anon, authenticated;
revoke all on public.site_ratings from anon, authenticated;
grant all on public.bug_reports to service_role;
grant all on public.site_ratings to service_role;
