import { CalendarPlus } from "lucide-react";
import type { Character } from "../types";
import {
  dayKey,
  formatDayMonth,
  MONTHS,
  monthCells,
  WEEKDAYS,
  type Today,
} from "../lib/date";
import { AvatarStack } from "./Avatar";

interface MonthCalendarProps {
  year: number;
  month: number;
  today: Today;
  buckets: Map<string, Character[]>;
  onOpenDay: (month: number, day: number) => void;
}

export function MonthCalendar({ year, month, today, buckets, onOpenDay }: MonthCalendarProps) {
  const cells = monthCells(year, month);
  const monthTotal = cells.reduce(
    (sum, cell) => sum + (cell.day ? (buckets.get(dayKey(month, cell.day))?.length ?? 0) : 0),
    0,
  );

  return (
    <section
      aria-labelledby="calendar-heading"
      className="surface overflow-hidden rounded-[1.5rem] p-4 sm:p-5"
    >
      <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Month view</p>
          <h2 id="calendar-heading" className="mt-1 font-display text-2xl font-bold text-mist-50">
            {MONTHS[month - 1]} <span className="text-mist-500">{year}</span>
          </h2>
        </div>
        <p className="flex items-center gap-2 text-xs font-medium text-mist-400">
          <CalendarPlus className="size-4 text-sakura-300" aria-hidden="true" />
          {monthTotal} {monthTotal === 1 ? "birthday" : "birthdays"} this month
        </p>
      </header>

      <div className="grid grid-cols-7 gap-1 sm:gap-1.5" role="grid" aria-readonly="true">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            role="columnheader"
            className={`pb-1.5 text-center text-[0.6rem] font-bold tracking-[0.1em] uppercase ${
              day === "Sat" ? "text-sakura-300/80" : day === "Sun" ? "text-gold-300/80" : "text-mist-500"
            }`}
          >
            <span className="hidden sm:inline">{day}</span>
            <span className="sm:hidden">{day[0]}</span>
          </div>
        ))}

        {cells.map((cell, index) => {
          if (cell.day === null) {
            return <div key={`empty-${index}`} aria-hidden="true" className="min-h-[3.8rem] sm:min-h-[6.5rem]" />;
          }

          const day = cell.day;
          const characters = buckets.get(dayKey(month, day)) ?? [];
          const isToday = today.month === month && today.day === day;
          const isWeekend = cell.weekday >= 5;
          const count = characters.length;

          if (count === 0) {
            return (
              <div
                key={day}
                className={`flex min-h-[3.8rem] flex-col justify-between rounded-cell border border-transparent px-1.5 py-1.5 sm:min-h-[6.5rem] sm:px-2 ${
                  isToday ? "border-gold-400/60 bg-gold-400/5" : ""
                }`}
              >
                <span
                  className={`text-xs font-semibold tabular-nums sm:text-sm ${
                    isToday ? "text-gold-300" : isWeekend ? "text-mist-500" : "text-mist-500/80"
                  }`}
                >
                  {day}
                </span>
                {isToday && (
                  <span className="text-[0.55rem] font-bold tracking-wide text-gold-300 uppercase">
                    Today
                  </span>
                )}
              </div>
            );
          }

          return (
            <button
              key={day}
              type="button"
              onClick={() => onOpenDay(month, day)}
              aria-label={`${formatDayMonth(month, day)}: ${count} ${count === 1 ? "birthday" : "birthdays"}`}
              className={`card-lift group flex min-h-[3.8rem] cursor-pointer flex-col justify-between rounded-cell border bg-white/[0.045] px-1.5 py-1.5 text-left sm:min-h-[6.5rem] sm:px-2 ${
                isToday
                  ? "border-gold-400/70 bg-gold-400/10"
                  : "border-sakura-300/18 hover:bg-white/[0.08]"
              }`}
            >
              <span className="flex w-full items-start justify-between gap-1">
                <span
                  className={`font-display text-sm font-bold tabular-nums sm:text-base ${
                    isToday ? "text-gold-300" : "text-mist-100"
                  }`}
                >
                  {day}
                </span>
                <span className="hidden text-[0.6rem] font-semibold text-mist-500 tabular-nums sm:block">
                  {count}
                </span>
              </span>
              <span className="hidden sm:block">
                {/* Keep the +N badge inside the cell: three portraits fit, four do not. */}
                <AvatarStack characters={characters} max={count > 3 ? 2 : 3} size="cell" />
              </span>
              <span className="flex items-center gap-1 sm:hidden">
                <AvatarStack characters={characters} max={1} size="xs" />
                {count > 1 && (
                  <span className="text-[0.6rem] font-bold text-mist-400 tabular-nums">×{count}</span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
