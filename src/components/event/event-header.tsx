import Link from "next/link";

const NAV_LINK_CLASS = "rounded-md px-3 py-2 text-sm text-slate-200 hover:bg-white/10";

const TABS = [
  { key: "status", href: "/event", label: "현황" },
  { key: "rules", href: "/event/rules", label: "규칙 · FAQ" },
] as const;

export type EventTab = (typeof TABS)[number]["key"];

export const EVENT_PERIOD_LABEL = "2026.12.14(월) ~ 2027.01.22(금)";

export function EventHeader({ active }: { active: EventTab }) {
  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <p className="text-sm font-medium text-cyan-200">maimaiDX International</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-normal text-white">
            E팀 팀내 이벤트
          </h1>
          <p className="mt-2 text-sm text-slate-300">{EVENT_PERIOD_LABEL}</p>
        </div>
        <nav className="flex flex-wrap items-center gap-2">
          <Link className={NAV_LINK_CLASS} href="/">
            곡 랭킹
          </Link>
          <Link className={NAV_LINK_CLASS} href="/players">
            유저 순위
          </Link>
          <Link className={NAV_LINK_CLASS} href="/weekly">
            주간 랭킹
          </Link>
          <Link className={NAV_LINK_CLASS} href="/random">
            랜덤 선곡
          </Link>
          <Link
            className="rounded-md bg-cyan-300 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-200"
            href="/dashboard"
          >
            대시보드
          </Link>
        </nav>
      </header>

      <nav aria-label="이벤트 메뉴" className="flex gap-2">
        {TABS.map((tab) => (
          <Link
            aria-current={tab.key === active ? "page" : undefined}
            className={
              tab.key === active
                ? "rounded-md border border-cyan-300/60 bg-cyan-300/10 px-4 py-2 text-sm font-semibold text-cyan-100"
                : "rounded-md border border-white/10 px-4 py-2 text-sm text-slate-200 hover:bg-white/10"
            }
            href={tab.href}
            key={tab.key}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function EventMemberName({
  member,
}: {
  member: { name: string; nickname: string | null };
}) {
  return (
    <span className="whitespace-nowrap">
      <span className="font-medium text-white">{member.name}</span>
      {member.nickname ? (
        <span className="ml-1 text-slate-400">({member.nickname})</span>
      ) : null}
    </span>
  );
}
