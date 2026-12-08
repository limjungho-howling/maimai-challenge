import { EventHeader } from "@/components/event/event-header";

export default function EventRulesLoading() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,#123042,transparent_34rem),linear-gradient(135deg,#080b12,#111827_52%,#13151b)] px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-4xl flex-col gap-7">
        <EventHeader active="rules" />
        <div
          aria-busy="true"
          aria-label="이벤트 규칙을 불러오는 중"
          className="h-96 animate-pulse rounded-lg border border-white/10 bg-white/[0.045]"
        />
      </div>
    </main>
  );
}
