import type { Anime, Character } from "../types";
import type { Today } from "./date";

function escapeText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

/** RFC 5545 says 75 octets per line; continuation lines start with one space. */
function fold(line: string): string {
  if (line.length <= 74) return line;
  const parts: string[] = [];
  let rest = line;
  parts.push(rest.slice(0, 74));
  rest = rest.slice(74);
  while (rest.length > 0) {
    parts.push(` ${rest.slice(0, 73)}`);
    rest = rest.slice(73);
  }
  return parts.join("\r\n");
}

function stamp(): string {
  return `${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`;
}

export function buildCalendar(
  entries: Character[],
  animeById: Map<number, Anime>,
  from: Today,
): string {
  const now = stamp();
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Otanjoubi//Anime Birthday Almanac//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Anime character birthdays",
    "X-WR-CALDESC:Birthdays of characters from HA_SENPAI's MyAnimeList watchlist.",
  ];

  for (const character of entries) {
    const stillAheadThisYear =
      character.month > from.month ||
      (character.month === from.month && character.day >= from.day);
    const occurrenceYear = stillAheadThisYear ? from.year : from.year + 1;
    const date = `${occurrenceYear}${String(character.month).padStart(2, "0")}${String(character.day).padStart(2, "0")}`;
    const shows = character.animeIds
      .map((id) => animeById.get(id)?.title)
      .filter((title): title is string => Boolean(title));
    const link = character.malUrl ?? character.anilistUrl ?? "";
    const description = [
      `${character.name} was born on ${character.month}/${character.day} (${character.zodiac}).`,
      shows.length ? `Appears in: ${shows.join(", ")}.` : "",
      link,
    ]
      .filter(Boolean)
      .join(" ");

    lines.push(
      "BEGIN:VEVENT",
      `UID:${character.id}@otanjoubi.local`,
      `DTSTAMP:${now}`,
      `DTSTART;VALUE=DATE:${date}`,
      "RRULE:FREQ=YEARLY",
      `SUMMARY:${escapeText(`Birthday: ${character.name}`)}`,
      `DESCRIPTION:${escapeText(description)}`,
      "TRANSP:TRANSPARENT",
      shows.length ? `CATEGORIES:${escapeText(shows[0])}` : "",
      "END:VEVENT",
    );
  }

  lines.push("END:VCALENDAR");
  return lines
    .filter((line) => line !== "")
    .map(fold)
    .join("\r\n");
}

export function downloadCalendar(
  entries: Character[],
  animeById: Map<number, Anime>,
  from: Today,
  filename: string,
): void {
  const ics = buildCalendar(entries, animeById, from);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
