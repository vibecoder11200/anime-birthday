import { ExternalLink } from "lucide-react";
import { dataset } from "../lib/dataset";

interface FooterProps {
  generatedAt: string;
}

export function Footer({ generatedAt }: FooterProps) {
  const date = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(generatedAt));

  return (
    <footer className="mt-16 border-t border-white/8 py-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-md">
          <p className="flex items-center gap-2 font-display text-sm font-bold text-mist-100">
            <span className="grid size-7 place-items-center rounded-lg bg-sakura-400 text-[0.7rem] font-black text-ink-950">
              誕
            </span>
            Otanjoubi
          </p>
          <p className="mt-2 text-[0.72rem] leading-relaxed text-mist-500">
            A birthday almanac for {dataset.meta.listOwner}&rsquo;s MyAnimeList. Rosters and birthdays come
            from AniList and MyAnimeList; scores and tags are the list owner&rsquo;s own. Fan project,
            unaffiliated with either site.
          </p>
        </div>

        <div className="flex flex-col gap-2 text-[0.72rem]">
          <p className="eyebrow">Sources</p>
          <a
            href={dataset.meta.listUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1.5 text-mist-400 transition-colors hover:text-sakura-300"
          >
            MyAnimeList list <ExternalLink className="size-3" aria-hidden="true" />
          </a>
          <a
            href="https://anilist.co"
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1.5 text-mist-400 transition-colors hover:text-sakura-300"
          >
            AniList GraphQL <ExternalLink className="size-3" aria-hidden="true" />
          </a>
          <p className="mt-1 text-mist-500">
            {dataset.meta.animeCount} anime · {dataset.meta.characterCount} birthdays · snapshot {date}
          </p>
        </div>
      </div>
    </footer>
  );
}
