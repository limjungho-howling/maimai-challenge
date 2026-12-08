import { EventMemberName } from "@/components/event/event-header";
import type { EventTeam } from "@/lib/data/event";
import { EVENT_MAX_POINTS_PER_TEAM } from "@/lib/event/scoring";
import { formatKstDateTime } from "@/lib/time";

const GRID_CLASS =
  "grid grid-cols-[52px_64px_minmax(0,1fr)_96px_minmax(150px,0.6fr)] items-center gap-3 px-4 max-sm:grid-cols-[44px_minmax(0,1fr)_72px]";

/** Expects teams already ranked; lists them by rank, then team number. */
export function EventRankingTable({ teams }: { teams: EventTeam[] }) {
  const ordered = [...teams].sort(
    (a, b) => a.rank - b.rank || a.teamNumber - b.teamNumber,
  );

  return (
    <div className="overflow-hidden rounded-lg border border-white/10 bg-white/[0.045]">
      <div
        className={`${GRID_CLASS} border-b border-white/10 py-3 text-xs font-semibold uppercase text-slate-400 max-sm:hidden`}
      >
        <span>순위</span>
        <span>팀</span>
        <span>팀원</span>
        <span>점수</span>
        <span>점수 도달 시각</span>
      </div>
      <ol className="divide-y divide-white/10">
        {ordered.map((team) => (
          <li className={`${GRID_CLASS} min-h-14 py-3`} key={team.id}>
            <span className="font-mono text-lg leading-none text-cyan-100">
              #{team.rank}
            </span>
            <a
              className="text-sm font-semibold text-white hover:text-cyan-100 max-sm:hidden"
              href={`#team-${team.teamNumber}`}
            >
              {team.teamNumber}팀
            </a>
            <span className="flex min-w-0 flex-wrap gap-x-2 gap-y-0.5 text-sm">
              <a
                className="font-semibold text-white hover:text-cyan-100 sm:hidden"
                href={`#team-${team.teamNumber}`}
              >
                {team.teamNumber}팀
              </a>
              {team.members.map((member, index) => (
                <span className="flex gap-2" key={member.id}>
                  {index > 0 ? <span className="text-slate-500">/</span> : null}
                  <EventMemberName member={member} />
                </span>
              ))}
            </span>
            <span className="font-mono text-base text-white">
              {team.score}
              <span className="text-xs text-slate-400">
                {" "}
                / {EVENT_MAX_POINTS_PER_TEAM}
              </span>
            </span>
            <span className="text-xs text-slate-400 max-sm:hidden">
              {team.reachedAt ? formatKstDateTime(team.reachedAt) : "-"}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
