import { EventMemberName } from "@/components/event/event-header";
import type { EventTeam } from "@/lib/data/event";
import { EVENT_MAX_POINTS_PER_TEAM, eventTeamLabel } from "@/lib/event/scoring";
import { formatKstDateTime } from "@/lib/time";

const GRID_CLASS =
  "grid grid-cols-[52px_minmax(0,1fr)_96px_150px] items-center gap-3 px-4 max-sm:grid-cols-[44px_minmax(0,1fr)_72px]";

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
        <span>점수</span>
        <span>점수 도달 시각</span>
      </div>
      <ol className="divide-y divide-white/10">
        {ordered.map((team) => (
          <li className={`${GRID_CLASS} min-h-16 py-3`} key={team.id}>
            <span className="font-mono text-lg leading-none text-cyan-100">
              #{team.rank}
            </span>
            {/* Name and members share the one flexible column so a long team
                name wraps instead of squeezing the score. */}
            <div className="min-w-0">
              <a
                className="block text-sm font-semibold leading-snug text-white [overflow-wrap:anywhere] hover:text-cyan-100"
                href={`#team-${team.teamNumber}`}
              >
                {team.name ? (
                  <span className="mr-2 font-mono text-xs font-normal text-cyan-200">
                    {team.teamNumber}팀
                  </span>
                ) : null}
                {eventTeamLabel(team)}
              </a>
              <p className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5 text-sm">
                {team.members.map((member, index) => (
                  <span className="flex gap-2" key={member.id}>
                    {index > 0 ? <span className="text-slate-500">/</span> : null}
                    <EventMemberName member={member} />
                  </span>
                ))}
              </p>
            </div>
            <span className="whitespace-nowrap font-mono text-base text-white">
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
