import { Cake, ChevronRight } from "lucide-react";
import type { Character } from "../types";
import { formatDayMonth, relativeDays, type Today } from "../lib/date";
import { Avatar } from "./Avatar";

interface TodayStripProps {
  today: Today;
  todayCharacters: Character[];
  next: { month: number; day: number; days: number; characters: Character[] } | null;
  onOpenDay: (month: number, day: number) => void;
  onOpenCharacter: (character: Character) => void;
}

export function TodayStrip({
  today,
  todayCharacters,
  next,
  onOpenDay,
  onOpenCharacter,
}: TodayStripProps) {
  const hasToday = todayCharacters.length > 0;

  return (
    <section
      aria-label="Birthdays today"
      className="surface flex flex-col gap-4 rounded-[1.4rem] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
    >
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <span
          className={`grid size-11 shrink-0 place-items-center rounded-full ${
            hasToday ? "bg-gold-400 text-ink-950" : "bg-white/6 text-mist-400"
          }`}
        >
          <Cake className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="eyebrow">
            {formatDayMonth(today.month, today.day)}
            {hasToday ? " · today" : " · today"}
          </p>
          {hasToday ? (
            <p className="mt-0.5 text-sm font-semibold text-mist-100">
              {todayCharacters.length} {todayCharacters.length === 1 ? "birthday" : "birthdays"} in your
              list
            </p>
          ) : (
            <p className="mt-0.5 text-sm text-mist-300">
              Nobody from your list was born today
              {next ? (
                <>
                  {" — "}
                  <button
                    type="button"
                    onClick={() => onOpenDay(next.month, next.day)}
                    className="cursor-pointer font-semibold text-sakura-300 underline decoration-sakura-300/40 underline-offset-2 transition-colors hover:text-sakura-200"
                  >
                    next up {relativeDays(next.days).toLowerCase() === "today" ? "today" : relativeDays(next.days)}
                  </button>
                </>
              ) : null}
            </p>
          )}
        </div>
      </div>

      <div className="flex min-w-0 shrink-0 flex-wrap items-center gap-3 sm:justify-end">
        {hasToday ? (
          <div className="flex flex-wrap items-center gap-2">
            {todayCharacters.slice(0, 4).map((character) => (
              <button
                key={character.id}
                type="button"
                onClick={() => onOpenCharacter(character)}
                className="pill pill-interactive cursor-pointer"
              >
                <Avatar character={character} size="xs" />
                {character.name}
              </button>
            ))}
            {todayCharacters.length > 4 && (
              <button
                type="button"
                onClick={() => onOpenDay(today.month, today.day)}
                className="pill pill-interactive cursor-pointer"
              >
                +{todayCharacters.length - 4} more
              </button>
            )}
          </div>
        ) : (
          next && (
            <button
              type="button"
              onClick={() => onOpenDay(next.month, next.day)}
              className="group inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1.5 pr-3 pl-1.5 transition-colors hover:border-sakura-300/40 hover:bg-white/10"
            >
              <Avatar character={next.characters[0]} size="sm" />
              <span className="text-left">
                <span className="block text-xs font-semibold text-mist-100">
                  {next.characters[0].name}
                </span>
                <span className="block text-[0.65rem] text-mist-500">
                  {formatDayMonth(next.month, next.day)}
                </span>
              </span>
              <ChevronRight className="size-3.5 text-mist-500 group-hover:text-sakura-300" aria-hidden="true" />
            </button>
          )
        )}
      </div>
    </section>
  );
}
