import { EventHeader } from "@/components/event/event-header";
import { EventRankingTable } from "@/components/event/event-ranking-table";
import { EventTeamCard } from "@/components/event/event-team-card";
import { getIsSiteAdmin } from "@/lib/auth/admin-session";
import { getEventData } from "@/lib/data/event";
import { EVENT_GOAL_LABELS, EVENT_GOAL_POINTS, EVENT_GOALS } from "@/lib/event/scoring";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "E팀 팀내 이벤트 | maimai Challenge",
};

export default async function EventPage() {
  const [{ teams, isAvailable }, isAdmin] = await Promise.all([
    getEventData(),
    getIsSiteAdmin(),
  ]);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,#123042,transparent_34rem),linear-gradient(135deg,#080b12,#111827_52%,#13151b)] px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-7">
        <EventHeader active="status" />

        {teams.length === 0 ? (
          <section className="rounded-lg border border-white/10 bg-white/[0.045] px-4 py-16 text-center text-sm text-slate-300">
            {isAvailable
              ? "등록된 팀이 없습니다."
              : "이벤트 현황을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요."}
          </section>
        ) : (
          <>
            <section className="flex flex-col gap-3">
              <div>
                <h2 className="text-xl font-semibold text-white">총점 랭킹</h2>
                <p className="mt-1 text-sm text-slate-400">
                  동점이면 그 점수에 먼저 도달한 팀이 상위입니다.
                </p>
              </div>
              <EventRankingTable teams={teams} />
            </section>

            <section className="flex flex-col gap-3">
              <div>
                <h2 className="text-xl font-semibold text-white">달성 현황</h2>
                <p className="mt-1 text-sm text-slate-400">
                  {EVENT_GOALS.map(
                    (goal) => `${EVENT_GOAL_LABELS[goal]} ${EVENT_GOAL_POINTS[goal]}점`,
                  ).join(" / ")}
                  {" · 팀원 개인별 획득"}
                  {isAdmin ? " · 관리자 모드 : 칸을 눌러 달성을 체크합니다." : ""}
                </p>
              </div>
              <div className="grid items-start gap-5 lg:grid-cols-2">
                {teams.map((team) => (
                  <EventTeamCard isAdmin={isAdmin} key={team.id} team={team} />
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
