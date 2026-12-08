"use client";

import { Loader2 } from "lucide-react";
import { useRef, useState, useTransition } from "react";

import { assignEventSong, clearEventSong } from "@/app/event/actions";
import {
  searchRandomPoolCharts,
  type RandomSearchResult,
} from "@/app/random/actions";
import {
  chartAccessibleName,
  RandomChartRow,
} from "@/components/random/random-chart-row";
import type { RandomPoolChart } from "@/lib/random/pool";

const BUTTON_CLASS =
  "h-8 shrink-0 rounded-md border border-cyan-300/60 px-3 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-300/10 disabled:border-white/10 disabled:text-slate-500 disabled:hover:bg-transparent";

export interface EventSongSlotEditorProps {
  currentChartId: string | null;
  /** Replacing or clearing a song deletes the checks made against it. */
  hasAchievements: boolean;
  slot: number;
  teamId: string;
  teamNumber: number;
}

export function EventSongSlotEditor({
  currentChartId,
  hasAchievements,
  slot,
  teamId,
  teamNumber,
}: EventSongSlotEditorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<RandomSearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Only the newest search may touch state; Server Functions resolve out of order.
  const requestIdRef = useRef(0);

  const runSearch = (page: number) => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    startTransition(async () => {
      try {
        const next = await searchRandomPoolCharts({
          q: query,
          level: "",
          version: null,
          difficulty: null,
          page,
        });

        if (requestIdRef.current === requestId) {
          setResult(next);
          setError(null);
        }
      } catch {
        if (requestIdRef.current === requestId) {
          setError("곡을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
        }
      }
    });
  };

  const confirmDiscard = () =>
    !hasAchievements ||
    window.confirm(
      "이 과제곡에 체크된 달성 기록이 함께 삭제됩니다. 계속하시겠습니까?",
    );

  const apply = (action: () => ReturnType<typeof assignEventSong>) => {
    if (!confirmDiscard()) {
      return;
    }

    startTransition(async () => {
      const outcome = await action();

      if (outcome.ok) {
        setIsOpen(false);
        setError(null);
      } else {
        setError(outcome.message ?? "저장하지 못했습니다.");
      }
    });
  };

  const select = (chart: RandomPoolChart) =>
    apply(() => assignEventSong({ teamId, slot, chartId: chart.chartId }));

  return (
    <>
      <button
        className={BUTTON_CLASS}
        onClick={() => {
          setIsOpen(true);
          setError(null);
        }}
        type="button"
      >
        {currentChartId ? "변경" : "곡 지정"}
      </button>

      {isOpen ? (
        <div
          aria-label={`${teamNumber}팀 과제곡 ${slot} 지정`}
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4"
          role="dialog"
        >
          <div className="mt-10 flex w-full max-w-xl flex-col gap-3 rounded-lg border border-white/15 bg-slate-900 p-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-base font-semibold text-white">
                {teamNumber}팀 · 과제곡 {slot}
              </h3>
              <div className="flex gap-2">
                {currentChartId ? (
                  <button
                    className="h-8 rounded-md border border-rose-300/50 px-3 text-xs font-semibold text-rose-200 hover:bg-rose-300/10 disabled:opacity-60"
                    disabled={isPending}
                    onClick={() => apply(() => clearEventSong({ teamId, slot }))}
                    type="button"
                  >
                    슬롯 비우기
                  </button>
                ) : null}
                <button
                  className="h-8 rounded-md border border-white/10 px-3 text-xs text-slate-200 hover:bg-white/10"
                  onClick={() => setIsOpen(false)}
                  type="button"
                >
                  닫기
                </button>
              </div>
            </div>

            <form
              className="flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                runSearch(1);
              }}
            >
              <label className="min-w-0 flex-1">
                <span className="sr-only">곡 이름 검색</span>
                <input
                  autoFocus
                  className="h-10 w-full rounded-md border border-white/10 bg-slate-950/60 px-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-300"
                  maxLength={100}
                  onChange={(event) => setQuery(event.currentTarget.value)}
                  placeholder="곡 이름 검색"
                  type="search"
                  value={query}
                />
              </label>
              <button
                className="h-10 rounded-md bg-cyan-300 px-4 text-sm font-semibold text-slate-950 hover:bg-cyan-200 disabled:opacity-60"
                disabled={isPending}
                type="submit"
              >
                {isPending ? (
                  <Loader2 aria-label="검색 중" className="h-4 w-4 animate-spin" />
                ) : (
                  "검색"
                )}
              </button>
            </form>

            {error ? <p className="text-sm text-rose-300">{error}</p> : null}

            {result ? (
              <>
                <div
                  aria-busy={isPending}
                  className="overflow-hidden rounded-md border border-white/10 bg-slate-950/40"
                >
                  {result.charts.length === 0 ? (
                    <p className="px-4 py-8 text-center text-sm text-slate-300">
                      조건에 맞는 곡이 없습니다.
                    </p>
                  ) : (
                    <div className="divide-y divide-white/10">
                      {result.charts.map((chart) => (
                        <RandomChartRow
                          action={
                            <button
                              aria-label={`${chartAccessibleName(chart)} 선택`}
                              className={BUTTON_CLASS}
                              disabled={isPending || chart.chartId === currentChartId}
                              onClick={() => select(chart)}
                              type="button"
                            >
                              {chart.chartId === currentChartId ? "현재 곡" : "선택"}
                            </button>
                          }
                          chart={chart}
                          key={chart.chartId}
                        />
                      ))}
                    </div>
                  )}
                </div>
                <nav className="flex items-center justify-center gap-3">
                  <button
                    className="rounded-md border border-white/10 px-3 py-1.5 text-sm text-slate-200 hover:bg-white/10 disabled:text-slate-500"
                    disabled={isPending || result.page <= 1}
                    onClick={() => runSearch(result.page - 1)}
                    type="button"
                  >
                    이전
                  </button>
                  <span className="font-mono text-sm text-slate-300">
                    {result.page} / {result.pageCount}
                  </span>
                  <button
                    className="rounded-md border border-white/10 px-3 py-1.5 text-sm text-slate-200 hover:bg-white/10 disabled:text-slate-500"
                    disabled={isPending || result.page >= result.pageCount}
                    onClick={() => runSearch(result.page + 1)}
                    type="button"
                  >
                    다음
                  </button>
                </nav>
              </>
            ) : (
              <p className="px-4 py-6 text-center text-sm text-slate-400">
                곡 이름으로 검색해 과제곡을 지정합니다. (MASTER / Re:MASTER)
              </p>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
