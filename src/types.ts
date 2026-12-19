export type Role = "main" | "supporting" | "background";

export interface Appearance {
  malId: number;
  role: Role;
}

export interface Anime {
  malId: number;
  anilistId: number | null;
  title: string;
  titleRomaji: string;
  titleNative: string | null;
  titleEnglish: string | null;
  cover: string | null;
  banner: string | null;
  year: number | null;
  episodes: number | null;
  watched: number | null;
  malScore: number | null;
  anilistScore: number | null;
  tags: string[];
  malUrl: string;
  anilistUrl: string | null;
}

export interface Character {
  id: string;
  name: string;
  native: string | null;
  image: string | null;
  month: number;
  day: number;
  favourites: number;
  age: string | null;
  gender: string | null;
  malUrl: string | null;
  anilistUrl: string | null;
  source: "anilist" | "mal" | "mal+anilist";
  animeIds: number[];
  appearances: Appearance[];
  zodiac: string;
  zodiacGlyph: string;
  primaryAnimeId: number | null;
  userScore: number | null;
  role: Role;
}

export interface DatasetMeta {
  generatedAt: string;
  listOwner: string;
  listUrl: string;
  sources: string[];
  animeCount: number;
  characterCount: number;
  charactersWithoutBirthday: number;
}

export interface Dataset {
  meta: DatasetMeta;
  anime: Anime[];
  characters: Character[];
}
