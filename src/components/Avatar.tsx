import { useState } from "react";
import type { Character } from "../types";

const sizes = {
  cell: "size-8 text-[0.62rem]",
  xs: "size-7 text-[0.6rem]",
  sm: "size-9 text-xs",
  md: "size-12 text-sm",
  lg: "size-16 text-base",
  xl: "size-24 text-xl",
} as const;

type Size = keyof typeof sizes;

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}

interface AvatarProps {
  character: Character;
  size?: Size;
  className?: string;
}

export function Avatar({ character, size = "sm", className = "" }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const ring = "ring-2 ring-ink-950";

  if (!character.image || failed) {
    return (
      <span
        aria-hidden="true"
        className={`${sizes[size]} inline-flex shrink-0 items-center justify-center rounded-full bg-ink-700 font-semibold text-mist-300 ${ring} ${className}`}
      >
        {initials(character.name)}
      </span>
    );
  }

  return (
    <img
      src={character.image}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`${sizes[size]} shrink-0 rounded-full object-cover object-top ${ring} ${className}`}
    />
  );
}

export function AvatarStack({
  characters,
  max = 4,
  size = "sm",
}: {
  characters: Character[];
  max?: number;
  size?: Size;
}) {
  const shown = characters.slice(0, max);
  const extra = characters.length - shown.length;

  return (
    <span className="flex items-center">
      {shown.map((character, index) => (
        <Avatar
          key={character.id}
          character={character}
          size={size}
          className={index === 0 ? "" : "-ml-2"}
        />
      ))}
      {extra > 0 && (
        <span
          className={`${sizes[size]} -ml-2 inline-flex shrink-0 items-center justify-center rounded-full bg-ink-800 text-[0.65rem] font-bold text-mist-300 ring-2 ring-ink-950`}
        >
          +{extra}
        </span>
      )}
    </span>
  );
}

/** Rectangular portrait for detail views, where a circular crop loses too much of the art. */
export function Portrait({ character, className = "" }: { character: Character; className?: string }) {
  const [failed, setFailed] = useState(false);

  if (!character.image || failed) {
    return (
      <div
        className={`grid aspect-[3/4] place-items-center rounded-2xl bg-ink-800 font-display text-4xl font-bold text-mist-400 ring-1 ring-white/10 ${className}`}
        aria-hidden="true"
      >
        {initials(character.name)}
      </div>
    );
  }

  return (
    <img
      src={character.image}
      alt={`${character.name} portrait`}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`aspect-[3/4] w-full rounded-2xl object-cover object-top ring-1 ring-white/10 ${className}`}
    />
  );
}
