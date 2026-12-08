import { describe, expect, it } from "vitest";

import { buildEventTeams, type EventRows } from "@/lib/data/event";

const chart = {
  chartId: "chart-1",
  title: "Song",
  jacketUrl: null,
  kind: "DX",
  difficulty: 3,
  level: "13+",
  versionName: "PRiSM",
};

function rows(overrides: Partial<EventRows> = {}): EventRows {
  return {
    teams: [
      { id: "team-2", teamNumber: 2, name: "긴 팀명" },
      { id: "team-1", teamNumber: 1, name: null },
    ],
    members: [
      { id: "m-1b", teamId: "team-1", position: 2, name: "B", nickname: null },
      { id: "m-1a", teamId: "team-1", position: 1, name: "A", nickname: "Ｅ．Ａ" },
      { id: "m-2a", teamId: "team-2", position: 1, name: "C", nickname: null },
      { id: "m-2b", teamId: "team-2", position: 2, name: "D", nickname: null },
    ],
    songs: [{ id: "song-1", teamId: "team-1", slot: 3, chartId: "chart-1" }],
    achievements: [],
    charts: [chart],
    ...overrides,
  };
}

describe("buildEventTeams", () => {
  it("orders teams by number and members by position", () => {
    const teams = buildEventTeams(rows());

    expect(teams.map((team) => team.teamNumber)).toEqual([1, 2]);
    expect(teams[0].members.map((member) => member.name)).toEqual(["A", "B"]);
    expect(teams.map((team) => team.name)).toEqual([null, "긴 팀명"]);
  });

  it("places a song in its slot and leaves the other four empty", () => {
    const [team] = buildEventTeams(rows());

    expect(team.slots).toHaveLength(5);
    expect(team.slots[2]?.chart).toEqual(chart);
    expect(team.slots.filter((slot) => slot === null)).toHaveLength(4);
  });

  it("totals achievements per song and per team, and ranks the teams", () => {
    const teams = buildEventTeams(
      rows({
        achievements: [
          {
            teamSongId: "song-1",
            memberId: "m-1a",
            goal: "fc_plus",
            achievedAt: "2026-12-15T10:00:00+09:00",
          },
          {
            teamSongId: "song-1",
            memberId: "m-1b",
            goal: "sss_plus",
            achievedAt: "2026-12-16T10:00:00+09:00",
          },
        ],
      }),
    );

    expect(teams[0]).toMatchObject({
      score: 3,
      rank: 1,
      reachedAt: "2026-12-16T10:00:00+09:00",
    });
    expect(teams[0].slots[2]).toMatchObject({
      score: 3,
      achievedAt: {
        "m-1a": { fc_plus: "2026-12-15T10:00:00+09:00" },
        "m-1b": { sss_plus: "2026-12-16T10:00:00+09:00" },
      },
    });
    expect(teams[1]).toMatchObject({ score: 0, rank: 2, reachedAt: null });
  });

  it("ignores an achievement recorded for a member of another team", () => {
    const [team] = buildEventTeams(
      rows({
        achievements: [
          {
            teamSongId: "song-1",
            memberId: "m-2a",
            goal: "fsdx",
            achievedAt: "2026-12-15T10:00:00+09:00",
          },
        ],
      }),
    );

    expect(team.score).toBe(0);
    expect(team.slots[2]?.achievedAt).toEqual({});
  });
});
