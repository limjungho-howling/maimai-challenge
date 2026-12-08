import { describe, expect, it } from "vitest";

import {
  eventTeamLabel,
  parseKstDateTimeLocal,
  rankTeams,
  scoreAchievements,
  toKstDateTimeLocal,
  type EventAchievement,
} from "@/lib/event/scoring";

function achievement(
  goal: EventAchievement["goal"],
  achievedAt: string,
  overrides: Partial<EventAchievement> = {},
): EventAchievement {
  return {
    teamSongId: "song-1",
    memberId: "member-1",
    goal,
    achievedAt,
    ...overrides,
  };
}

describe("event scoring", () => {
  it("scores SSS+ as 1 and FC+ / FSDX as 2 each", () => {
    const result = scoreAchievements([
      achievement("sss_plus", "2026-12-14T10:00:00+09:00"),
      achievement("fc_plus", "2026-12-15T10:00:00+09:00"),
      achievement("fsdx", "2026-12-16T10:00:00+09:00"),
    ]);

    expect(result.score).toBe(5);
  });

  it("gives a song 10 points when both members clear every goal", () => {
    const goals = ["sss_plus", "fc_plus", "fsdx"] as const;
    const result = scoreAchievements(
      ["member-1", "member-2"].flatMap((memberId) =>
        goals.map((goal) =>
          achievement(goal, "2026-12-14T10:00:00+09:00", { memberId }),
        ),
      ),
    );

    expect(result.score).toBe(10);
  });

  it("reports the latest achievement as the time the score was reached", () => {
    const result = scoreAchievements([
      achievement("fc_plus", "2026-12-20T10:00:00+09:00"),
      achievement("sss_plus", "2026-12-14T10:00:00+09:00"),
    ]);

    expect(result.reachedAt).toBe("2026-12-20T10:00:00+09:00");
  });

  it("compares instants, not strings, across time zone offsets", () => {
    const result = scoreAchievements([
      achievement("fc_plus", "2026-12-20T02:00:00+00:00"),
      achievement("sss_plus", "2026-12-20T10:30:00+09:00"),
    ]);

    // 02:00 UTC is 11:00 KST, later than 10:30 KST.
    expect(result.reachedAt).toBe("2026-12-20T02:00:00+00:00");
  });

  it("has no score and no reached time without achievements", () => {
    expect(scoreAchievements([])).toEqual({ score: 0, reachedAt: null });
  });
});

describe("event ranking", () => {
  it("orders teams by score, highest first", () => {
    const ranked = rankTeams([
      { teamNumber: 1, score: 3, reachedAt: "2026-12-14T10:00:00+09:00" },
      { teamNumber: 2, score: 7, reachedAt: "2026-12-20T10:00:00+09:00" },
    ]);

    expect(ranked.map((team) => [team.teamNumber, team.rank])).toEqual([
      [2, 1],
      [1, 2],
    ]);
  });

  it("ranks the team that reached a tied score first above the other", () => {
    const ranked = rankTeams([
      { teamNumber: 1, score: 5, reachedAt: "2026-12-20T10:00:00+09:00" },
      { teamNumber: 2, score: 5, reachedAt: "2026-12-15T10:00:00+09:00" },
    ]);

    expect(ranked.map((team) => [team.teamNumber, team.rank])).toEqual([
      [2, 1],
      [1, 2],
    ]);
  });

  it("shares a rank when score and reached time are both equal", () => {
    const ranked = rankTeams([
      { teamNumber: 3, score: 5, reachedAt: "2026-12-15T10:00:00+09:00" },
      { teamNumber: 1, score: 5, reachedAt: "2026-12-15T10:00:00+09:00" },
      { teamNumber: 2, score: 1, reachedAt: "2026-12-14T10:00:00+09:00" },
    ]);

    expect(ranked.map((team) => [team.teamNumber, team.rank])).toEqual([
      [1, 1],
      [3, 1],
      [2, 3],
    ]);
  });

  it("puts every scoreless team in the same last rank, by team number", () => {
    const ranked = rankTeams([
      { teamNumber: 3, score: 0, reachedAt: null },
      { teamNumber: 1, score: 0, reachedAt: null },
      { teamNumber: 2, score: 2, reachedAt: "2026-12-14T10:00:00+09:00" },
    ]);

    expect(ranked.map((team) => [team.teamNumber, team.rank])).toEqual([
      [2, 1],
      [1, 2],
      [3, 2],
    ]);
  });
});

describe("team label", () => {
  it("uses the custom name, or the team number without one", () => {
    expect(eventTeamLabel({ name: "불꽃", teamNumber: 3 })).toBe("불꽃");
    expect(eventTeamLabel({ name: null, teamNumber: 3 })).toBe("3팀");
  });
});

describe("KST datetime-local conversion", () => {
  it("reads a datetime-local value as KST", () => {
    expect(parseKstDateTimeLocal("2026-12-14T21:30")).toBe(
      "2026-12-14T21:30:00+09:00",
    );
  });

  it("rejects malformed or impossible values", () => {
    expect(parseKstDateTimeLocal("2026-12-14 21:30")).toBeNull();
    expect(parseKstDateTimeLocal("2026-13-40T21:30")).toBeNull();
    expect(parseKstDateTimeLocal("")).toBeNull();
  });

  it("formats an instant as a KST datetime-local value", () => {
    expect(toKstDateTimeLocal(new Date("2026-12-14T12:30:45Z"))).toBe(
      "2026-12-14T21:30",
    );
  });
});
