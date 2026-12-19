import type { RefObject } from "react";
import { Search, X } from "lucide-react";

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  inputRef: RefObject<HTMLInputElement | null>;
}

export function SearchField({ value, onChange, inputRef }: SearchFieldProps) {
  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-mist-500"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search characters or anime"
        aria-label="Search characters, anime or star signs"
        className="w-full appearance-none rounded-full border border-white/12 bg-white/5 py-2.5 pr-16 pl-10 text-sm text-mist-100 transition-colors placeholder:text-mist-500 hover:border-white/20 focus:border-sakura-300/60 focus:bg-white/8 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button
          type="button"
          onClick={() => {
            onChange("");
            inputRef.current?.focus();
          }}
          aria-label="Clear search"
          className="absolute top-1/2 right-2.5 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-mist-400 transition-colors hover:bg-white/10 hover:text-mist-100"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      ) : (
        <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-md border border-white/12 bg-black/30 px-1.5 py-0.5 font-sans text-[0.65rem] font-semibold text-mist-500 sm:block">
          /
        </kbd>
      )}
    </div>
  );
}
