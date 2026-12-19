import { useEffect, useRef } from "react";
import { MONTHS_SHORT } from "../lib/date";

interface MonthNavProps {
  selected: number;
  currentMonth: number;
  counts: number[];
  onSelect: (month: number) => void;
}

export function MonthNav({ selected, currentMonth, counts, onSelect }: MonthNavProps) {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const active = listRef.current?.querySelector<HTMLElement>('[data-active="true"]');
    active?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [selected]);

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label="Choose a month"
      className="month-rail -mx-1 flex snap-x gap-1.5 overflow-x-auto px-1 pt-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {MONTHS_SHORT.map((label, index) => {
        const month = index + 1;
        const active = month === selected;
        const isCurrent = month === currentMonth;
        return (
          <button
            key={label}
            type="button"
            role="tab"
            aria-selected={active}
            data-active={active}
            onClick={() => onSelect(month)}
            className={`relative flex min-w-[4.2rem] cursor-pointer snap-start flex-col items-start gap-0.5 rounded-xl border px-3 py-2 transition-all duration-200 ${
              active
                ? "border-sakura-400 bg-sakura-400 text-ink-950 shadow-[0_10px_30px_-18px_oklch(0.72_0.155_355)]"
                : "border-white/8 bg-white/[0.03] text-mist-300 hover:border-sakura-300/40 hover:bg-white/[0.07] hover:text-mist-50"
            }`}
          >
            <span className="text-xs font-bold tracking-wide">{label}</span>
            <span
              className={`text-[0.65rem] font-medium tabular-nums ${
                active ? "text-ink-950/70" : "text-mist-500"
              }`}
            >
              {counts[index]} {counts[index] === 1 ? "char" : "chars"}
            </span>
            {isCurrent && (
              <span
                aria-label="Current month"
                className={`absolute top-1.5 right-1.5 size-1.5 rounded-full ${
                  active ? "bg-ink-950/70" : "bg-gold-400"
                }`}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
