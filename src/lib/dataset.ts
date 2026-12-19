import raw from "../data/birthdays.json";
import type { Anime, Character, Dataset } from "../types";
import { dayKey, daysUntil, type Today } from "./date";

export const dataset = raw as Dataset;
export const animeList: Anime[] = dataset.anime;
export const characters: Character[] = dataset.characters;

export const animeById = new Map<number, Anime>(animeList.map((show) => [show.malId, show]));

export const animeByCharacter = new Map<string, Anime[]>(
  characters.map((character) => [
    character.id,
    character.animeIds
      .map((id) => animeById.get(id))
      .filter((show): show is Anime => Boolean(show)),
  ]),
);

export const charactersByDay = new Map<string, Character[]>();
for (const character of characters) {
  const key = dayKey(character.month, character.day);
  const bucket = charactersByDay.get(key);
  if (bucket) bucket.push(character);
  else charactersByDay.set(key, [character]);
}
for (const bucket of charactersByDay.values()) {
  bucket.sort((a, b) => b.favourites - a.favourites || a.name.localeCompare(b.name));
}

export const monthCounts: number[] = Array.from({ length: 12 }, (_, index) =>
  characters.filter((character) => character.month === index + 1).length,
);

const busiestMonth = monthCounts.indexOf(Math.max(...monthCounts)) + 1;

export const stats = {
  anime: animeList.length,
  characters: characters.length,
  mostPopulatedMonth: busiestMonth,
  busiestMonthCount: monthCounts[busiestMonth - 1] ?? 0,
};

export interface UpcomingGroup {
  month: number;
  day: number;
  days: number;
  characters: Character[];
}

/** Birthday groups for the next `horizonDays`, nearest first, empty days skipped. */
export function upcomingBirthdays(from: Today, horizonDays = 60): UpcomingGroup[] {
  return upcomingFrom(characters, from, horizonDays);
}

export interface SearchIndexEntry {
  character: Character;
  haystack: string;
}

export const searchIndex: SearchIndexEntry[] = characters.map((character) => {
  const shows = animeByCharacter.get(character.id) ?? [];
  const haystack = [
    character.name,
    character.native ?? "",
    character.zodiac,
    ...shows.flatMap((show) => [show.title, show.titleRomaji, show.titleNative ?? ""]),
  ]
    .join(" ")
    .toLowerCase();
  return { character, haystack };
});

export function queryCharacters(
  query: string,
  animeFilter: number | "all",
  roleFilter: "all" | "main" | "supporting",
): Character[] {
  const needle = query.trim().toLowerCase();
  return searchIndex
    .filter(({ character, haystack }) => {
      if (needle && !haystack.includes(needle)) return false;
      if (animeFilter !== "all" && !character.animeIds.includes(animeFilter)) return false;
      if (roleFilter !== "all" && character.role !== roleFilter) return false;
      return true;
    })
    .map(({ character }) => character)
    .sort((a, b) => b.favourites - a.favourites || a.name.localeCompare(b.name));
}

export const birthdaysByAnime = new Map<number, number>();
for (const character of characters) {
  for (const animeId of character.animeIds) {
    birthdaysByAnime.set(animeId, (birthdaysByAnime.get(animeId) ?? 0) + 1);
  }
}

/** Groups linked to the series they are most associated with, for the rail. */
export function upcomingFrom(list: Character[], from: Today, horizonDays = 60): UpcomingGroup[] {
  const buckets = new Map<string, UpcomingGroup>();

  for (const character of list) {
    const days = daysUntil(character.month, character.day, from);
    if (days > horizonDays) continue;
    const key = dayKey(character.month, character.day);
    const existing = buckets.get(key);
    if (existing) existing.characters.push(character);
    else buckets.set(key, { month: character.month, day: character.day, days, characters: [character] });
  }

  return [...buckets.values()]
    .map((group) => ({
      ...group,
      characters: group.characters.sort(
        (a, b) => b.favourites - a.favourites || a.name.localeCompare(b.name),
      ),
    }))
    .sort((a, b) => a.days - b.days || b.characters.length - a.characters.length);
}
