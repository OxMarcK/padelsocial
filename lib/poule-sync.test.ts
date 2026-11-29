import { describe, expect, it } from "vitest";
import { generatePouleSchedule } from "./poule-scheduler";
import { pouleMatchesInSync } from "./poule-sync";
import type { Match } from "./types";

const poules = ["A", "B", "C", "D"].map((label) => ({
  label,
  teamIds: [1, 2, 3, 4].map((i) => `${label}${i}`),
}));

function stored(courts: number): Match[] {
  return generatePouleSchedule(poules, courts).matches.map((sm, i) => ({
    id: `m${i}`,
    eventId: "e",
    phase: "poule",
    roundNumber: sm.round,
    courtNumber: sm.court,
    label: "",
    teamAId: sm.teamAId,
    teamBId: sm.teamBId,
    scoreA: null,
    scoreB: null,
    videoUrl: null,
  }));
}

describe("pouleMatchesInSync", () => {
  const live = generatePouleSchedule(poules, 5).matches;

  it("accepts the stored set generated with the same banen", () => {
    expect(pouleMatchesInSync(stored(5), live)).toBe(true);
  });

  it("flags a set generated with another number of banen (baan 1-4 vs 2-5)", () => {
    expect(pouleMatchesInSync(stored(4), live)).toBe(false);
  });

  it("flags a doubled set (two Genereer clicks)", () => {
    expect(pouleMatchesInSync([...stored(5), ...stored(5)], live)).toBe(false);
  });

  it("ignores team order within a pairing", () => {
    const swapped = stored(5).map((m) => ({ ...m, teamAId: m.teamBId, teamBId: m.teamAId }));
    expect(pouleMatchesInSync(swapped, live)).toBe(true);
  });
});
