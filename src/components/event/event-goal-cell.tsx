"use client";

import { Check } from "lucide-react";
import { useState, useTransition } from "react";

import { setEventAchievement } from "@/app/event/actions";
import {
  EVENT_GOAL_LABELS,
  EVENT_GOAL_POINTS,
  toKstDateTimeLocal,
  type EventGoal,
} from "@/lib/event/scoring";
import { formatKstDateTime } from "@/lib/time";

const BASE_CLASS =
  "inline-flex h-8 min-w-[4.25rem] items-center justify-center gap-1 rounded-md border px-2 text-xs font-semibold";
const ACHIEVED_CLASS = "border-emerald-300/60 bg-emerald-300/15 text-emerald-100";
const PENDING_CLASS = "border-white/10 bg-slate-950/40 text-slate-500";

export interface EventGoalCellProps {
  achievedAt: string | null;
  goal: EventGoal;
  isAdmin: boolean;
  memberId: string;
  memberName: string;
  teamSongId: string;
}

export function EventGoalCell({
  achievedAt,
  goal,
  isAdmin,
  memberId,
  memberName,
  teamSongId,
}: EventGoalCellProps) {
  const isAchieved = achievedAt !== null;
  const label = EVENT_GOAL_LABELS[goal];
  const stateClass = isAchieved ? ACHIEVED_CLASS : PENDING_CLASS;
  const content = (
    <>
      {isAchieved ? <Check aria-hidden className="h-3.5 w-3.5" /> : null}
      {label}
    </>
  );

  if (!isAdmin) {
    return (
      <span
        aria-label={`${memberName} ${label} ${isAchieved ? "달성" : "미달성"}`}
        className={`${BASE_CLASS} ${stateClass}`}
        title={isAchieved ? `달성 ${formatKstDateTime(achievedAt)}` : undefined}
      >
        {content}
      </span>
    );
  }

  return (
    <AdminGoalCell
      achievedAt={achievedAt}
      goal={goal}
      memberId={memberId}
      memberName={memberName}
      teamSongId={teamSongId}
    >
      {content}
    </AdminGoalCell>
  );
}

function AdminGoalCell({
  achievedAt,
  children,
  goal,
  memberId,
  memberName,
  teamSongId,
}: Omit<EventGoalCellProps, "isAdmin"> & { children: React.ReactNode }) {
  const isAchieved = achievedAt !== null;
  const label = EVENT_GOAL_LABELS[goal];
  const [isOpen, setIsOpen] = useState(false);
  const [achievedAtLocal, setAchievedAtLocal] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const save = (value: string | null) => {
    startTransition(async () => {
      const result = await setEventAchievement({
        teamSongId,
        memberId,
        goal,
        achievedAtLocal: value,
      });

      if (result.ok) {
        setIsOpen(false);
        setError(null);
      } else {
        setError(result.message ?? "저장하지 못했습니다.");
      }
    });
  };

  const toggleOpen = () => {
    if (!isOpen) {
      // Filled in on open, not on render, so the default is the current time.
      setAchievedAtLocal(toKstDateTimeLocal(achievedAt ? new Date(achievedAt) : new Date()));
      setError(null);
    }
    setIsOpen(!isOpen);
  };

  return (
    <span className="relative inline-block">
      <button
        aria-expanded={isOpen}
        aria-label={`${memberName} ${label} ${isAchieved ? "달성, 수정" : "미달성, 체크"}`}
        className={`${BASE_CLASS} ${
          isAchieved ? ACHIEVED_CLASS : PENDING_CLASS
        } cursor-pointer transition hover:border-cyan-300 hover:text-cyan-100 disabled:opacity-60`}
        disabled={isPending}
        onClick={toggleOpen}
        type="button"
      >
        {children}
      </button>

      {isOpen ? (
        <form
          className="absolute right-0 top-full z-20 mt-1 flex w-60 flex-col gap-2 rounded-md border border-white/15 bg-slate-900 p-3 shadow-xl"
          onSubmit={(event) => {
            event.preventDefault();
            save(achievedAtLocal);
          }}
        >
          <p className="text-xs text-slate-300">
            {memberName} · {label} ({EVENT_GOAL_POINTS[goal]}점)
          </p>
          <label className="flex flex-col gap-1 text-xs text-slate-400">
            달성 일시 (KST)
            <input
              className="h-9 rounded-md border border-white/10 bg-slate-950/60 px-2 text-sm text-white outline-none focus:border-cyan-300"
              onChange={(event) => setAchievedAtLocal(event.currentTarget.value)}
              required
              type="datetime-local"
              value={achievedAtLocal}
            />
          </label>
          {error ? <p className="text-xs text-rose-300">{error}</p> : null}
          <div className="flex gap-2">
            <button
              className="h-8 flex-1 rounded-md bg-cyan-300 text-xs font-semibold text-slate-950 hover:bg-cyan-200 disabled:opacity-60"
              disabled={isPending}
              type="submit"
            >
              {isAchieved ? "일시 수정" : "달성 체크"}
            </button>
            {isAchieved ? (
              <button
                className="h-8 rounded-md border border-rose-300/50 px-2 text-xs font-semibold text-rose-200 hover:bg-rose-300/10 disabled:opacity-60"
                disabled={isPending}
                onClick={() => save(null)}
                type="button"
              >
                해제
              </button>
            ) : null}
            <button
              className="h-8 rounded-md border border-white/10 px-2 text-xs text-slate-200 hover:bg-white/10"
              onClick={() => setIsOpen(false)}
              type="button"
            >
              닫기
            </button>
          </div>
        </form>
      ) : null}
    </span>
  );
}
