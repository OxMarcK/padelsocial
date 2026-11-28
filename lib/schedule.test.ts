import { describe, expect, it } from "vitest";
import { computeSchedule, finalesSubWindows, fmtCountdown, fmtTime, phaseIndicatorData } from "./schedule";
import type { PadelEvent } from "./types";

describe("fmtCountdown", () => {
  it("shows m:ss under an hour", () => {
    expect(fmtCountdown(0)).toBe("0:00");
    expect(fmtCountdown(-5000)).toBe("0:00");
    expect(fmtCountdown((19 * 60 + 7) * 1000)).toBe("19:07");
  });

  it("shows h:mm:ss under a day", () => {
    expect(fmtCountdown((2 * 3600 + 5 * 60 + 9) * 1000)).toBe("2:05:09");
  });

  it("shows days and hours beyond a day", () => {
    expect(fmtCountdown((4 * 86_400 + 24) * 1000)).toBe("4d 0u");
    expect(fmtCountdown((1 * 86_400 + 3 * 3600 + 59 * 60) * 1000)).toBe("1d 3u");
  });
});

describe("troostfinale en finale na elkaar", () => {
  const event = (pauzeBetweenFinalesMinutes: number | null): PadelEvent => ({
    id: "e1",
    slug: "november",
    name: "Toernooi #3",
    date: "2026-11-29",
    startTime: "10:00",
    location: "Padelclub Rotterdam",
    courts: 5,
    coverUrl: null,
    status: "finale_ronde_3",
    points: { win: 3, draw: 1, loss: 0 },
    schedule: {
      pouleChangeoverMinutes: 5,
      pauzeAfterPoulefaseMinutes: 15,
      pauzeAfterKwartfinaleMinutes: 5,
      pauzeAfterHalveFinaleMinutes: 5,
      pauzeBetweenFinalesMinutes,
    },
    currentPouleRound: 6,
    hidden: false,
    createdAt: "2026-11-01T00:00:00Z",
  });
  const times = (e: PadelEvent) =>
    computeSchedule(e, 6).map((w) => `${w.status} ${fmtTime(w.startsAt)}${w.endsAt ? `-${fmtTime(w.endsAt)}` : ""}`);

  it("klopt met het schema van toernooi #3", () => {
    expect(times(event(5))).toEqual([
      "draft 09:30-10:00",
      "poulefase 10:00-12:25",
      "pauze_1 12:25-12:40",
      "finale_ronde_1 12:40-13:00",
      "pauze_2 13:00-13:05",
      "finale_ronde_2 13:05-13:25",
      "pauze_3 13:25-13:30",
      "finale_ronde_3 13:30-14:15",
      "prijsuitreiking 14:15",
      "finished 14:15",
    ]);
    const split = finalesSubWindows(event(5), computeSchedule(event(5), 6))!;
    expect(`${fmtTime(split.troostfinale.startsAt)}-${fmtTime(split.troostfinale.endsAt)}`).toBe("13:30-13:50");
    expect(`${fmtTime(split.groteFinale.startsAt)}-${fmtTime(split.groteFinale.endsAt)}`).toBe("13:55-14:15");
  });

  it("blijft tegelijk zonder instelling", () => {
    expect(times(event(null))).toContain("finale_ronde_3 13:30-13:50");
    expect(finalesSubWindows(event(null), computeSchedule(event(null), 6))).toBeNull();
  });

  it("telt af naar de wedstrijd die nu speelt", () => {
    const during = phaseIndicatorData(event(5), 6, new Date("2026-11-29T12:40:00Z")); // 13:40 in Rotterdam
    expect(during.subLabel).toBe("troostfinale");
    expect(during.timeWindowText).toBe("tot 13:50");
    expect(during.nextLine).toBe("Daarna de grote finale, om 13:55.");
    const later = phaseIndicatorData(event(5), 6, new Date("2026-11-29T13:00:00Z")); // 14:00
    expect(later.subLabel).toBe("grote finale");
    expect(later.timeWindowText).toBe("tot 14:15");
  });
});
