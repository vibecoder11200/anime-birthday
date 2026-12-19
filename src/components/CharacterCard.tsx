import { Heart, Star } from "lucide-react";
import type { Anime, Character } from "../types";
import { MONTHS_SHORT } from "../lib/date";
import { Avatar } from "./Avatar";

interface CharacterCardProps {
  character: Character;
  anime: Anime | null;
  onSelect: (character: Character) => void;
}

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

export function CharacterCard({ character, anime, onSelect }: CharacterCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(character)}
      className="surface card-lift group flex w-full cursor-pointer items-center gap-3 rounded-2xl p-3 text-left"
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
          {anime?.title ?? "Unknown series"}
        </span>
        <span className="mt-1 flex items-center gap-2 text-[0.68rem] text-mist-400">
          <span className="font-semibold text-sakura-300">
            {MONTHS_SHORT[character.month - 1]} {character.day}
          </span>
          <span aria-hidden="true" className="text-mist-500/60">
            ·
          </span>
          <span>
            {character.zodiacGlyph} {character.zodiac}
          </span>
          {character.favourites > 0 && (
            <span className="ml-auto inline-flex items-center gap-0.5 text-mist-500">
              <Heart className="size-3" aria-hidden="true" />
              {compact.format(character.favourites)}
            </span>
          )}
        </span>
      </span>

      <span className="grid w-10 shrink-0 place-items-center rounded-lg border border-white/8 bg-white/[0.04] py-1">
        <span className="font-display text-sm leading-none font-bold text-mist-100 tabular-nums">
          {character.day}
        </span>
        <span className="text-[0.52rem] font-bold tracking-[0.08em] uppercase text-mist-500">
          {MONTHS_SHORT[character.month - 1]}
        </span>
      </span>
    </button>
  );
}
