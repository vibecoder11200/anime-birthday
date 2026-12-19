import type { Anime, Character } from "../types";
import { animeById } from "../lib/dataset";
import { CharacterCard } from "./CharacterCard";

interface ResultsProps {
  query: string;
  characters: Character[];
  onSelect: (character: Character) => void;
  onReset: () => void;
}

export function Results({ query, characters, onSelect, onReset }: ResultsProps) {
  const heading = query.trim() ? `“${query.trim()}”` : "Filtered characters";

  return (
    <section aria-labelledby="results-heading" className="fade-in">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Search</p>
          <h2 id="results-heading" className="mt-1 font-display text-2xl font-bold text-mist-50">
            {heading}
            <span className="ml-2 text-base font-medium text-mist-500">
              {characters.length} {characters.length === 1 ? "match" : "matches"}
            </span>
          </h2>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="cursor-pointer rounded-full border border-white/12 px-3.5 py-2 text-xs font-semibold text-mist-300 transition-colors hover:border-sakura-300/50 hover:text-mist-50"
        >
          Clear search
        </button>
      </div>

      {characters.length === 0 ? (
        <div className="surface rounded-2xl p-10 text-center">
          <p className="font-display text-lg font-bold text-mist-100">No birthdays found</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-mist-400">
            Try a shorter query, a star sign such as “Aries”, or clear the anime filter to widen the
            search.
          </p>
          <button
            type="button"
            onClick={onReset}
            className="mt-5 cursor-pointer rounded-full bg-sakura-400 px-4 py-2 text-xs font-bold text-ink-950 transition-colors hover:bg-sakura-300"
          >
            Reset everything
          </button>
        </div>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {characters.map((character) => (
            <CharacterCard
              key={character.id}
              character={character}
              anime={resolveAnime(character)}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function resolveAnime(character: Character): Anime | null {
  if (character.primaryAnimeId !== null) {
    const show = animeById.get(character.primaryAnimeId);
    if (show) return show;
  }
  const first = character.animeIds[0];
  return first ? (animeById.get(first) ?? null) : null;
}
