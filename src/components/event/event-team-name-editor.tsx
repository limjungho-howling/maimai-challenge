"use client";

import { Pencil } from "lucide-react";
import { useState, useTransition } from "react";

import { setEventTeamName } from "@/app/event/actions";
import { EVENT_TEAM_NAME_MAX_LENGTH } from "@/lib/event/scoring";

export function EventTeamNameEditor({
  name,
  teamId,
  teamNumber,
}: {
  name: string | null;
  teamId: string;
  teamNumber: number;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!isOpen) {
    return (
      <button
        className="mt-2 inline-flex h-7 items-center gap-1 rounded-md border border-cyan-300/60 px-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-300/10"
        onClick={() => {
          setValue(name ?? "");
          setError(null);
          setIsOpen(true);
        }}
        type="button"
      >
        <Pencil aria-hidden className="h-3 w-3" />
        팀명 변경
      </button>
    );
  }

  return (
    <form
      className="mt-2 flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(async () => {
          const result = await setEventTeamName({ teamId, name: value });

          if (result.ok) {
            setIsOpen(false);
          } else {
            setError(result.message ?? "저장하지 못했습니다.");
          }
        });
      }}
    >
      <label className="flex flex-col gap-1 text-xs text-slate-400">
        {teamNumber}팀 팀명 (비우면 &ldquo;{teamNumber}팀&rdquo; 으로 표시)
        <input
          autoFocus
          className="h-9 w-full rounded-md border border-white/10 bg-slate-950/60 px-3 text-sm text-white outline-none focus:border-cyan-300"
          maxLength={EVENT_TEAM_NAME_MAX_LENGTH}
          onChange={(event) => setValue(event.currentTarget.value)}
          placeholder={`${teamNumber}팀`}
          type="text"
          value={value}
        />
      </label>
      {error ? <p className="text-xs text-rose-300">{error}</p> : null}
      <div className="flex gap-2">
        <button
          className="h-8 rounded-md bg-cyan-300 px-3 text-xs font-semibold text-slate-950 hover:bg-cyan-200 disabled:opacity-60"
          disabled={isPending}
          type="submit"
        >
          저장
        </button>
        <button
          className="h-8 rounded-md border border-white/10 px-3 text-xs text-slate-200 hover:bg-white/10"
          onClick={() => setIsOpen(false)}
          type="button"
        >
          취소
        </button>
      </div>
    </form>
  );
}
