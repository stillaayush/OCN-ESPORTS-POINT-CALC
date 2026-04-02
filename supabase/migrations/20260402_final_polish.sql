-- Final polish migration: player-level stats + upsert safety

alter table if exists public.match_records
  add column if not exists player_kills jsonb not null default '[]'::jsonb;

-- Backfill nulls just in case column existed without default or with nullable values.
update public.match_records
set player_kills = '[]'::jsonb
where player_kills is null;

alter table if exists public.match_records
  alter column player_kills set not null,
  alter column player_kills set default '[]'::jsonb;

-- Prevent duplicate team rows for the same match and enable deterministic upserts.
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'match_records_team_match_unique'
  ) then
    alter table public.match_records
      add constraint match_records_team_match_unique unique (team_id, match_number);
  end if;
end $$;
