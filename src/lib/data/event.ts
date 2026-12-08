import { createClient } from "@supabase/supabase-js";

import {
  EVENT_SONGS_PER_TEAM,
  isEventGoal,
  rankTeams,
  scoreAchievements,
  type EventAchievement,
  type EventGoal,
} from "@/lib/event/scoring";
import type { RandomPoolChart } from "@/lib/random/pool";
import { getSupabasePublicEnv, hasSupabasePublicEnv } from "@/lib/supabase/env";

export interface EventMember {
  id: string;
  name: string;
  nickname: string | null;
}

export interface EventTeamSong {
  id: string;
  slot: number;
  /** Null only if the chart vanished from the catalog view. */
  chart: RandomPoolChart | null;
  /** memberId -> goal -> achieved-at ISO timestamp. */
  achievedAt: Record<string, Partial<Record<EventGoal, string>>>;
  score: number;
}

export interface EventTeam {
  id: string;
  teamNumber: number;
  /** Custom name set by the admin; null shows as "<number>팀". */
  name: string | null;
  members: EventMember[];
  /** Always EVENT_SONGS_PER_TEAM long; null is a slot with no song yet. */
  slots: Array<EventTeamSong | null>;
  score: number;
  reachedAt: string | null;
  rank: number;
}

export interface EventRows {
  teams: Array<{ id: string; teamNumber: number; name: string | null }>;
  members: Array<EventMember & { teamId: string; position: number }>;
  songs: Array<{ id: string; teamId: string; slot: number; chartId: string }>;
  achievements: EventAchievement[];
  charts: RandomPoolChart[];
}

/** Assembles the flat table rows into ranked teams, ordered by team number. */
export function buildEventTeams(rows: EventRows): EventTeam[] {
  const chartById = new Map(rows.charts.map((chart) => [chart.chartId, chart]));

  const achievementsBySong = new Map<string, EventAchievement[]>();
  for (const achievement of rows.achievements) {
    const list = achievementsBySong.get(achievement.teamSongId) ?? [];
    list.push(achievement);
    achievementsBySong.set(achievement.teamSongId, list);
  }

  const teams = rows.teams.map((team) => {
    const members = rows.members
      .filter((member) => member.teamId === team.id)
      .sort((a, b) => a.position - b.position)
      .map(({ id, name, nickname }) => ({ id, name, nickname }));
    const memberIds = new Set(members.map((member) => member.id));

    const slots: Array<EventTeamSong | null> = Array.from(
      { length: EVENT_SONGS_PER_TEAM },
      () => null,
    );
    const teamAchievements: EventAchievement[] = [];

    for (const song of rows.songs) {
      if (song.teamId !== team.id || song.slot < 1 || song.slot > slots.length) {
        continue;
      }

      // An achievement by someone outside the team can never count.
      const songAchievements = (achievementsBySong.get(song.id) ?? []).filter(
        (achievement) => memberIds.has(achievement.memberId),
      );
      teamAchievements.push(...songAchievements);

      const achievedAt: EventTeamSong["achievedAt"] = {};
      for (const achievement of songAchievements) {
        achievedAt[achievement.memberId] = {
          ...achievedAt[achievement.memberId],
          [achievement.goal]: achievement.achievedAt,
        };
      }

      slots[song.slot - 1] = {
        id: song.id,
        slot: song.slot,
        chart: chartById.get(song.chartId) ?? null,
        achievedAt,
        score: scoreAchievements(songAchievements).score,
      };
    }

    return {
      id: team.id,
      teamNumber: team.teamNumber,
      name: team.name,
      members,
      slots,
      ...scoreAchievements(teamAchievements),
    };
  });

  return rankTeams(teams).sort((a, b) => a.teamNumber - b.teamNumber);
}

export interface EventData {
  teams: EventTeam[];
  /** False when the event tables could not be read (e.g. not migrated yet). */
  isAvailable: boolean;
}

export async function getEventData(): Promise<EventData> {
  if (!hasSupabasePublicEnv()) {
    return { teams: [], isAvailable: false };
  }

  const supabase = createReadClient();
  const [teams, members, songs, achievements] = await Promise.all([
    supabase.from("event_teams").select("id, team_number, name"),
    supabase.from("event_members").select("id, team_id, position, name, nickname"),
    supabase.from("event_team_songs").select("id, team_id, slot, chart_id"),
    supabase
      .from("event_achievements")
      .select("team_song_id, member_id, goal, achieved_at"),
  ]);

  const failed = [teams, members, songs, achievements].find((result) => result.error);
  if (failed) {
    console.error("Failed to load team event data", failed.error);
    return { teams: [], isAvailable: false };
  }

  const songRows = (songs.data ?? []).map((row) => ({
    id: String(row.id),
    teamId: String(row.team_id),
    slot: Number(row.slot),
    chartId: String(row.chart_id),
  }));

  return {
    isAvailable: true,
    teams: buildEventTeams({
      teams: (teams.data ?? []).map((row) => ({
        id: String(row.id),
        teamNumber: Number(row.team_number),
        name: typeof row.name === "string" && row.name ? row.name : null,
      })),
      members: (members.data ?? []).map((row) => ({
        id: String(row.id),
        teamId: String(row.team_id),
        position: Number(row.position),
        name: String(row.name),
        nickname: typeof row.nickname === "string" ? row.nickname : null,
      })),
      songs: songRows,
      achievements: (achievements.data ?? []).flatMap((row) =>
        isEventGoal(row.goal)
          ? [
              {
                teamSongId: String(row.team_song_id),
                memberId: String(row.member_id),
                goal: row.goal,
                achievedAt: String(row.achieved_at),
              },
            ]
          : [],
      ),
      charts: await loadCharts(
        supabase,
        songRows.map((song) => song.chartId),
      ),
    }),
  };
}

async function loadCharts(
  supabase: ReturnType<typeof createReadClient>,
  chartIds: string[],
): Promise<RandomPoolChart[]> {
  if (chartIds.length === 0) {
    return [];
  }

  // At most 11 teams x 5 songs, well inside a single `in` filter.
  const { data, error } = await supabase
    .from("chart_leaderboard_summary")
    .select("chart_id,title,jacket_url,kind,difficulty,level,version_name")
    .in("chart_id", [...new Set(chartIds)]);

  if (error) {
    console.error("Failed to load team event charts", error);
    return [];
  }

  return (data ?? []).map((row) => ({
    chartId: String(row.chart_id),
    title: String(row.title),
    jacketUrl: typeof row.jacket_url === "string" ? row.jacket_url : null,
    kind: String(row.kind),
    difficulty: Number(row.difficulty),
    level: String(row.level),
    versionName: typeof row.version_name === "string" ? row.version_name : null,
  }));
}

function createReadClient() {
  const { url, anonKey } = getSupabasePublicEnv();
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
