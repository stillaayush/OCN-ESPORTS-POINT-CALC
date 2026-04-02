-- OCN ESP CALC production schema
-- Creates teams, match_results, standings_view, and realtime replication settings.

create extension if not exists pgcrypto;

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo_url text
);

create table if not exists public.match_results (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  match_number integer not null check (match_number > 0),
  kills integer not null default 0 check (kills >= 0),
  rank integer not null check (rank >= 1 and rank <= 16),
  created_at timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'match_results_team_match_unique'
      and conrelid = 'public.match_results'::regclass
  ) then
    alter table public.match_results
      add constraint match_results_team_match_unique unique (team_id, match_number);
  end if;
end $$;

create index if not exists idx_match_results_team_id
  on public.match_results(team_id);

create index if not exists idx_match_results_match_number
  on public.match_results(match_number);

alter table public.teams enable row level security;
alter table public.match_results enable row level security;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'teams'
      and policyname = 'Public read teams'
  ) then
    create policy "Public read teams"
      on public.teams
      for select
      using (true);
  end if;

  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'match_results'
      and policyname = 'Public read match results'
  ) then
    create policy "Public read match results"
      on public.match_results
      for select
      using (true);
  end if;
end $$;

create or replace view public.standings_view as
with placement_points as (
  select *
  from (values
    (1, 15),
    (2, 12),
    (3, 10),
    (4, 8),
    (5, 6),
    (6, 4),
    (7, 2),
    (8, 1)
  ) as placement(rank, points)
),
match_scores as (
  select
    mr.team_id,
    mr.match_number,
    mr.kills,
    mr.rank,
    coalesce(pp.points, 0) as placement_points
  from public.match_results mr
  left join placement_points pp
    on pp.rank = mr.rank
),
team_totals as (
  select
    t.id as team_id,
    t.name as team_name,
    t.logo_url,
    coalesce(sum(ms.kills), 0) as total_kills,
    coalesce(sum(ms.placement_points), 0) as total_placement_points,
    coalesce(sum(ms.kills + ms.placement_points), 0) as total_points
  from public.teams t
  left join match_scores ms
    on ms.team_id = t.id
  group by t.id, t.name, t.logo_url
)
select
  team_id,
  team_name,
  logo_url,
  total_kills,
  total_placement_points,
  total_points,
  row_number() over (
    order by total_points desc, total_kills desc
  ) as rank_position
from team_totals
order by total_points desc, total_kills desc;

grant select on public.teams to anon, authenticated;
grant select on public.match_results to anon, authenticated;
grant select on public.standings_view to anon, authenticated;

alter table public.teams replica identity full;
alter table public.match_results replica identity full;

do $$
begin
  if not exists (
    select 1
    from pg_publication
    where pubname = 'supabase_realtime'
  ) then
    create publication supabase_realtime;
  end if;

  if not exists (
    select 1
    from pg_publication_rel pr
    join pg_class c on c.oid = pr.relid
    where pr.pubid = (
      select oid from pg_publication where pubname = 'supabase_realtime'
    )
      and c.relname = 'teams'
  ) then
    alter publication supabase_realtime add table public.teams;
  end if;

  if not exists (
    select 1
    from pg_publication_rel pr
    join pg_class c on c.oid = pr.relid
    where pr.pubid = (
      select oid from pg_publication where pubname = 'supabase_realtime'
    )
      and c.relname = 'match_results'
  ) then
    alter publication supabase_realtime add table public.match_results;
  end if;
end $$;