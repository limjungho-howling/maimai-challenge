export const EVENT_GOALS = ["sss_plus", "fc_plus", "fsdx"] as const;

export type EventGoal = (typeof EVENT_GOALS)[number];

export const EVENT_GOAL_POINTS: Record<EventGoal, number> = {
  sss_plus: 1,
  fc_plus: 2,
  fsdx: 2,
};

export const EVENT_GOAL_LABELS: Record<EventGoal, string> = {
  sss_plus: "SSS+",
  fc_plus: "FC+",
  fsdx: "FDX",
};

export const EVENT_SONGS_PER_TEAM = 5;
export const EVENT_TEAM_NAME_MAX_LENGTH = 40;

/** A team without a custom name is shown by its number. */
export function eventTeamLabel(team: { name: string | null; teamNumber: number }): string {
  return team.name ?? `${team.teamNumber}팀`;
}

export const EVENT_MEMBERS_PER_TEAM = 2;
export const EVENT_MAX_POINTS_PER_MEMBER_SONG = EVENT_GOALS.reduce(
  (sum, goal) => sum + EVENT_GOAL_POINTS[goal],
  0,
);
export const EVENT_MAX_POINTS_PER_SONG =
  EVENT_MAX_POINTS_PER_MEMBER_SONG * EVENT_MEMBERS_PER_TEAM;
export const EVENT_MAX_POINTS_PER_TEAM =
  EVENT_MAX_POINTS_PER_SONG * EVENT_SONGS_PER_TEAM;

export function isEventGoal(value: unknown): value is EventGoal {
  return EVENT_GOALS.includes(value as EventGoal);
}

export interface EventAchievement {
  teamSongId: string;
  memberId: string;
  goal: EventGoal;
  /** ISO timestamp of the play, as entered by the admin. */
  achievedAt: string;
}

export interface EventScore {
  score: number;
  /**
   * When the current score was reached. Scores only ever go up, so this is the
   * latest achievement, and it is what breaks ties between equal scores.
   */
  reachedAt: string | null;
}

export function scoreAchievements(achievements: EventAchievement[]): EventScore {
  let score = 0;
  let reachedAt: string | null = null;
  let reachedAtMs = Number.NEGATIVE_INFINITY;

  for (const achievement of achievements) {
    score += EVENT_GOAL_POINTS[achievement.goal];

    const achievedAtMs = Date.parse(achievement.achievedAt);
    if (achievedAtMs > reachedAtMs) {
      reachedAtMs = achievedAtMs;
      reachedAt = achievement.achievedAt;
    }
  }

  return { score, reachedAt };
}

export interface RankableTeam extends EventScore {
  teamNumber: number;
}

/**
 * Higher score first; equal scores go to whoever got there first. Teams that
 * match on both share a rank (every scoreless team does), listed by number.
 */
export function rankTeams<T extends RankableTeam>(
  teams: T[],
): Array<T & { rank: number }> {
  const sorted = [...teams].sort(
    (a, b) =>
      b.score - a.score ||
      reachedAtMs(a) - reachedAtMs(b) ||
      a.teamNumber - b.teamNumber,
  );

  const ranked: Array<T & { rank: number }> = [];

  sorted.forEach((team, index) => {
    const previous = ranked[index - 1];
    const isTied =
      previous !== undefined &&
      previous.score === team.score &&
      reachedAtMs(previous) === reachedAtMs(team);

    ranked.push({ ...team, rank: isTied ? previous.rank : index + 1 });
  });

  return ranked;
}

function reachedAtMs(team: RankableTeam): number {
  return team.reachedAt === null ? 0 : Date.parse(team.reachedAt);
}

const KST_OFFSET = "+09:00";
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DATETIME_LOCAL_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

/**
 * `<input type="datetime-local">` carries no zone. The event runs in Korea, so
 * the value is always read as KST regardless of the admin's browser zone.
 */
export function parseKstDateTimeLocal(value: string): string | null {
  if (!DATETIME_LOCAL_PATTERN.test(value)) {
    return null;
  }

  const iso = `${value}:00${KST_OFFSET}`;
  const parsed = new Date(iso);

  // Date.parse rolls impossible dates over (Feb 30 -> Mar 2) or yields NaN, so
  // only a value that survives a round trip is accepted.
  if (Number.isNaN(parsed.getTime()) || toKstDateTimeLocal(parsed) !== value) {
    return null;
  }

  return iso;
}

export function toKstDateTimeLocal(date: Date): string {
  return new Date(date.getTime() + KST_OFFSET_MS).toISOString().slice(0, 16);
}
