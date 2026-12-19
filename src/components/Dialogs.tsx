import { CalendarPlus, ExternalLink, Heart, Star } from "lucide-react";
import type { Character } from "../types";
import { animeByCharacter } from "../lib/dataset";
import { formatDayMonth, WEEKDAYS, weekdayIndex } from "../lib/date";
import { Avatar, Portrait } from "./Avatar";
import { Modal } from "./Modal";

interface DayDialogProps {
  open: boolean;
  month: number;
  day: number;
  year: number;
  characters: Character[];
  onClose: () => void;
  onSelectCharacter: (character: Character) => void;
  onExportDay: () => void;
}

export function DayDialog({
  open,
  month,
  day,
  year,
  characters,
  onClose,
  onSelectCharacter,
  onExportDay,
}: DayDialogProps) {
  const weekday = WEEKDAYS[weekdayIndex(year, month, day)];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={formatDayMonth(month, day)}
      subtitle={`${weekday} · ${characters.length} ${characters.length === 1 ? "birthday" : "birthdays"}`}
    >
      <ul className="flex max-h-[60vh] flex-col gap-1.5 overflow-y-auto pr-1">
        {characters.map((character) => {
          const shows = animeByCharacter.get(character.id) ?? [];
          return (
            <li key={character.id}>
              <button
                type="button"
                onClick={() => onSelectCharacter(character)}
                className="group flex w-full cursor-pointer items-center gap-3 rounded-xl border border-transparent px-2 py-2 text-left transition-colors hover:border-white/10 hover:bg-white/[0.05]"
              >
                <Avatar character={character} size="md" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className="truncate font-semibold text-mist-50 group-hover:text-sakura-200">
                      {character.name}
                    </span>
                    {character.role === "main" && (
                      <Star className="size-3 shrink-0 text-gold-400" aria-label="Main character" />
                    )}
                  </span>
                  <span className="mt-0.5 block truncate text-[0.7rem] text-mist-500">
                    {shows[0]?.title ?? "Unknown series"}
                  </span>
                </span>
                <span className="shrink-0 text-[0.68rem] font-medium text-mist-400">
                  {character.zodiacGlyph} {character.zodiac}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/8 pt-4">
        <p className="flex items-center gap-1.5 text-[0.7rem] text-mist-500">
          <Heart className="size-3.5 text-sakura-400" aria-hidden="true" />
          Sorted by AniList favourites
        </p>
        <button
          type="button"
          onClick={onExportDay}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/12 bg-white/5 px-3 py-2 text-xs font-semibold text-mist-200 transition-colors hover:border-sakura-300/50 hover:text-mist-50"
        >
          <CalendarPlus className="size-3.5 text-sakura-300" aria-hidden="true" />
          Export this day
        </button>
      </div>
    </Modal>
  );
}

interface CharacterDialogProps {
  character: Character | null;
  onClose: () => void;
  onExport: (character: Character) => void;
}

export function CharacterDialog({ character, onClose, onExport }: CharacterDialogProps) {
  if (!character) {
    return <Modal open={false} onClose={onClose} title="">{null}</Modal>;
  }

  const shows = animeByCharacter.get(character.id) ?? [];
  const sourceLabel =
    character.source === "mal"
      ? "MyAnimeList"
      : character.source === "mal+anilist"
        ? "MyAnimeList, mirrored on AniList"
        : "AniList";

  return (
    <Modal
      open
      onClose={onClose}
      width="wide"
      title={character.name}
      subtitle={`${character.role === "main" ? "Main cast" : "Supporting cast"} · ${shows.length} ${
        shows.length === 1 ? "title" : "titles"
      }`}
    >
      <div className="grid gap-5 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
        <div className="relative">
          <Portrait character={character} />
          <div className="absolute inset-x-2 bottom-2 flex items-center justify-between rounded-xl bg-ink-950/75 px-2.5 py-1.5 backdrop-blur">
            <span className="text-[0.65rem] font-semibold tracking-wide text-mist-300 uppercase">
              {character.zodiacGlyph} {character.zodiac}
            </span>
            {character.favourites > 0 && (
              <span className="inline-flex items-center gap-1 text-[0.68rem] font-semibold text-sakura-300">
                <Heart className="size-3" aria-hidden="true" />
                {character.favourites.toLocaleString("en")}
              </span>
            )}
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex items-end gap-4">
            <p className="font-display text-5xl leading-none font-black text-mist-50 tabular-nums">
              {character.day}
            </p>
            <p className="pb-1 text-sm font-semibold tracking-wide text-mist-300 uppercase">
              {formatDayMonth(character.month, character.day).replace(/\d+\s/, "")}
            </p>
          </div>
          <p className="mt-1 text-sm text-mist-500">
            Born on {formatDayMonth(character.month, character.day)}
            {character.age ? ` · Age ${character.age}` : ""}
            {character.gender ? ` · ${character.gender}` : ""}
          </p>
          {character.native && (
            <p className="mt-1 font-display text-sm text-mist-400">{character.native}</p>
          )}

          <h3 className="mt-5 text-[0.7rem] font-bold tracking-[0.14em] text-mist-500 uppercase">
            Appears in
          </h3>
          <ul className="mt-2 flex flex-col gap-1.5">
            {shows.map((show) => (
              <li key={show.malId}>
                <a
                  href={show.malUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group flex items-center gap-2.5 rounded-lg border border-transparent px-1.5 py-1.5 transition-colors hover:border-white/10 hover:bg-white/[0.05]"
                >
                  {show.cover && (
                    <img
                      src={show.cover}
                      alt=""
                      loading="lazy"
                      className="h-10 w-8 shrink-0 rounded object-cover ring-1 ring-white/10"
                    />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-mist-200 group-hover:text-sakura-200">
                      {show.title}
                    </span>
                    <span className="block text-[0.65rem] text-mist-500">
                      {show.year ?? "—"} · {show.episodes ?? "?"} ep
                      {show.watched !== null ? ` · watched ${show.watched}` : ""}
                    </span>
                  </span>
                  {show.malScore ? (
                    <span
                      title="Your MyAnimeList score"
                      className="inline-flex shrink-0 items-center gap-1 rounded-md bg-gold-400/15 px-1.5 py-0.5 text-[0.65rem] font-bold text-gold-300"
                    >
                      <Star className="size-2.5" aria-hidden="true" />
                      {show.malScore}/10
                    </span>
                  ) : null}
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onExport(character)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-sakura-400 px-3.5 py-2 text-xs font-bold text-ink-950 transition-colors hover:bg-sakura-300"
            >
              <CalendarPlus className="size-3.5" aria-hidden="true" />
              Add birthday to calendar
            </button>
            {character.malUrl && (
              <a
                href={character.malUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-2 text-xs font-semibold text-mist-300 transition-colors hover:border-white/25 hover:text-mist-50"
              >
                MyAnimeList
                <ExternalLink className="size-3" aria-hidden="true" />
              </a>
            )}
            {character.anilistUrl && (
              <a
                href={character.anilistUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-2 text-xs font-semibold text-mist-300 transition-colors hover:border-white/25 hover:text-mist-50"
              >
                AniList
                <ExternalLink className="size-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>

      <p className="mt-4 border-t border-white/8 pt-3 text-[0.68rem] text-mist-500">
        Birthday from {sourceLabel}
        {character.favourites > 0
          ? ` · ${character.favourites.toLocaleString("en")} favourites`
          : ""}
      </p>
    </Modal>
  );
}
