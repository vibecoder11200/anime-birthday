import type { CSSProperties, ReactNode } from "react";
import { Cake, CalendarDays, ChevronRight, Sparkles } from "lucide-react";
import type { Character } from "../types";
import type { UpcomingGroup } from "../lib/dataset";
import {
  formatDayMonth,
  formatFullDate,
  MONTHS,
  MONTHS_SHORT,
  relativeDays,
  type Today,
} from "../lib/date";
import { Avatar } from "./Avatar";

interface HeroProps {
  stats: {
    anime: number;
    characters: number;
    mostPopulatedMonth: number;
    busiestMonthCount: number;
  };
  next: UpcomingGroup | null;
  following: Character[];
  today: Today;
  onOpenDay: (month: number, day: number) => void;
  onOpenCharacter: (character: Character) => void;
}

export function Hero({
  stats,
  next,
  following,
  today,
  onOpenDay,
  onOpenCharacter,
}: HeroProps) {
  const lead = next?.characters[0] ?? null;

  return (
    <section id="top" aria-labelledby="hero-title" className="relative pt-12 pb-10 sm:pt-16">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end">
        <div className="rise">
          <p className="flex items-center gap-2">
            <Sparkles className="size-3.5 text-gold-300" aria-hidden="true" />
            <span className="eyebrow">HA_SENPAI&rsquo;s watchlist &middot; {stats.anime} anime</span>
          </p>

          <h1
            id="hero-title"
            className="mt-4 text-[clamp(2.4rem,6vw,4.1rem)] leading-[0.98] font-black tracking-[-0.03em] text-mist-50"
          >
            Every birthday
            <br />
            in one{" "}
            <span className="relative inline-block text-sakura-300">
              almanac
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-1 h-2 rounded-full bg-sakura-500/25"
              />
            </span>
            .
          </h1>

          <p className="mt-5 max-w-xl text-[0.98rem] leading-relaxed text-mist-400">
            <strong className="font-semibold text-mist-200">{stats.characters} characters</strong> from
            your MyAnimeList, each pinned to the day they were born. Cross-checked against AniList and
            MyAnimeList, then sorted into a year you can actually scroll. Characters with no published
            birthday are left out rather than guessed.
          </p>

          <dl className="mt-8 grid max-w-lg grid-cols-3 gap-3">
            <Stat label="Anime in list" value={String(stats.anime)} />
            <Stat label="Birthdays" value={String(stats.characters)} />
            <Stat
              label="Busiest month"
              value={
                <>
                  <span className="sm:hidden">{MONTHS_SHORT[stats.mostPopulatedMonth - 1]}</span>
                  <span className="hidden sm:inline">{MONTHS[stats.mostPopulatedMonth - 1]}</span>
                </>
              }
              note={`${stats.busiestMonthCount} birthdays`}
              compact
            />
          </dl>
        </div>

        <div className="rise" style={{ "--rise-delay": "90ms" } as CSSProperties}>
          <div className="surface relative overflow-hidden rounded-[1.6rem] p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-16 size-56 rounded-full bg-sakura-500/20 blur-3xl"
            />
            <div className="relative flex items-center justify-between">
              <p className="eyebrow text-gold-300">Next birthday</p>
              {next && (
                <span className="pill border-gold-300/30 bg-gold-300/10 text-gold-300">
                  {relativeDays(next.days)}
                </span>
              )}
            </div>

            {lead && next ? (
              <>
                <button
                  type="button"
                  onClick={() => onOpenCharacter(lead)}
                  className="group mt-5 flex w-full cursor-pointer items-center gap-4 text-left"
                >
                  <span className="relative">
                    <Avatar character={lead} size="xl" className="rounded-3xl ring-1 ring-white/10" />
                    <span className="absolute -right-1.5 -bottom-1.5 grid size-8 place-items-center rounded-full bg-gold-400 text-ink-950 ring-2 ring-ink-900">
                      <Cake className="size-4" aria-hidden="true" />
                    </span>
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-display text-2xl leading-tight font-bold text-mist-50 group-hover:text-sakura-200">
                      {lead.name}
                    </span>
                    <span className="mt-1 block text-sm text-mist-400">
                      {formatDayMonth(next.month, next.day)} &middot; {lead.zodiac}
                    </span>
                    {next.characters.length > 1 && (
                      <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-mist-500">
                        +{next.characters.length - 1} sharing this day
                      </span>
                    )}
                  </span>
                </button>

                <div className="mt-5 flex items-center gap-2 border-t border-white/8 pt-4">
                  <span className="text-[0.7rem] font-semibold tracking-[0.14em] text-mist-500 uppercase">
                    Then
                  </span>
                  <div className="flex -space-x-2">
                    {following.slice(0, 5).map((character) => (
                      <button
                        key={character.id}
                        type="button"
                        onClick={() => onOpenCharacter(character)}
                        aria-label={`${character.name}, born ${formatDayMonth(character.month, character.day)}`}
                        title={`${character.name} — ${formatDayMonth(character.month, character.day)}`}
                        className="cursor-pointer rounded-full p-1 -m-1 transition-transform hover:z-10 hover:-translate-y-0.5"
                      >
                        <Avatar character={character} size="sm" />
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDay(next.month, next.day)}
                    className="ml-auto inline-flex shrink-0 cursor-pointer items-center gap-0.5 py-2 text-xs font-semibold whitespace-nowrap text-sakura-300 transition-colors hover:text-sakura-200"
                  >
                    See {formatDayMonth(next.month, next.day)}
                    <ChevronRight className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </>
            ) : (
              <p className="mt-5 text-sm text-mist-400">
                No birthdays recorded for the year ahead yet.
              </p>
            )}
          </div>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-[0.7rem] text-mist-500">
            <CalendarDays className="size-3.5" aria-hidden="true" />
            Today is {formatFullDate(today)}
          </p>
        </div>
      </div>
    </section>
  );
}

function Stat({
  label,
  value,
  note,
  compact = false,
}: {
  label: string;
  value: ReactNode;
  note?: string;
  compact?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.03] px-3 py-3 sm:px-3.5">
      <dt className="m-0 text-[0.6rem] font-semibold tracking-[0.1em] text-mist-500 uppercase sm:text-[0.65rem]">
        {label}
      </dt>
      <dd
        className={`m-0 mt-1 font-display font-bold text-mist-50 ${
          compact ? "truncate text-base leading-tight sm:text-lg" : "text-xl leading-none sm:text-2xl"
        }`}
      >
        {value}
      </dd>
      {note && <dd className="m-0 mt-1 truncate text-[0.65rem] text-mist-500">{note}</dd>}
    </div>
  );
}
