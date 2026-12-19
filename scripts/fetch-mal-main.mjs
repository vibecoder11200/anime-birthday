// Second data layer: MyAnimeList character pages carry free-text birthdates that AniList
// often lacks. Only main characters are fetched (supporting cast runs to thousands per show),
// and every response is cached so the run can be resumed.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const DATA = path.join(ROOT, "scripts", "data");
const CACHE = path.join(DATA, "cache-mal");
const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36";
const DELAY_MS = 1100;
const MAX_SUPPORTING = 10;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchCached(key, url, attempt = 1) {
  const file = path.join(CACHE, `${key}.html`);
  if (existsSync(file)) return readFile(file, "utf8");

  const res = await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "en-US,en" } });
  if (res.status === 429 || res.status === 403 || res.status >= 500) {
    if (attempt > 5) throw new Error(`MAL refused ${url}: ${res.status}`);
    const wait = attempt * 8;
    console.warn(`  ${res.status} on ${url}; waiting ${wait}s`);
    await sleep(wait * 1000);
    return fetchCached(key, url, attempt + 1);
  }
  if (!res.ok) throw new Error(`MAL ${res.status} for ${url}`);

  const html = await res.text();
  await writeFile(file, html);
  await sleep(DELAY_MS);
  return html;
}

const NAMED_ROLE =
  /h3_characters_voice_actors"><a href="https:\/\/myanimelist\.net\/character\/(\d+)\/[^"]*">([^<]+)<\/a><\/h3>\s*<div class="spaceit_pad">\s*<small>([^<]+)<\/small>/g;

function parseRoster(html) {
  const seen = new Map();
  for (const [, id, name, role] of html.matchAll(NAMED_ROLE)) {
    if (!seen.has(id)) seen.set(id, { id: Number(id), name: name.trim(), role: role.trim() });
  }
  return [...seen.values()];
}

const MONTHS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

function parseBirthday(html) {
  const text = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ");
  // MAL writes either "Birthdate:" or "Birthday:", sometimes listing several dates; take the first.
  const match = text.match(/Birth(?:date|day):\s*([A-Za-z]+)\s+(\d{1,2})/);
  if (!match) return null;
  const month = MONTHS.indexOf(match[1].toLowerCase());
  const day = Number(match[2]);
  if (month < 0 || day < 1 || day > 31) return null;
  return { month: month + 1, day };
}

function parseImage(html) {
  const match = html.match(/<img[^>]*alt="[^"]*"[^>]*data-src="(https:\/\/cdn\.myanimelist\.net\/[^"]*characters[^"]*)"/);
  return match ? match[1] : null;
}

async function main() {
  await mkdir(CACHE, { recursive: true });
  const anime = JSON.parse(await readFile(path.join(DATA, "raw-anilist.json"), "utf8"));
  const result = [];

  for (const [i, show] of anime.entries()) {
    const url = `https://myanimelist.net/anime/${show.malId}/characters`;
    console.log(`[${i + 1}/${anime.length}] ${show.malId} ${show.malTitle}`);
    const html = await fetchCached(`roster-${show.malId}`, url);
    const roster = parseRoster(html);
    const main = roster.filter((c) => c.role === "Main");
    const supporting = roster.filter((c) => c.role === "Supporting").slice(0, MAX_SUPPORTING);
    const picked = [...main, ...supporting];

    const characters = [];
    for (const character of picked) {
      const page = await fetchCached(
        `char-${character.id}`,
        `https://myanimelist.net/character/${character.id}`,
      );
      characters.push({
        ...character,
        birthday: parseBirthday(page),
        image: parseImage(page),
        url: `https://myanimelist.net/character/${character.id}`,
      });
    }

    const found = characters.filter((c) => c.birthday);
    console.log(`  roster ${roster.length}, main ${main.length}, birthdays ${found.length}`);
    result.push({ malId: show.malId, malTitle: show.malTitle, characters });
  }

  await writeFile(path.join(DATA, "raw-mal-main.json"), JSON.stringify(result, null, 2));
  console.log(`\nDone. ${result.reduce((n, a) => n + a.characters.length, 0)} pages fetched`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
