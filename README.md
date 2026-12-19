# Otanjoubi — anime birthday almanac

A birthday calendar for every character in [HA_SENPAI's MyAnimeList](https://myanimelist.net/animelist/HA_SENPAI):
37 anime, 265 characters with a recorded birthday, sorted into a year you can actually scroll.

Built with Vite, React 19, TypeScript and Tailwind CSS v4. The dataset is compiled at build time, so
the app ships as static files with no API calls at runtime.

## What it does

- **Month calendar** — a seven-column grid where each day carries the portraits of everyone born that
  day. Selecting a day opens the full list and offers an `.ics` export for that date.
- **Next up rail** — the coming 60 days, grouped by date, nearest first.
- **Search** — matches character names (Latin and native), anime titles and star signs.
- **Filters** — by series and by cast role (main or supporting), applied to both the calendar and the rail.
- **Character sheet** — birthday, star sign, favourite count, every listed season the character appears
  in, your own MAL score for that title, and links to MyAnimeList/AniList.
- **Calendar export** — one `.ics` with a yearly recurring event per character, or a single character.
- Keyboard support: `/` focuses search, `Escape` closes dialogs, the modal is a native `<dialog>`.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + static build into dist/
npm run preview    # serve the build
```

## Deploy

The site is static output in `dist/`, so any static host works. For Vercel with the CLI — including the
Windows-specific pitfalls, the prompt-by-prompt first deploy, verification checklist and rollback —
see [`docs/deploy-vercel.md`](docs/deploy-vercel.md). `vercel.json` and `.vercelignore` are already in
the repo, so `vercel --prod` is the whole command.

## Data pipeline

`src/data/birthdays.json` is generated, not hand-edited. Three scripts rebuild it:

```bash
npm run data:anilist   # every character of every listed anime, via AniList GraphQL
npm run data:mal       # main cast birthdays from MyAnimeList character pages
npm run data:build     # merge both sources into src/data/birthdays.json
npm run data           # all three in order
```

How the merge works:

1. AniList is authoritative for rosters, names, portraits, favourites and birthdays. Characters are
   deduplicated by AniList id, so the five *Rent-a-Girlfriend* seasons collapse into one cast.
2. MyAnimeList pages are scraped for characters whose MAL page lists a birthday AniList does not have.
   Names are normalised (`Forger, Yor` → `yor forger`) and matched inside the same series before
   anything is added, so no duplicate people appear.
3. MAL supplies the owner's scores and tags from the list page itself.

Responses are cached under `scripts/data/cache*` (git-ignored), so re-running is cheap and resumable.
The scrapers self-throttle: AniList at roughly one request per second with `429` backoff, MAL pages one
per second with retry.

### Coverage and honesty

Only characters with a published birthday are included — everything else is skipped rather than
inferred, which is why the app reports 265 entries rather than "everyone in the list". Shows such as
*One-Punch Man* and *Spy x Family* have almost no canon birthdays, so their cards say 0 or 1 instead of
inventing dates. AniList occasionally lists a different day than MAL for the same character; the AniList
value wins and the source is shown in the character sheet.

## Project shape

```text
scripts/fetch-anilist.mjs     AniList roster + birthday collection
scripts/fetch-mal-main.mjs    MyAnimeList character-page scrape
scripts/build-dataset.mjs     merge, dedupe, zodiac, primary series
src/data/birthdays.json       generated dataset consumed by the app
src/lib/date.ts               month grids, day distance, formatting
src/lib/dataset.ts            lookups, day buckets, search, upcoming groups
src/lib/ics.ts                RFC 5545 export with yearly recurrence
src/components/               header, hero, calendar, rail, dialogs, roster
```

Design tokens live in `src/index.css` under Tailwind v4's `@theme`: an ink-indigo surface, sakura and
gold accents, Zen Maru Gothic for display type and Manrope for UI text. All animation respects
`prefers-reduced-motion`.

Fan project. Roster and birthday data belong to AniList and MyAnimeList; it is not affiliated with
either.
