// Merges the AniList roster with the MAL main-cast fallback into the single JSON the app ships.
// AniList is authoritative for names, images and rosters; MAL fills birthdays AniList lacks and
// supplies the owner's own scores and tags from the MAL list export.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const DATA = path.join(ROOT, "scripts", "data");
const OUT = path.join(ROOT, "src", "data");

// Each entry is the last day of the sign it names; anything after 22 December falls to Capricorn.
const ZODIAC = [
  { end: [1, 20], name: "Capricorn", glyph: "♑" },
  { end: [2, 19], name: "Aquarius", glyph: "♒" },
  { end: [3, 21], name: "Pisces", glyph: "♓" },
  { end: [4, 20], name: "Aries", glyph: "♈" },
  { end: [5, 21], name: "Taurus", glyph: "♉" },
  { end: [6, 21], name: "Gemini", glyph: "♊" },
  { end: [7, 23], name: "Cancer", glyph: "♋" },
  { end: [8, 23], name: "Leo", glyph: "♌" },
  { end: [9, 23], name: "Virgo", glyph: "♍" },
  { end: [10, 23], name: "Libra", glyph: "♎" },
  { end: [11, 22], name: "Scorpio", glyph: "♏" },
  { end: [12, 22], name: "Sagittarius", glyph: "♐" },
];

function zodiacOf(month, day) {
  for (const sign of ZODIAC) {
    const [endMonth, endDay] = sign.end;
    if (month < endMonth || (month === endMonth && day < endDay)) {
      return { name: sign.name, glyph: sign.glyph };
    }
  }
  return { name: "Capricorn", glyph: "♑" };
}

// MAL writes "Forger, Yor"; AniList writes "Yor Forger". Normalise both to a comparable key.
function normalizeName(name) {
  const cleaned = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\(.*?\)/g, " ")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (cleaned.includes(",")) {
    const [last, first] = cleaned.split(",").map((part) => part.trim());
    return `${first} ${last}`.trim();
  }
  return cleaned;
}

function namesMatch(a, b) {
  if (!a || !b) return false;
  if (a === b) return true;
  const ta = a.split(" ").filter(Boolean);
  const tb = b.split(" ").filter(Boolean);
  if (ta.length < 2 || tb.length < 2) return false;
  const shared = ta.filter((t) => tb.includes(t));
  return shared.length >= Math.min(ta.length, tb.length) - 1;
}

const ROLE_MAP = {
  MAIN: "main",
  Main: "main",
  SUPPORTING: "supporting",
  Supporting: "supporting",
  BACKGROUND: "background",
  Background: "background",
};

function validBirthday(month, day) {
  return (
    Number.isInteger(month) &&
    Number.isInteger(day) &&
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= 31
  );
}

async function main() {
  await mkdir(OUT, { recursive: true });

  const list = JSON.parse(await readFile(path.join(DATA, "mal-list-raw.json"), "utf8"));
  const anilist = JSON.parse(await readFile(path.join(DATA, "raw-anilist.json"), "utf8"));
  const malMain = JSON.parse(await readFile(path.join(DATA, "raw-mal-main.json"), "utf8"));

  const byMalId = new Map(anilist.map((entry) => [entry.malId, entry]));
  const malById = new Map(malMain.map((entry) => [entry.malId, entry]));

  const anime = [];
  /** @type {Map<string, any>} */
  const characters = new Map();
  let droppedWithoutBirthday = 0;

  for (const item of list) {
    const anilistEntry = byMalId.get(item.anime_id);
    const malEntry = malById.get(item.anime_id);
    const media = anilistEntry?.media ?? null;

    anime.push({
      malId: item.anime_id,
      anilistId: media?.id ?? null,
      title: item.anime_title_eng || item.anime_title,
      titleRomaji: media?.title?.romaji ?? item.anime_title,
      titleNative: media?.title?.native ?? null,
      titleEnglish: media?.title?.english ?? item.anime_title_eng ?? null,
      cover: media?.coverImage?.large ?? null,
      banner: media?.bannerImage ?? null,
      year: media?.seasonYear ?? null,
      episodes: item.anime_num_episodes ?? media?.episodes ?? null,
      watched: item.num_watched_episodes ?? null,
      malScore: item.score || null,
      anilistScore: media?.averageScore ?? null,
      tags: item.tags ? item.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
      malUrl: `https://myanimelist.net/anime/${item.anime_id}`,
      anilistUrl: media?.siteUrl ?? null,
    });

    const roster = anilistEntry?.characters ?? [];
    const malChars = malEntry?.characters ?? [];

    // AniList pass.
    for (const edge of roster) {
      const node = edge.node;
      const month = node.dateOfBirth?.month;
      const day = node.dateOfBirth?.day;
      if (!validBirthday(month, day)) {
        if (node.name?.full) droppedWithoutBirthday += 1;
        continue;
      }
      const id = `al-${node.id}`;
      const existing = characters.get(id);
      const appearance = { malId: item.anime_id, role: ROLE_MAP[edge.role] ?? "supporting" };
      if (existing) {
        if (!existing.animeIds.includes(item.anime_id)) existing.animeIds.push(item.anime_id);
        if (!existing.appearances.some((a) => a.malId === item.anime_id)) existing.appearances.push(appearance);
        continue;
      }
      characters.set(id, {
        id,
        name: node.name.full,
        native: node.name.native ?? null,
        image: node.image?.large ?? node.image?.medium ?? null,
        month,
        day,
        favourites: node.favourites ?? 0,
        age: node.age ?? null,
        gender: node.gender ?? null,
        malUrl: null,
        anilistUrl: node.siteUrl ?? null,
        source: "anilist",
        animeIds: [item.anime_id],
        appearances: [appearance],
      });
    }

    // MAL pass: only characters this list's roster still lacks a birthday for.
    const anilistNames = roster
      .filter((edge) => validBirthday(edge.node.dateOfBirth?.month, edge.node.dateOfBirth?.day))
      .map((edge) => ({ id: `al-${edge.node.id}`, key: normalizeName(edge.node.name.full) }));

    for (const malChar of malChars) {
      const malKey = normalizeName(malChar.name);
      const match = anilistNames.find((candidate) => namesMatch(candidate.key, malKey));
      if (match) {
        // AniList already carries a birthday for this person; nothing to add.
        continue;
      }

      const anilistUnmatched = roster.find(
        (edge) =>
          !validBirthday(edge.node.dateOfBirth?.month, edge.node.dateOfBirth?.day) &&
          namesMatch(normalizeName(edge.node.name.full), malKey),
      );

      if (anilistUnmatched && malChar.birthday) {
        // Enrich the existing AniList character instead of creating a duplicate.
        const id = `al-${anilistUnmatched.node.id}`;
        const existing = characters.get(id);
        const appearance = { malId: item.anime_id, role: ROLE_MAP[malChar.role] ?? "supporting" };
        if (existing) {
          if (!existing.animeIds.includes(item.anime_id)) existing.animeIds.push(item.anime_id);
          if (!existing.appearances.some((a) => a.malId === item.anime_id)) existing.appearances.push(appearance);
        } else {
          characters.set(id, {
            id,
            name: anilistUnmatched.node.name.full,
            native: anilistUnmatched.node.name.native ?? null,
            image: anilistUnmatched.node.image?.large ?? malChar.image ?? null,
            month: malChar.birthday.month,
            day: malChar.birthday.day,
            favourites: anilistUnmatched.node.favourites ?? 0,
            age: null,
            gender: null,
            malUrl: malChar.url,
            anilistUrl: anilistUnmatched.node.siteUrl ?? null,
            source: "mal+anilist",
            animeIds: [item.anime_id],
            appearances: [appearance],
          });
        }
        continue;
      }

      if (!malChar.birthday) continue;

      const id = `mal-${malChar.id}`;
      const existing = characters.get(id);
      const appearance = { malId: item.anime_id, role: ROLE_MAP[malChar.role] ?? "supporting" };
      if (existing) {
        if (!existing.animeIds.includes(item.anime_id)) existing.animeIds.push(item.anime_id);
        if (!existing.appearances.some((a) => a.malId === item.anime_id)) existing.appearances.push(appearance);
        continue;
      }
      characters.set(id, {
        id,
        name: malChar.name.includes(",")
          ? malChar.name.split(",").map((p) => p.trim()).reverse().join(" ")
          : malChar.name,
        native: null,
        image: malChar.image,
        month: malChar.birthday.month,
        day: malChar.birthday.day,
        favourites: 0,
        age: null,
        gender: null,
        malUrl: malChar.url,
        anilistUrl: null,
        source: "mal",
        animeIds: [item.anime_id],
        appearances: [appearance],
      });
    }
  }

  const animeScore = new Map(anime.map((a) => [a.malId, a.malScore ?? 0]));
  const animeOrder = new Map(anime.map((a, i) => [a.malId, i]));

  const roster = [...characters.values()].map((character) => {
    const zodiac = zodiacOf(character.month, character.day);
    const mains = character.appearances.filter((a) => a.role === "main");
    const pool = mains.length ? mains : character.appearances;
    const primary = [...pool].sort(
      (a, b) => (animeOrder.get(a.malId) ?? 0) - (animeOrder.get(b.malId) ?? 0),
    )[0];
    return {
      ...character,
      zodiac: zodiac.name,
      zodiacGlyph: zodiac.glyph,
      primaryAnimeId: primary?.malId ?? null,
      userScore: primary ? animeScore.get(primary.malId) || null : null,
      role: primary?.role ?? "supporting",
    };
  });

  roster.sort((a, b) => a.month - b.month || a.day - b.day || b.favourites - a.favourites);

  const dataset = {
    meta: {
      generatedAt: new Date().toISOString(),
      listOwner: "HA_SENPAI",
      listUrl: "https://myanimelist.net/animelist/HA_SENPAI",
      sources: ["AniList GraphQL", "MyAnimeList"],
      animeCount: anime.length,
      characterCount: roster.length,
      charactersWithoutBirthday: droppedWithoutBirthday,
    },
    anime,
    characters: roster,
  };

  await writeFile(path.join(OUT, "birthdays.json"), `${JSON.stringify(dataset)}\n`);

  const bySource = roster.reduce((acc, c) => ({ ...acc, [c.source]: (acc[c.source] ?? 0) + 1 }), {});
  console.log(`anime: ${anime.length}`);
  console.log(`characters with birthday: ${roster.length} (${JSON.stringify(bySource)})`);
  console.log(`characters skipped without birthday: ${droppedWithoutBirthday}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
