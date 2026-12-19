// Enumerates every character of every anime in the MAL list through AniList's GraphQL API.
// Raw responses are cached so re-runs are cheap and the dataset stays reproducible.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const DATA = path.join(ROOT, "scripts", "data");
const CACHE = path.join(DATA, "cache");
const ENDPOINT = "https://graphql.anilist.co";
const PER_PAGE = 50;
const MAX_PAGES = 16;
const DELAY_MS = 1150;

const MEDIA_QUERY = `
query ($idMal: Int) {
  Media(idMal: $idMal, type: ANIME) {
    id
    idMal
    title { romaji english native }
    format
    episodes
    seasonYear
    coverImage { extraLarge large }
    bannerImage
    averageScore
    popularity
    siteUrl
  }
}`;

const CHARACTERS_QUERY = `
query ($idMal: Int, $page: Int, $perPage: Int) {
  Media(idMal: $idMal, type: ANIME) {
    characters(sort: [ROLE, RELEVANCE, ID], page: $page, perPage: $perPage) {
      pageInfo { currentPage hasNextPage total }
      edges {
        role
        node {
          id
          name { full native alternative }
          dateOfBirth { month day }
          age
          gender
          favourites
          image { large medium }
          siteUrl
        }
      }
    }
  }
}`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function gql(query, variables, attempt = 1) {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ query, variables }),
  });

  if (res.status === 429 || res.status >= 500) {
    if (attempt > 6) throw new Error(`AniList kept failing: ${res.status}`);
    const retryAfter = Number(res.headers.get("retry-after")) || attempt * 5;
    console.warn(`  throttled (${res.status}); waiting ${retryAfter}s`);
    await sleep(retryAfter * 1000);
    return gql(query, variables, attempt + 1);
  }

  const json = await res.json();
  if (!res.ok || json.errors) {
    throw new Error(`AniList error ${res.status}: ${JSON.stringify(json.errors ?? json)}`);
  }
  return json.data;
}

async function cached(key, loader) {
  const file = path.join(CACHE, `${key}.json`);
  if (existsSync(file)) return JSON.parse(await readFile(file, "utf8"));
  const value = await loader();
  await writeFile(file, JSON.stringify(value, null, 2));
  await sleep(DELAY_MS);
  return value;
}

async function main() {
  await mkdir(CACHE, { recursive: true });
  const list = JSON.parse(await readFile(path.join(DATA, "mal-list-raw.json"), "utf8"));
  const out = [];

  for (const [index, entry] of list.entries()) {
    const idMal = entry.anime_id;
    const label = `[${index + 1}/${list.length}] ${idMal} ${entry.anime_title}`;
    console.log(label);

    const media = (await cached(`media-${idMal}`, () => gql(MEDIA_QUERY, { idMal }))).Media;
    if (!media) {
      console.warn(`  not found on AniList`);
      out.push({ malId: idMal, malTitle: entry.anime_title, media: null, characters: [] });
      continue;
    }

    const characters = [];
    for (let page = 1; page <= MAX_PAGES; page += 1) {
      const data = await cached(`chars-${idMal}-${page}`, () =>
        gql(CHARACTERS_QUERY, { idMal, page, perPage: PER_PAGE }),
      );
      const block = data.Media?.characters;
      if (!block) break;
      characters.push(...block.edges);
      if (!block.pageInfo.hasNextPage) break;
    }

    const withBirthday = characters.filter((c) => c.node.dateOfBirth?.month).length;
    console.log(`  ${characters.length} characters, ${withBirthday} with birthday`);

    out.push({
      malId: idMal,
      malTitle: entry.anime_title,
      malTitleEng: entry.anime_title_eng,
      malScore: entry.score,
      malWatched: entry.num_watched_episodes,
      malEpisodes: entry.anime_num_episodes,
      malImage: entry.anime_image_path,
      malTags: entry.tags,
      media,
      characters,
    });
  }

  await writeFile(path.join(DATA, "raw-anilist.json"), JSON.stringify(out, null, 2));
  const total = out.reduce((n, a) => n + a.characters.length, 0);
  const withBday = out.reduce(
    (n, a) => n + a.characters.filter((c) => c.node.dateOfBirth?.month).length,
    0,
  );
  console.log(`\nDone: ${out.length} anime, ${total} character entries, ${withBday} with birthdays`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
