import { ListFilter, Sparkles } from "lucide-react";
import { animeList } from "../lib/dataset";

interface FiltersProps {
  animeFilter: number | "all";
  roleFilter: "all" | "main" | "supporting";
  resultCount: number;
  onAnimeChange: (value: number | "all") => void;
  onRoleChange: (value: "all" | "main" | "supporting") => void;
}

const ROLES = [
  { value: "all", label: "Everyone" },
  { value: "main", label: "Main cast" },
  { value: "supporting", label: "Supporting" },
] as const;

export function Filters({
  animeFilter,
  roleFilter,
  resultCount,
  onAnimeChange,
  onRoleChange,
}: FiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-[0.68rem] font-bold tracking-[0.12em] text-mist-500 uppercase">
        <ListFilter className="size-3.5" aria-hidden="true" />
        Filter
      </span>

      <div role="group" aria-label="Filter by cast role" className="flex items-center gap-1">
        {ROLES.map((role) => (
          <button
            key={role.value}
            type="button"
            aria-pressed={roleFilter === role.value}
            onClick={() => onRoleChange(role.value)}
            className={`inline-flex min-h-10 cursor-pointer items-center rounded-full px-3 text-[0.7rem] font-semibold transition-colors ${
              roleFilter === role.value
                ? "bg-sakura-400 text-ink-950"
                : "border border-white/10 text-mist-400 hover:border-white/20 hover:text-mist-100"
            }`}
          >
            {role.label}
          </button>
        ))}
      </div>

      <div className="relative min-w-0 max-w-[calc(100vw-4rem)] sm:max-w-[16rem]">
        <label className="sr-only" htmlFor="anime-filter">
          Filter by anime
        </label>
        <select
          id="anime-filter"
          value={String(animeFilter)}
          onChange={(event) => {
            const value = event.target.value;
            onAnimeChange(value === "all" ? "all" : Number(value));
          }}
          className="min-h-10 w-full cursor-pointer appearance-none truncate rounded-full border border-white/10 bg-ink-850 py-2 pr-8 pl-3 text-[0.7rem] font-semibold text-mist-200 transition-colors hover:border-white/20 focus:border-sakura-300/60 focus:outline-none"
        >
          <option value="all">All {animeList.length} anime</option>
          {animeList.map((show) => (
            <option key={show.malId} value={show.malId}>
              {show.title}
            </option>
          ))}
        </select>
        <svg
          aria-hidden="true"
          viewBox="0 0 12 12"
          className="pointer-events-none absolute top-1/2 right-2.5 size-3 -translate-y-1/2 text-mist-500"
        >
          <path d="M2 4.5 6 8.5l4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>

      <span className="ml-auto inline-flex items-center gap-1.5 text-[0.7rem] font-medium text-mist-400" aria-live="polite">
        <Sparkles className="size-3 text-gold-300" aria-hidden="true" />
        {resultCount} {resultCount === 1 ? "character" : "characters"}
      </span>
    </div>
  );
}
