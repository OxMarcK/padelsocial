import type { Match, MatchPhase } from "./types";
import type { PhaseWindow, finalesSubWindows } from "./schedule";
import { fmtTime, pouleRoundWindow } from "./schedule";

export interface MatchVideoRow {
  id: string;
  /** null = gespeeld maar (nog) geen video gekoppeld; alleen met `includeWithoutVideo`. */
  videoUrl: string | null;
  eyebrow: string;
  /** Always "{teamA} vs {teamB}" — used both as the visible title and the link's accessible name. */
  title: string;
  subtitle: string;
  score: string;
  /** Only set when a `perspectiveTeamId` is given — there's no "my team" to judge a global video list by. */
  accent: "win" | "draw" | "loss" | null;
}

const PHASE_EYEBROW: Partial<Record<MatchPhase, string>> = {
  kwartfinale: "Kwartfinale",
  halve_finale: "Halve Finale",
  grote_finale: "Grote Finale",
  troostfinale: "Troostfinale",
};

const PHASE_SORT_ORDER: Record<MatchPhase, number> = {
  poule: 0,
  kwartfinale: 1,
  halve_finale: 2,
  grote_finale: 3,
  troostfinale: 3,
};

/**
 * Builds display-ready rows for the "video's terugkijken" list shared by the
 * team card and the eindstand page. By default only matches with a video
 * attached are included. With `includeWithoutVideo` (event afgerond) every
 * scored match gets a row, and one without video shows "Geen video
 * beschikbaar" — same as the weekly sessions' court videos.
 */
export function buildMatchVideoRows(
  matches: Match[],
  options: {
    teamNameById: Record<string, string>;
    /** poulefase's own start time (windows.find(w => w.status === "poulefase")!.startsAt) — needed to place poule matches on the clock. */
    pouleStartsAt: Date;
    /** event.schedule.pouleChangeoverMinutes — needed alongside pouleStartsAt to place poule matches on the clock. */
    pouleChangeoverMinutes: number;
    /** Full computeSchedule(event, realRoundsCount) result — needed to place bracket-round matches on the clock. */
    windows: PhaseWindow[];
    /** finalesSubWindows(event, windows): troostfinale en finale na elkaar, elk met een eigen tijd. */
    finalesSplit?: ReturnType<typeof finalesSubWindows>;
    /** Given, the accent (W/V/G) is judged from this team's side. Score stays in title order ("A vs B" → "scoreA-scoreB"). */
    perspectiveTeamId?: string;
    /** Also list scored matches without a video (shown as "Geen video beschikbaar"). Use once the event is finished. */
    includeWithoutVideo?: boolean;
  }
): MatchVideoRow[] {
  const { teamNameById, pouleStartsAt, pouleChangeoverMinutes, windows, finalesSplit, perspectiveTeamId, includeWithoutVideo } = options;

  return matches
    .filter((m): m is Match & { teamAId: string; teamBId: string; scoreA: number; scoreB: number } =>
      Boolean((m.videoUrl || includeWithoutVideo) && m.teamAId && m.teamBId && m.scoreA !== null && m.scoreB !== null)
    )
    .sort((a, b) => PHASE_SORT_ORDER[a.phase] - PHASE_SORT_ORDER[b.phase] || a.roundNumber - b.roundNumber || a.courtNumber - b.courtNumber)
    .map((m) => {
      const teamAName = teamNameById[m.teamAId] ?? "?";
      const teamBName = teamNameById[m.teamBId] ?? "?";
      const eyebrow = m.phase === "poule" ? m.label : PHASE_EYEBROW[m.phase] ?? m.label;

      const startsAt =
        m.phase === "poule"
          ? pouleRoundWindow(pouleStartsAt, m.roundNumber, pouleChangeoverMinutes).startsAt
          : finalesSplit && m.phase === "troostfinale"
            ? finalesSplit.troostfinale.startsAt
            : finalesSplit && m.phase === "grote_finale"
              ? finalesSplit.groteFinale.startsAt
              : windows.find((w) => w.status === `finale_ronde_${m.roundNumber}`)?.startsAt ?? null;
      const subtitle = startsAt ? `Baan ${m.courtNumber} · ${fmtTime(startsAt)}` : `Baan ${m.courtNumber}`;

      // Score follows the title's "A vs B" order; flipping it to the team's
      // side made "De Setro's vs Dos Guzmanos 3-6" read as a Dos Guzmanos win.
      const score = `${m.scoreA}-${m.scoreB}`;
      let accent: MatchVideoRow["accent"] = null;
      if (perspectiveTeamId) {
        const isTeamA = m.teamAId === perspectiveTeamId;
        const myScore = isTeamA ? m.scoreA : m.scoreB;
        const oppScore = isTeamA ? m.scoreB : m.scoreA;
        accent = myScore > oppScore ? "win" : myScore < oppScore ? "loss" : "draw";
      }

      return {
        id: m.id,
        videoUrl: m.videoUrl || null,
        eyebrow,
        title: `${teamAName} vs ${teamBName}`,
        subtitle,
        score,
        accent,
      };
    });
}
