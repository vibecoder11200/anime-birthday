import type { RefObject } from "react";
import { Download, Sparkles } from "lucide-react";
import { SearchField } from "./SearchField";

interface HeaderProps {
  query: string;
  onQueryChange: (value: string) => void;
  onExport: () => void;
  inputRef: RefObject<HTMLInputElement | null>;
}

export function Header({ query, onQueryChange, onExport, inputRef }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/8 bg-ink-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1180px] flex-wrap items-center gap-x-6 gap-y-3 px-5 py-3.5 sm:px-8">
        <a href="#top" className="flex items-center gap-3 no-underline">
          <span className="grid size-10 place-items-center rounded-2xl bg-sakura-400 font-display text-lg font-black text-ink-950 shadow-[0_8px_24px_-12px_oklch(0.72_0.155_355_/_0.9)]">
            誕
          </span>
          <span className="leading-tight">
            <span className="block font-display text-lg font-bold tracking-tight text-mist-50">
              Otanjoubi
            </span>
            <span className="block text-[0.6875rem] font-medium tracking-[0.16em] text-mist-500 uppercase">
              Birthday almanac
            </span>
          </span>
        </a>

        <div className="order-last w-full sm:order-none sm:ml-auto sm:w-auto sm:flex-1 sm:max-w-md">
          <SearchField value={query} onChange={onQueryChange} inputRef={inputRef} />
        </div>

        <div className="ml-auto flex items-center gap-2 sm:ml-0">
          <button
            type="button"
            onClick={onExport}
            className="group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-white/12 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-mist-200 transition-colors hover:border-sakura-300/50 hover:bg-white/10 hover:text-mist-50"
          >
            <Download className="size-4 text-sakura-300" aria-hidden="true" />
            <span className="hidden sm:inline">Export .ics</span>
            <span className="sr-only sm:hidden">Export all birthdays as a calendar file</span>
          </button>
          <a
            href="https://myanimelist.net/animelist/HA_SENPAI"
            target="_blank"
            rel="noreferrer noopener"
            className="hidden size-10 place-items-center rounded-full border border-white/12 bg-white/5 text-mist-300 transition-colors hover:border-gold-300/50 hover:text-gold-300 md:grid"
            aria-label="Open HA_SENPAI's MyAnimeList profile"
          >
            <Sparkles className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}
