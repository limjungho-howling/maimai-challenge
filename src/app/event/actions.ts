"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getIsSiteAdmin } from "@/lib/auth/admin-session";
import {
  EVENT_GOALS,
  EVENT_SONGS_PER_TEAM,
  EVENT_TEAM_NAME_MAX_LENGTH,
  parseKstDateTimeLocal,
} from "@/lib/event/scoring";
import { createSupabaseServiceClient } from "@/lib/supabase/server";

// Failures are returned, not thrown: production builds hide the message of an
// error thrown from a Server Function, and the admin needs to read it.
export interface EventActionResult {
  ok: boolean;
  message?: string;
}

const FORBIDDEN: EventActionResult = {
  ok: false,
  message: "관리자만 변경할 수 있습니다.",
};
const INVALID: EventActionResult = {
  ok: false,
  message: "입력 값이 올바르지 않습니다.",
};
const FAILED: EventActionResult = {
  ok: false,
  message: "저장하지 못했습니다. 잠시 후 다시 시도해 주세요.",
};

const achievementInputSchema = z.object({
  teamSongId: z.uuid(),
  memberId: z.uuid(),
  goal: z.enum(EVENT_GOALS),
  /** datetime-local value read as KST; null removes the check. */
  achievedAtLocal: z.string().max(16).nullable(),
});

export async function setEventAchievement(
  input: unknown,
): Promise<EventActionResult> {
  if (!(await getIsSiteAdmin())) {
    return FORBIDDEN;
  }

  const parsed = achievementInputSchema.safeParse(input);
  if (!parsed.success) {
    return INVALID;
  }

  const { teamSongId, memberId, goal, achievedAtLocal } = parsed.data;
  const supabase = createSupabaseServiceClient();

  if (achievedAtLocal === null) {
    const { error } = await supabase
      .from("event_achievements")
      .delete()
      .eq("team_song_id", teamSongId)
      .eq("member_id", memberId)
      .eq("goal", goal);

    if (error) {
      console.error(error);
      return FAILED;
    }

    revalidatePath("/event");
    return { ok: true };
  }

  const achievedAt = parseKstDateTimeLocal(achievedAtLocal);
  if (!achievedAt) {
    return { ok: false, message: "달성 일시가 올바르지 않습니다." };
  }
  if (Date.parse(achievedAt) > Date.now()) {
    return { ok: false, message: "달성 일시는 미래일 수 없습니다." };
  }

  // The schema cannot express "member belongs to the song's team".
  const [{ data: song }, { data: member }] = await Promise.all([
    supabase
      .from("event_team_songs")
      .select("team_id")
      .eq("id", teamSongId)
      .maybeSingle(),
    supabase.from("event_members").select("team_id").eq("id", memberId).maybeSingle(),
  ]);

  if (!song || !member || song.team_id !== member.team_id) {
    return { ok: false, message: "해당 팀의 과제곡과 팀원이 아닙니다." };
  }

  const { error } = await supabase.from("event_achievements").upsert(
    {
      team_song_id: teamSongId,
      member_id: memberId,
      goal,
      achieved_at: achievedAt,
    },
    { onConflict: "team_song_id,member_id,goal" },
  );

  if (error) {
    console.error(error);
    return FAILED;
  }

  revalidatePath("/event");
  return { ok: true };
}

const slotSchema = z.object({
  teamId: z.uuid(),
  slot: z.number().int().min(1).max(EVENT_SONGS_PER_TEAM),
});

const assignInputSchema = slotSchema.extend({ chartId: z.uuid() });

/**
 * Puts a chart in a team's slot. Replacing a song drops the old row, and with
 * it every achievement checked against the old song.
 */
export async function assignEventSong(input: unknown): Promise<EventActionResult> {
  if (!(await getIsSiteAdmin())) {
    return FORBIDDEN;
  }

  const parsed = assignInputSchema.safeParse(input);
  if (!parsed.success) {
    return INVALID;
  }

  const { teamId, slot, chartId } = parsed.data;
  const supabase = createSupabaseServiceClient();

  const { data: existing, error: existingError } = await supabase
    .from("event_team_songs")
    .select("slot, chart_id")
    .eq("team_id", teamId);

  if (existingError) {
    console.error(existingError);
    return FAILED;
  }

  const current = (existing ?? []).find((row) => row.slot === slot);
  if (current?.chart_id === chartId) {
    return { ok: true };
  }

  // Checked up front so a duplicate is refused before the old song is removed.
  if ((existing ?? []).some((row) => row.chart_id === chartId)) {
    return { ok: false, message: "이 팀의 다른 슬롯에 이미 등록된 곡입니다." };
  }

  const { data: chart } = await supabase
    .from("song_charts")
    .select("id")
    .eq("id", chartId)
    .maybeSingle();

  if (!chart) {
    return { ok: false, message: "카탈로그에 없는 곡입니다." };
  }

  if (current) {
    const { error } = await supabase
      .from("event_team_songs")
      .delete()
      .eq("team_id", teamId)
      .eq("slot", slot);

    if (error) {
      console.error(error);
      return FAILED;
    }
  }

  const { error } = await supabase
    .from("event_team_songs")
    .insert({ team_id: teamId, slot, chart_id: chartId });

  if (error) {
    console.error(error);
    return FAILED;
  }

  revalidatePath("/event");
  return { ok: true };
}

export async function clearEventSong(input: unknown): Promise<EventActionResult> {
  if (!(await getIsSiteAdmin())) {
    return FORBIDDEN;
  }

  const parsed = slotSchema.safeParse(input);
  if (!parsed.success) {
    return INVALID;
  }

  const { error } = await createSupabaseServiceClient()
    .from("event_team_songs")
    .delete()
    .eq("team_id", parsed.data.teamId)
    .eq("slot", parsed.data.slot);

  if (error) {
    console.error(error);
    return FAILED;
  }

  revalidatePath("/event");
  return { ok: true };
}

const teamNameInputSchema = z.object({
  teamId: z.uuid(),
  name: z.string().max(200),
});

/** Sets a team's display name. A blank name restores the "<number>팀" default. */
export async function setEventTeamName(input: unknown): Promise<EventActionResult> {
  if (!(await getIsSiteAdmin())) {
    return FORBIDDEN;
  }

  const parsed = teamNameInputSchema.safeParse(input);
  if (!parsed.success) {
    return INVALID;
  }

  const name = parsed.data.name.trim().replace(/\s+/g, " ");
  // Counted in code points, the same way Postgres char_length does.
  if ([...name].length > EVENT_TEAM_NAME_MAX_LENGTH) {
    return {
      ok: false,
      message: `팀명은 ${EVENT_TEAM_NAME_MAX_LENGTH}자 이내로 입력해 주세요.`,
    };
  }

  const { data, error } = await createSupabaseServiceClient()
    .from("event_teams")
    .update({ name: name || null })
    .eq("id", parsed.data.teamId)
    .select("id");

  if (error) {
    console.error(error);
    return FAILED;
  }
  if (!data || data.length === 0) {
    return { ok: false, message: "팀을 찾을 수 없습니다." };
  }

  revalidatePath("/event");
  revalidatePath("/event/rules");
  return { ok: true };
}
