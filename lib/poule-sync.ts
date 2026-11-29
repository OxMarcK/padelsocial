import type { ScheduledPouleMatch } from "./poule-scheduler";
import type { Match } from "./types";

function key(round: number, court: number, a: string | null, b: string | null) {
  const [x, y] = [a ?? "", b ?? ""].sort();
  return `${round}|${court}|${x}|${y}`;
}

/**
 * True when the poule matches stored in the database are exactly the ones the
 * live schedule produces (same rounds, banen and pairings, each once). The
 * public pages always recompute the schedule from the current poules and
 * "Aantal banen", but the admin scores the stored rows. When those drift apart
 * (banen changed after generating, or a double "Genereer" left two sets), the
 * admin shows other banen/pairings than the public schema — and duplicates.
 */
export function pouleMatchesInSync(stored: Match[], scheduled: ScheduledPouleMatch[]): boolean {
  if (stored.length !== scheduled.length) return false;
  const expected = new Map<string, number>();
  for (const m of scheduled) {
    const k = key(m.round, m.court, m.teamAId, m.teamBId);
    expected.set(k, (expected.get(k) ?? 0) + 1);
  }
  for (const m of stored) {
    const k = key(m.roundNumber, m.courtNumber, m.teamAId, m.teamBId);
    const left = expected.get(k) ?? 0;
    if (left === 0) return false;
    expected.set(k, left - 1);
  }
  return true;
}
