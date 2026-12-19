---
title: "Anime birthday almanac for HA_SENPAI's 37-title list"
date: 2026-12-19
summary: "Built a static React almanac over an AniList+MAL dataset of 265 character birthdays; verified with typecheck, build, render-check and ICS assertions."
---

# Anime birthday almanac for HA_SENPAI's 37-title list

## What happened
- Scraped the public MAL list page → 37 anime entries (`scripts/data/mal-list-raw.json`).
- Jikan (`api.jikan.moe`) was unreachable from this network (IPv4 and IPv6 timeouts); AniList GraphQL
  responded, so rosters came from `Media.characters` with `sort:[ROLE,RELEVANCE,ID]` and cached per
  anime/page.
- MAL character pages were scraped as a second birthday layer. First parse matched only `Birthdate:`
  and returned zeros; MAL uses `Birthday:` for most pages, including multi-date strings such as
  `Birthday: July 7th (2011), June 15th (1999)`. Fixed the regex to accept both labels and take the
  first date.
- Merge (`scripts/build-dataset.mjs`) dedupes by AniList id, so five Rent-a-Girlfriend seasons collapse
  to one cast, and only lets MAL fill birthdays AniList lacks after normalising `Forger, Yor` →
  `yor forger` inside the same series. Result: 265 characters with 0 duplicates and 0 MAL-only additions
  (MAL main-cast birthdays were all already covered), 1489 roster entries skipped because no published
  birthday exists.
- UI: Vite + React 19 + Tailwind v4, ink/sakura/gold tokens, Zen Maru Gothic + Manrope, month calendar
  with avatar cells, 60-day rail, search (name/native/anime/zodiac), role + series filters, native
  `<dialog>` character sheet, RFC 5545 export with yearly recurrence.

## Decision
- Prefer AniList when both sources disagree; expose the source in the character sheet instead of
  merging silently.
- Drop characters without a published birthday rather than inventing dates; the hero copy states this
  so 265 reads as coverage, not a bug.
- Keep the dataset compiled at build time (no runtime API) so the site is deployable as static files.

## Verification
- `npx tsc --noEmit` and `npm run build` pass (430 kB JS / 42 kB CSS).
- Ad-hoc check script: date helpers, month grid, ICS structure (one VEVENT per character, `RRULE:FREQ=YEARLY`,
  75-octet folding, name/date rollover), dataset sanity (valid dates, no duplicate name+date, every
  character mapped to a known anime) → all pass.
- `render-check.mjs` at 375/768/1440: 0 errors; remaining warnings are `sr-only` labels, one intentional
  truncation and 7-column calendar cells under 44px wide.
- Fixed during review: preflight `margin:0` broke native dialog centering; a native `<select>` widened the
  375px page by 144px; hero `<dd>` had a default 40px inline margin; avatar stacks overflowed cells.

## Next steps
- Deploy `dist/` to any static host.
- Refresh data with `npm run data` (caches under `scripts/data/cache*` are git-ignored).

> Historical work record — not durable authority. Prefer docs/specs/ADRs for current decisions.
