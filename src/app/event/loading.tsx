import { EventHeader } from "@/components/event/event-header";

export default function EventLoading() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,#123042,transparent_34rem),linear-gradient(135deg,#080b12,#111827_52%,#13151b)] px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-7">
        <EventHeader active="status" />
        <div
          aria-busy="true"
          aria-label="이벤트 현황을 불러오는 중"
          className="flex flex-col gap-5"
        >
          <div className="h-72 animate-pulse rounded-lg border border-white/10 bg-white/[0.045]" />
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="h-96 animate-pulse rounded-lg border border-white/10 bg-white/[0.045]" />
            <div className="h-96 animate-pulse rounded-lg border border-white/10 bg-white/[0.045]" />
          </div>
        </div>
      </div>
    </main>
  );
}
