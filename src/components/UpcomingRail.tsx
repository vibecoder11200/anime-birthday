import { ArrowRight, PartyPopper } from "lucide-react";
import type { UpcomingGroup } from "../lib/dataset";
import { formatDayMonth, relativeDays, weekdayIndex, WEEKDAYS, type Today } from "../lib/date";

interface UpcomingRailProps {
  groups: UpcomingGroup[];
  today: Today;
  onOpenDay: (month: number, day: number) => void;
  onOpenMonth: (month: number) => void;
}

export function UpcomingRail({ groups, today, onOpenDay, onOpenMonth }: UpcomingRailProps) {
  return (
    <aside
      aria-labelledby="upcoming-heading"
      className="surface flex h-full flex-col overflow-hidden rounded-[1.5rem] p-4 sm:p-5"
    >
      <header className="mb-3 flex items-baseline justify-between gap-2">
        <div>
          <p className="eyebrow flex items-center gap-1.5">
            <PartyPopper className="size-3.5 text-gold-300" aria-hidden="true" />
            Next up
          </p>
          <h2 id="upcoming-heading" className="mt-1 font-display text-xl font-bold text-mist-50">
            The coming weeks
          </h2>
        </div>
        <button
          type="button"
          onClick={() => onOpenMonth(groups[0]?.month ?? 1)}
          className="group inline-flex shrink-0 cursor-pointer items-center gap-1 text-[0.7rem] font-semibold text-mist-400 transition-colors hover:text-sakura-300"
        >
          Full year
          <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </button>
      </header>

      {groups.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/10 p-4 text-sm text-mist-400">
          No upcoming birthdays match the current filters.
        </p>
      ) : (
        <ol className="flex flex-col gap-1.5">
          {groups.slice(0, 9).map((group) => {
            const weekday = WEEKDAYS[weekdayIndex(today.year, group.month, group.day)];
            const isNear = group.days <= 7;
            return (
              <li key={`${group.month}-${group.day}`}>
                <button
                  type="button"
                  onClick={() => onOpenDay(group.month, group.day)}
                  className="group flex w-full cursor-pointer items-center gap-3 rounded-xl border border-transparent px-2 py-2 text-left transition-colors hover:border-white/10 hover:bg-white/[0.05]"
                >
                  <span
                    className={`grid w-11 shrink-0 place-items-center rounded-xl border py-1 ${
                      group.days === 0
                        ? "border-gold-400/50 bg-gold-400/12 text-gold-300"
                        : "border-white/8 bg-white/[0.04] text-mist-200"
                    }`}
                  >
                    <span className="font-display text-base leading-none font-bold tabular-nums">
                      {group.day}
                    </span>
                    <span className="text-[0.55rem] font-bold tracking-[0.1em] uppercase opacity-70">
                      {formatDayMonth(group.month, group.day).split(" ")[1].slice(0, 3)}
                    </span>
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline gap-2">
                      <span className="truncate text-sm font-semibold text-mist-100 group-hover:text-sakura-200">
                        {group.characters[0].name}
                      </span>
                      {group.characters.length > 1 && (
                        <span className="shrink-0 text-[0.65rem] font-medium text-mist-500">
                          +{group.characters.length - 1}
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-[0.68rem] text-mist-500">
                      <span>{weekday}</span>
                      <span aria-hidden="true">·</span>
                      <span className={isNear ? "font-semibold text-gold-300" : ""}>
                        {relativeDays(group.days)}
                      </span>
                    </span>
                  </span>

                </button>
              </li>
            );
          })}
        </ol>
      )}

      <p className="mt-auto pt-4 text-[0.68rem] leading-relaxed text-mist-500">
        Showing the next 60 days. Select any day for the full list, or export the whole year to your own
        calendar.
      </p>
    </aside>
  );
}
