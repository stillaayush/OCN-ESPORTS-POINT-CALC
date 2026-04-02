import { NextResponse } from 'next/server';
import { calculateTournamentPoints } from '@/lib/tournament';
import { getSupabaseAdminClient } from '@/lib/supabase';

export async function GET() {
  try {
    const supabase = getSupabaseAdminClient();

    if (!supabase) {
      return NextResponse.json(
        {
          error: 'Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.',
        },
        { status: 503 }
      );
    }

    const [{ data: teams, error: teamsError }, { data: matchRecords, error: recordsError }] =
      await Promise.all([
        supabase.from('teams').select('id, name, logo_url, players'),
        supabase
          .from('match_results')
          .select('id, team_id, kills, rank, match_number, player_kills')
          .order('match_number', { ascending: true }),
      ]);

    if (teamsError || recordsError) {
      throw new Error(teamsError?.message ?? recordsError?.message ?? 'Supabase query failed');
    }

    const standings = calculateTournamentPoints(matchRecords ?? []);

    return NextResponse.json({
      teams: teams ?? [],
      records: matchRecords ?? [],
      standings,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load standings';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
