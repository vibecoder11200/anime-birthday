import { Cake, Star } from "lucide-react";
import { animeList, birthdaysByAnime } from "../lib/dataset";

interface AnimeRosterProps {
  activeAnime: number | "all";
  onSelect: (malId: number | "all") => void;
}

export function AnimeRoster({ activeAnime, onSelect }: AnimeRosterProps) {
  return (
    <section aria-labelledby="watchlist-heading" className="mt-14">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">The watchlist</p>
          <h2 id="watchlist-heading" className="mt-1 font-display text-2xl font-bold text-mist-50">
            {animeList.length} anime, one calendar
          </h2>
        </div>
        <p className="max-w-md text-xs leading-relaxed text-mist-500">
          Every title below was pulled from the public list. Select one to filter the almanac down to its
          cast.
        </p>
      </div>

      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {animeList.map((show) => {
          const count = birthdaysByAnime.get(show.malId) ?? 0;
          const active = activeAnime === show.malId;
          return (
            <li key={show.malId}>
              <button
                type="button"
                onClick={() => onSelect(active ? "all" : show.malId)}
                aria-pressed={active}
                className={`group flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-2.5 text-left transition-colors ${
                  active
                    ? "border-sakura-300/50 bg-sakura-400/10"
                    : "border-white/8 bg-white/[0.025] hover:border-white/16 hover:bg-white/[0.05]"
                }`}
              >
                {show.cover ? (
                  <img
                    src={show.cover}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-14 w-10 shrink-0 rounded-lg object-cover ring-1 ring-white/10 sm:h-16 sm:w-12"
                  />
                ) : (
                  <span className="grid h-14 w-10 shrink-0 place-items-center rounded-lg bg-ink-800 text-mist-500 sm:h-16 sm:w-12">
                    <Cake className="size-4" aria-hidden="true" />
                  </span>
                )}

                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-sm leading-snug font-semibold text-mist-100 group-hover:text-sakura-100">
                    {show.title}
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.66rem] text-mist-500">
                    <span>{show.year ?? "TBA"}</span>
                    <span aria-hidden="true">·</span>
                    <span>{show.episodes ?? "?"} ep</span>
                    <span aria-hidden="true">·</span>
                    <span className={count > 0 ? "font-semibold text-sakura-300" : ""}>
                      {count} {count === 1 ? "birthday" : "birthdays"}
                    </span>
                  </span>
                  {show.tags.length > 0 && (
                    <span className="mt-1.5 flex flex-wrap gap-1">
                      {show.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-gold-300/25 bg-gold-300/10 px-1.5 py-0.5 text-[0.6rem] font-medium text-gold-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </span>
                  )}
                </span>

                {show.malScore ? (
                  <span className="flex shrink-0 flex-col items-center rounded-lg border border-white/8 px-1.5 py-1">
                    <span className="font-display text-sm leading-none font-bold text-mist-100 tabular-nums">
                      {show.malScore}
                    </span>
                    <Star className="mt-0.5 size-2.5 text-gold-400" aria-hidden="true" />
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
