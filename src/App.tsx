import { useEffect, useMemo, useRef, useState } from "react";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { TodayStrip } from "./components/TodayStrip";
import { MonthNav } from "./components/MonthNav";
import { MonthCalendar } from "./components/MonthCalendar";
import { UpcomingRail } from "./components/UpcomingRail";
import { Filters } from "./components/Filters";
import { Results } from "./components/Results";
import { AnimeRoster } from "./components/AnimeRoster";
import { Footer } from "./components/Footer";
import { CharacterDialog, DayDialog } from "./components/Dialogs";
import {
  animeById,
  characters,
  charactersByDay,
  dataset,
  queryCharacters,
  stats,
  upcomingBirthdays,
  upcomingFrom,
} from "./lib/dataset";
import { dayKey, todayOf } from "./lib/date";
import type { Character } from "./types";
import { downloadCalendar } from "./lib/ics";

type RoleFilter = "all" | "main" | "supporting";

export default function App() {
  const today = useMemo(() => todayOf(), []);
  const [month, setMonth] = useState(today.month);
  const [query, setQuery] = useState("");
  const [animeFilter, setAnimeFilter] = useState<number | "all">("all");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [openDay, setOpenDay] = useState<{ month: number; day: number } | null>(null);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(
    () => queryCharacters(query, animeFilter, roleFilter),
    [query, animeFilter, roleFilter],
  );

  const buckets = useMemo(() => {
    const map = new Map<string, Character[]>();
    for (const character of filtered) {
      const key = dayKey(character.month, character.day);
      const bucket = map.get(key);
      if (bucket) bucket.push(character);
      else map.set(key, [character]);
    }
    return map;
  }, [filtered]);

  const monthCounts = useMemo(
    () =>
      Array.from({ length: 12 }, (_, index) =>
        filtered.reduce((count, character) => count + (character.month === index + 1 ? 1 : 0), 0),
      ),
    [filtered],
  );

  const upcoming = useMemo(() => upcomingFrom(filtered, today, 60), [filtered, today]);
  const upcomingAll = useMemo(() => upcomingBirthdays(today, 366), [today]);
  const next = upcomingAll[0] ?? null;

  const following = useMemo(() => {
    const list: Character[] = [];
    const seen = new Set<string>();
    for (const group of upcomingAll.slice(1)) {
      for (const character of group.characters) {
        if (seen.has(character.id)) continue;
        seen.add(character.id);
        list.push(character);
        if (list.length >= 5) return list;
      }
    }
    return list;
  }, [upcomingAll]);

  const todayCharacters = useMemo(
    () => characters.filter((character) => character.month === today.month && character.day === today.day),
    [today],
  );

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable;
      if (event.key === "/" && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const isFiltered = query.trim().length > 0;
  const hasActiveFilter = animeFilter !== "all" || roleFilter !== "all";

  const openDayDialog = (nextMonth: number, day: number) => {
    setOpenDay({ month: nextMonth, day });
  };

  const focusCalendar = (nextMonth: number) => {
    setMonth(nextMonth);
    calendarRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const dayCharacters = openDay
    ? (charactersByDay.get(dayKey(openDay.month, openDay.day)) ?? [])
    : [];

  return (
    <div className="min-h-dvh">
      <Header
        query={query}
        onQueryChange={setQuery}
        inputRef={searchRef}
        onExport={() =>
          downloadCalendar(characters, animeById, today, "otanjoubi-all-birthdays.ics")
        }
      />

      <main className="mx-auto max-w-[1180px] px-5 pb-2 sm:px-8">
        <Hero
          stats={stats}
          next={next}
          following={following}
          today={today}
          onOpenDay={openDayDialog}
          onOpenCharacter={setSelectedCharacter}
        />

        <div className="mt-2">
          <TodayStrip
            today={today}
            todayCharacters={todayCharacters}
            next={next}
            onOpenDay={openDayDialog}
            onOpenCharacter={setSelectedCharacter}
          />
        </div>

        {isFiltered ? (
          <div className="mt-10">
            <Results
              query={query}
              characters={filtered}
              onSelect={setSelectedCharacter}
              onReset={() => {
                setQuery("");
                setAnimeFilter("all");
                setRoleFilter("all");
              }}
            />
          </div>
        ) : (
          <div ref={calendarRef} className="mt-10 scroll-mt-24" id="calendar">
            <MonthNav
              selected={month}
              currentMonth={today.month}
              counts={monthCounts}
              onSelect={setMonth}
            />

            {filtered.length === 0 ? (
              <div className="surface mt-3 rounded-2xl p-8 text-center">
                <p className="font-display text-xl font-bold text-mist-100">
                  No published birthdays here
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm text-mist-400">
                  {animeFilter !== "all"
                    ? "None of this title's characters has a birthday on record. Try another anime or clear the filter."
                    : "No character matches these filters. Widen the cast filter to see more."}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setAnimeFilter("all");
                    setRoleFilter("all");
                  }}
                  className="mt-5 cursor-pointer rounded-full bg-sakura-400 px-4 py-2 text-xs font-bold text-ink-950 transition-colors hover:bg-sakura-300"
                >
                  Clear filters
                </button>
              </div>
            ) : (
            <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
              <div className="flex min-w-0 flex-col gap-3">
                <div className="surface rounded-2xl px-3.5 py-2.5">
                  <Filters
                    animeFilter={animeFilter}
                    roleFilter={roleFilter}
                    resultCount={filtered.length}
                    onAnimeChange={(value) => {
                      setAnimeFilter(value);
                      if (value !== "all") {
                        const first = characters.find((character) => character.animeIds.includes(value));
                        if (first) setMonth(first.month);
                      }
                    }}
                    onRoleChange={setRoleFilter}
                  />
                  {hasActiveFilter && (
                    <button
                      type="button"
                      onClick={() => {
                        setAnimeFilter("all");
                        setRoleFilter("all");
                      }}
                      className="mt-2 cursor-pointer text-[0.7rem] font-semibold text-sakura-300 underline decoration-sakura-300/40 underline-offset-2 hover:text-sakura-200"
                    >
                      Clear filters
                    </button>
                  )}
                </div>

                <MonthCalendar
                  year={today.year}
                  month={month}
                  today={today}
                  buckets={buckets}
                  onOpenDay={openDayDialog}
                />
              </div>

              <UpcomingRail
                groups={upcoming}
                today={today}
                onOpenDay={openDayDialog}
                onOpenMonth={focusCalendar}
              />
            </div>
            )}
          </div>
        )}

        <AnimeRoster
          activeAnime={animeFilter}
          onSelect={(malId) => {
            setAnimeFilter(malId);
            setQuery("");
            if (malId !== "all") {
              const first = characters.find((character) => character.animeIds.includes(malId));
              if (first) focusCalendar(first.month);
            }
          }}
        />

        <Footer generatedAt={dataset.meta.generatedAt} />
      </main>

      <DayDialog
        open={openDay !== null}
        month={openDay?.month ?? 1}
        day={openDay?.day ?? 1}
        year={today.year}
        characters={dayCharacters}
        onClose={() => setOpenDay(null)}
        onSelectCharacter={(character) => {
          setOpenDay(null);
          setSelectedCharacter(character);
        }}
        onExportDay={() => {
          if (!openDay) return;
          downloadCalendar(
            dayCharacters,
            animeById,
            today,
            `otanjoubi-${String(openDay.month).padStart(2, "0")}-${String(openDay.day).padStart(2, "0")}.ics`,
          );
        }}
      />

      <CharacterDialog
        character={selectedCharacter}
        onClose={() => setSelectedCharacter(null)}
        onExport={(character) =>
          downloadCalendar(
            [character],
            animeById,
            today,
            `otanjoubi-${character.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ics`,
          )
        }
      />
    </div>
  );
}
