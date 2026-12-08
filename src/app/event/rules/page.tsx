import type { ReactNode } from "react";

import {
  EVENT_PERIOD_LABEL,
  EventHeader,
  EventMemberName,
} from "@/components/event/event-header";
import { getEventData } from "@/lib/data/event";
import {
  EVENT_MAX_POINTS_PER_MEMBER_SONG,
  EVENT_MAX_POINTS_PER_SONG,
  EVENT_MAX_POINTS_PER_TEAM,
  EVENT_MEMBERS_PER_TEAM,
  EVENT_SONGS_PER_TEAM,
} from "@/lib/event/scoring";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "이벤트 규칙 · FAQ | maimai Challenge",
};

const GOAL_ROWS = [
  { name: "SSS+", points: 1 },
  { name: "FULL COMBO+", points: 2 },
  { name: "FULL SYNC DX", points: 2 },
];

const FAQ: Array<{ question: string; answer: string }> = [
  {
    question: "한 곡에서 최대 몇 점까지 받을 수 있나요?",
    answer: `팀원 한 명이 한 곡에서 받을 수 있는 점수는 ${EVENT_MAX_POINTS_PER_MEMBER_SONG}점(SSS+ 1점 + FULL COMBO+ 2점 + FULL SYNC DX 2점)입니다. 2인 합산으로 한 곡에 최대 ${EVENT_MAX_POINTS_PER_SONG}점, 과제곡 ${EVENT_SONGS_PER_TEAM}곡 전체로는 팀당 최대 ${EVENT_MAX_POINTS_PER_TEAM}점입니다.`,
  },
  {
    question: "팀원 한 명만 달성해도 점수가 인정되나요?",
    answer:
      "인정됩니다. 점수는 팀원 개인마다 따로 획득하고, 두 사람의 점수를 더한 값이 팀 점수가 됩니다.",
  },
  {
    question: "FULL SYNC DX 는 같은 팀원 둘이서 달성해야 하나요?",
    answer:
      "아닙니다. 같은 팀원끼리 달성해야 하는 것은 아니며, FDX 마크가 나타난 성과 사진만 제출하면 인정됩니다.",
  },
  {
    question: "SSS+ 와 FC+ / FDX 를 한 번의 플레이로 함께 달성해야 하나요?",
    answer:
      "아닙니다. SSS+ 와 FULL COMBO+ / FULL SYNC DX 는 별도로 달성하여 제출해도 인정됩니다.",
  },
  {
    question: "일본에서 플레이한 성과도 인정되나요?",
    answer: "인정됩니다. 일본 지역에서 플레이한 성과도 제출할 수 있습니다.",
  },
  {
    question: "동점이면 순위는 어떻게 정해지나요?",
    answer:
      "그 점수에 먼저 도달한 팀이 상위 등수입니다. 도달 시각은 팀의 달성 기록 중 가장 마지막 달성 일시를 기준으로 합니다.",
  },
  {
    question: "달성 인증은 어떻게 하나요?",
    answer:
      "달성 결과를 톡방에 업로드하면 관리자가 확인한 뒤 현황에 체크합니다. 달성 일시는 인증된 플레이 시각 기준으로 기록됩니다.",
  },
  {
    question: "달성했는데 현황에 반영되지 않았어요.",
    answer:
      "달성 체크는 관리자가 직접 입력하므로 반영까지 시간이 걸릴 수 있습니다. 톡방에 인증을 올렸는지 먼저 확인해 주세요.",
  },
  {
    question: "과제곡과 상품은 언제 공개되나요?",
    answer:
      "팀별 과제곡 5곡은 한꺼번에 공개될 예정이며, 공개되면 현황 탭의 각 팀 카드에 표시됩니다. 상품은 추후 공개됩니다.",
  },
];

export default async function EventRulesPage() {
  const { teams } = await getEventData();

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,#123042,transparent_34rem),linear-gradient(135deg,#080b12,#111827_52%,#13151b)] px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-4xl flex-col gap-7">
        <EventHeader active="rules" />

        <RuleSection title="이벤트 기간">
          <p>{EVENT_PERIOD_LABEL}</p>
        </RuleSection>

        <RuleSection title="1. 팀 구성">
          <p>참가를 희망하는 팀원을 {EVENT_MEMBERS_PER_TEAM}인 1팀으로 구성합니다.</p>
        </RuleSection>

        <RuleSection title="2. 과제곡과 점수">
          <p>
            각 팀은 팀별 과제곡 {EVENT_SONGS_PER_TEAM}곡을 받아 목표 달성에 따라 점수를
            획득합니다. 과제곡 {EVENT_SONGS_PER_TEAM}곡은 추후 공개됩니다.
          </p>
          <table className="mt-3 w-full max-w-xs text-left text-sm">
            <thead className="text-xs uppercase text-slate-400">
              <tr className="border-b border-white/10">
                <th className="py-2 font-semibold">목표</th>
                <th className="py-2 font-semibold">점수</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {GOAL_ROWS.map((row) => (
                <tr key={row.name}>
                  <td className="py-2 text-white">{row.name}</td>
                  <td className="py-2 font-mono text-cyan-100">{row.points}점</td>
                </tr>
              ))}
            </tbody>
          </table>
        </RuleSection>

        <RuleSection title="3. 개인별 획득">
          <p>
            점수는 팀원 개인마다 획득하며, {EVENT_MEMBERS_PER_TEAM}인 합산으로 한 곡에
            최대 {EVENT_MAX_POINTS_PER_SONG}점을 획득할 수 있습니다.
          </p>
        </RuleSection>

        <RuleSection title="4. 순위와 상품">
          <p>점수 합산 랭킹으로 상품을 지급합니다. 상품은 추후 공개됩니다.</p>
          <p className="mt-2">동점 시 먼저 그 점수를 달성한 팀이 상위 등수입니다.</p>
        </RuleSection>

        <RuleSection title="5. 인증 방법">
          <p>달성 결과를 톡방에 업로드합니다. 관리자가 확인 후 현황에 반영합니다.</p>
        </RuleSection>

        <RuleSection title="6. 팀 구성 명단">
          {teams.length === 0 ? (
            <p className="text-slate-400">명단을 불러오지 못했습니다.</p>
          ) : (
            <ol className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
              {teams.map((team) => (
                <li className="flex gap-2" key={team.id}>
                  <span className="w-10 shrink-0 font-mono text-cyan-100">
                    {team.teamNumber}팀
                  </span>
                  <div className="min-w-0 flex-1">
                    {team.name ? (
                      <p className="font-medium text-white [overflow-wrap:anywhere]">
                        {team.name}
                      </p>
                    ) : null}
                    <p className="flex flex-wrap gap-x-2">
                      {team.members.map((member, index) => (
                        <span className="flex gap-2" key={member.id}>
                          {index > 0 ? <span className="text-slate-500">/</span> : null}
                          <EventMemberName member={member} />
                        </span>
                      ))}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </RuleSection>

        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold text-white">FAQ</h2>
          <div className="divide-y divide-white/10 overflow-hidden rounded-lg border border-white/10 bg-white/[0.045]">
            {FAQ.map((item) => (
              <details className="group" key={item.question}>
                <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-white hover:bg-white/5">
                  {item.question}
                </summary>
                <p className="px-4 pb-4 text-sm leading-6 text-slate-300">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

function RuleSection({ children, title }: { children: ReactNode; title: string }) {
  return (
    <section className="rounded-lg border border-white/10 bg-white/[0.045] p-4">
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      <div className="mt-2 text-sm leading-6 text-slate-300">{children}</div>
    </section>
  );
}
