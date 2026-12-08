import { EventGoalCell } from "@/components/event/event-goal-cell";
import { EventMemberName } from "@/components/event/event-header";
import { EventSongSlotEditor } from "@/components/event/event-song-slot-editor";
import { EventTeamNameEditor } from "@/components/event/event-team-name-editor";
import { RandomChartRow } from "@/components/random/random-chart-row";
import type { EventTeam, EventTeamSong } from "@/lib/data/event";
import {
  EVENT_GOALS,
  EVENT_MAX_POINTS_PER_SONG,
  EVENT_MAX_POINTS_PER_TEAM,
  eventTeamLabel,
} from "@/lib/event/scoring";

export function EventTeamCard({
  isAdmin,
  team,
}: {
  isAdmin: boolean;
  team: EventTeam;
}) {
  return (
    <article
      // No overflow clipping: the admin check popover extends past the card.
      className="min-w-0 rounded-lg border border-white/10 bg-white/[0.045]"
      id={`team-${team.teamNumber}`}
    >
      <div className="flex items-start justify-between gap-4 border-b border-white/10 p-4">
        {/* Takes all the width the score leaves, and wraps: names can be long. */}
        <div className="min-w-0 flex-1">
          {team.name ? (
            <p className="font-mono text-xs text-cyan-200">{team.teamNumber}팀</p>
          ) : null}
          <h3 className="text-lg font-semibold leading-snug text-white [overflow-wrap:anywhere]">
            {eventTeamLabel(team)}
          </h3>
          <p className="mt-1 flex flex-wrap gap-x-2 gap-y-1 text-sm">
            {team.members.map((member, index) => (
              <span className="flex gap-2" key={member.id}>
                {index > 0 ? <span className="text-slate-500">/</span> : null}
                <EventMemberName member={member} />
              </span>
            ))}
          </p>
          {isAdmin ? (
            <EventTeamNameEditor
              name={team.name}
              teamId={team.id}
              teamNumber={team.teamNumber}
            />
          ) : null}
        </div>
        <p className="shrink-0 whitespace-nowrap font-mono text-2xl text-cyan-100">
          {team.score}
          <span className="text-sm text-slate-400"> / {EVENT_MAX_POINTS_PER_TEAM}점</span>
        </p>
      </div>

      <ol className="divide-y divide-white/10">
        {team.slots.map((song, index) => (
          <li key={index}>
            <EventSongSlot
              isAdmin={isAdmin}
              slot={index + 1}
              song={song}
              team={team}
            />
          </li>
        ))}
      </ol>
    </article>
  );
}

function EventSongSlot({
  isAdmin,
  slot,
  song,
  team,
}: {
  isAdmin: boolean;
  slot: number;
  song: EventTeamSong | null;
  team: EventTeam;
}) {
  const editor = isAdmin ? (
    <EventSongSlotEditor
      currentChartId={song?.chart?.chartId ?? null}
      hasAchievements={song !== null && Object.keys(song.achievedAt).length > 0}
      slot={slot}
      teamId={team.id}
      teamNumber={team.teamNumber}
    />
  ) : null;

  if (!song) {
    return (
      <div className="flex items-center justify-between gap-3 px-4 py-4">
        <p className="text-sm text-slate-400">
          <span className="mr-2 font-mono text-slate-500">{slot}</span>
          과제곡 추후 공개
        </p>
        {editor}
      </div>
    );
  }

  return (
    <div>
      {song.chart ? (
        <RandomChartRow
          action={
            <div className="flex shrink-0 items-center gap-3">
              <span className="font-mono text-sm text-cyan-100">
                {song.score}
                <span className="text-xs text-slate-400">
                  {" "}
                  / {EVENT_MAX_POINTS_PER_SONG}
                </span>
              </span>
              {editor}
            </div>
          }
          chart={song.chart}
          leading={<span className="w-3 font-mono text-sm text-slate-500">{slot}</span>}
        />
      ) : (
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <p className="text-sm text-amber-300">
            <span className="mr-2 font-mono text-slate-500">{slot}</span>
            곡 정보를 불러오지 못했습니다.
          </p>
          {editor}
        </div>
      )}

      <div className="flex flex-col gap-2 px-4 pb-4 pl-11">
        {team.members.map((member) => (
          <div
            className="flex flex-wrap items-center justify-between gap-2"
            key={member.id}
          >
            <span className="min-w-0 truncate text-sm text-slate-200">{member.name}</span>
            <span className="flex gap-1.5">
              {EVENT_GOALS.map((goal) => (
                <EventGoalCell
                  achievedAt={song.achievedAt[member.id]?.[goal] ?? null}
                  goal={goal}
                  isAdmin={isAdmin}
                  key={goal}
                  memberId={member.id}
                  memberName={member.name}
                  teamSongId={song.id}
                />
              ))}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
