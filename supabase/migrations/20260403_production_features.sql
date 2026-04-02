-- Production Features Migration: Global Standings View + Real-time Replication
-- Date: 2026-04-03
-- Purpose: Enable 100% accurate data integrity and real-time standings calculations

-- ============================================================================
-- STEP 1: Verify data integrity constraints are in place
-- ============================================================================

-- Ensure player_kills column exists and is properly configured
alter table if exists public.match_records
  add column if not exists player_kills jsonb not null default '[]'::jsonb;

-- Ensure unique constraint on (team_id, match_number) exists for upsert safety
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'match_records_team_match_unique'
      and conrelid = 'public.match_records'::regclass
  ) then
    alter table public.match_records
      add constraint match_records_team_match_unique unique (team_id, match_number);
  end if;
end $$;

-- ============================================================================
-- STEP 2: Create or replace the global_standings VIEW
-- ============================================================================
-- This view provides:
-- - Real-time aggregation of kills and placement points
-- - Deterministic sorting by total_points, total_kills, and WWCDs
-- - Enables dashboard calculations at the database layer

-- Define placement points as a CTE-friendly mapping
-- Based on BGMI tournament standards
DROP VIEW IF EXISTS public.global_standings CASCADE;

CREATE VIEW public.global_standings AS
WITH placement_points AS (
  SELECT
    1 AS rank,
    15 AS points
  UNION ALL SELECT 2, 12
  UNION ALL SELECT 3, 10
  UNION ALL SELECT 4, 8
  UNION ALL SELECT 5, 6
  UNION ALL SELECT 6, 4
  UNION ALL SELECT 7, 2
  UNION ALL SELECT 8, 1
),
match_calculations AS (
  SELECT
    mr.team_id,
    mr.match_number,
    mr.rank,
    mr.kills,
    COALESCE(pp.points, 0) AS placement_points,
    CASE WHEN mr.rank = 1 THEN 1 ELSE 0 END AS is_wwcd,
    mr.player_kills
  FROM public.match_records mr
  LEFT JOIN placement_points pp ON mr.rank = pp.rank
),
team_aggregates AS (
  SELECT
    t.id AS team_id,
    t.name AS team_name,
    t.logo_url,
    COUNT(DISTINCT mc.match_number) AS matches_played,
    SUM(mc.kills) AS total_kills,
    SUM(mc.placement_points) AS total_placement_points,
    SUM(mc.kills + mc.placement_points) AS total_points,
    SUM(mc.is_wwcd) AS total_wwcds,
    ROUND(AVG(mc.rank)::numeric, 2) AS average_rank,
    ROUND((SUM(mc.placement_points) + SUM(mc.kills))::numeric / NULLIF(COUNT(DISTINCT mc.match_number), 0), 2) AS avg_points_per_match
  FROM public.teams t
  LEFT JOIN match_calculations mc ON t.id = mc.team_id
  GROUP BY t.id, t.name, t.logo_url
)
SELECT
  team_id,
  team_name,
  logo_url,
  matches_played,
  total_kills,
  total_placement_points,
  total_points,
  total_wwcds,
  average_rank,
  avg_points_per_match,
  ROW_NUMBER() OVER (
    ORDER BY
      total_points DESC,
      total_kills DESC,
      total_wwcds DESC
  ) AS rank_position
FROM team_aggregates
ORDER BY
  total_points DESC,
  total_kills DESC,
  total_wwcds DESC;

-- Grant SELECT access for authenticated users
GRANT SELECT ON public.global_standings TO authenticated;
GRANT SELECT ON public.global_standings TO anon;

-- ============================================================================
-- STEP 3: Enable real-time replication for match_records
-- ============================================================================
-- Enable supabase_realtime publication for match_records table

BEGIN;

-- Create publication if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime'
  ) THEN
    CREATE PUBLICATION supabase_realtime;
  END IF;
END $$;

-- Add match_records table to publication if not already added
-- Note: In Supabase, this may need to be done via the dashboard or API,
-- but we'll include the SQL approach for completeness
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_rel pr
    JOIN pg_class c ON pr.relid = c.oid
    WHERE pr.pubid = (
      SELECT oid FROM pg_publication WHERE pubname = 'supabase_realtime'
    )
    AND c.relname = 'match_records'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.match_records;
  END IF;
END $$;

COMMIT;

-- ============================================================================
-- STEP 4: Create indexes for query performance
-- ============================================================================

-- Index for team_id lookups (improves global_standings view performance)
CREATE INDEX IF NOT EXISTS idx_match_records_team_id
  ON public.match_records(team_id);

-- Index for match_number ordering (useful for sorting by match)
CREATE INDEX IF NOT EXISTS idx_match_records_match_number
  ON public.match_records(match_number);

-- Composite index for the unique constraint (accelerates upsert operations)
CREATE UNIQUE INDEX IF NOT EXISTS idx_match_records_upsert
  ON public.match_records(team_id, match_number);

-- ============================================================================
-- STEP 5: Verification and Documentation
-- ============================================================================

-- Verification query: Confirm global_standings view is accessible
-- SELECT * FROM public.global_standings LIMIT 5;

-- Verification query: Check unique constraint is in place
-- SELECT constraint_name
-- FROM information_schema.table_constraints
-- WHERE table_name = 'match_records'
-- AND constraint_type = 'UNIQUE';

-- Verification query: Confirm realtime publication is enabled
-- SELECT pubname FROM pg_publication;

-- ============================================================================
-- NOTES FOR PRODUCTION
-- ============================================================================
-- 1. The global_standings view calculates in real-time; no separate stats table needed
-- 2. Upsert safety: Use ON CONFLICT (team_id, match_number) DO UPDATE
-- 3. Real-time subscription: Client can subscribe to changes via supabase.realtime
-- 4. Player granularity: player_kills JSONB column stores per-player breakdown
-- 5. Tie-breaking: Sorts by total_points → total_kills → total_wwcds
-- ============================================================================
