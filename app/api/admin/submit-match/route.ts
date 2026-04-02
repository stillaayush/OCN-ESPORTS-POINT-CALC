import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getSupabaseAdminClient } from '@/lib/supabase';
import { getAdminCookieName, verifyAdminSession } from '@/lib/auth';

interface MatchEntryInput {
  team_id: string;
  kills: number;
  rank: number;
  player_kills?: Array<{
    player_name: string;
    kills: number;
  }>;
}

function hasDuplicateRanks(entries: MatchEntryInput[]) {
  const seen = new Set<number>();

  for (const entry of entries) {
    if (seen.has(entry.rank)) {
      return true;
    }

    seen.add(entry.rank);
  }

  return false;
}

export async function POST(request: NextRequest) {
  const store = await cookies();
  const token = store.get(getAdminCookieName())?.value;

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await verifyAdminSession(token);
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      matchNumber?: number;
      entries?: MatchEntryInput[];
    };

    const matchNumber = body.matchNumber;

    if (!matchNumber || !Array.isArray(body.entries) || body.entries.length === 0) {
      return NextResponse.json({ error: 'Match number and entries are required' }, { status: 400 });
    }

    const invalidEntry = body.entries.find(
      (entry) =>
        !entry.team_id ||
        Number.isNaN(entry.kills) ||
        Number.isNaN(entry.rank) ||
        entry.kills < 0 ||
        entry.rank < 1 ||
        entry.rank > 16
    );

    if (invalidEntry) {
      return NextResponse.json({ error: 'Each row must have valid team, kills, and rank (1-16)' }, { status: 400 });
    }

    if (hasDuplicateRanks(body.entries)) {
      return NextResponse.json({ error: 'Duplicate ranks detected. Each rank can be assigned once.' }, { status: 400 });
    }

    const supabase = getSupabaseAdminClient();
    if (!supabase) {
      return NextResponse.json(
        {
          error: 'Supabase is not configured yet. Add the project URL and anon key before submitting results.',
        },
        { status: 503 }
      );
    }

    const payload = body.entries.map((entry) => ({
      team_id: entry.team_id,
      kills: entry.kills,
      rank: entry.rank,
      match_number: matchNumber,
      player_kills: entry.player_kills ?? [],
    }));

    const upsertResults = await Promise.all(
      payload.map((row) =>
        supabase
          .from('match_results')
          .upsert(row as never, { onConflict: 'team_id,match_number' })
      )
    );

    const failed = upsertResults.find((result) => result.error);

    if (failed?.error) {
      throw new Error(failed.error.message);
    }

    return NextResponse.json({ ok: true, inserted: payload.length });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to submit match data';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
