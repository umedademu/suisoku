export const HOKUTO_AT_GAMES_PER_SET = 30;
export const HOKUTO_AT_GAMES_PER_SHUKUMEI_BATTLE = 2;
export const HOKUTO_AT_GAMES_PER_MUSO_TENSEI_CHANCE = 15;

export type HokutoTrophyKey = "gold" | "kirin" | "rainbow";

export const HOKUTO_TROPHY_CATEGORIES: ReadonlyArray<{
  key: HokutoTrophyKey;
  label: string;
  minimumSetting: number;
}> = [
  { key: "gold", label: "金", minimumSetting: 4 },
  { key: "kirin", label: "キリン", minimumSetting: 5 },
  { key: "rainbow", label: "虹", minimumSetting: 6 }
];

export type HokutoMyslotFields = {
  totalGames: number | null;
  normalGames: number | null;
  cumulativeSets: number | null;
  atGames: number | null;
  middleCherry: number | null;
  weakSuika: number | null;
  strongSuika: number | null;
  musoTenseiChance: number | null;
};

export type HokutoMyslotTrophySummary = {
  foundSection: boolean;
  recognizedRowCount: number;
  totalCount: number;
  minimumSetting: number;
  categories: Array<{
    key: HokutoTrophyKey;
    label: string;
    minimumSetting: number;
    count: number;
  }>;
};

function normalizeMyslotText(value: string) {
  return value.normalize("NFKC").replace(/\r\n?/g, "\n");
}

function parseNonNegativeInteger(raw: string | undefined) {
  if (!raw) {
    return null;
  }

  const parsed = Number(raw.replace(/,/g, ""));

  return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : null;
}

export function parseHokutoMyslotFields(value: string): HokutoMyslotFields {
  const normalizedValue = normalizeMyslotText(value);

  const totalGamesMatch = normalizedValue.match(
    /(?:^|\n)[^\S\n]*(?:総)?ゲーム数[^\S\n]+([\d,]+)[^\S\n]*G(?:\b|[^\S\n]*(?:\n|$))/i
  );
  const normalGamesMatch = normalizedValue.match(
    /(?:^|\n)[^\S\n]*通常ゲーム数[^\S\n]+([\d,]+)[^\S\n]*G(?:\b|[^\S\n]*(?:\n|$))/i
  );
  const cumulativeSetsMatch = normalizedValue.match(
    /(?:^|\n)[^\S\n]*累計\s*(?:set|セット)数[^\S\n]+([\d,]+)[^\S\n]*(?:set|セット)?(?=[^\S\n]*(?:\n|$))/i
  );
  const middleCherryMatch = normalizedValue.match(
    /(?:^|\n)[^\S\n]*中段チェリー(?:回数)?[^\S\n]+([\d,]+)[^\S\n]*回(?=[^\S\n]*(?:\(|$|\n))/i
  );
  const weakSuikaMatch = normalizedValue.match(
    /(?:^|\n)[^\S\n]*弱スイカ(?:回数)?[^\S\n]+([\d,]+)[^\S\n]*回(?=[^\S\n]*(?:\(|$|\n))/i
  );
  const strongSuikaMatch = normalizedValue.match(
    /(?:^|\n)[^\S\n]*強スイカ(?:回数)?[^\S\n]+([\d,]+)[^\S\n]*回(?=[^\S\n]*(?:\(|$|\n))/i
  );
  const musoTenseiChanceMatch = normalizedValue.match(
    /(?:^|\n)[^\S\n]*無想転生チャンス(?:回数)?[^\S\n]+([\d,]+)[^\S\n]*回(?=[^\S\n]*(?:\(|$|\n))/i
  );

  const totalGames = parseNonNegativeInteger(totalGamesMatch?.[1]);
  const normalGames = parseNonNegativeInteger(normalGamesMatch?.[1]);
  const cumulativeSets = parseNonNegativeInteger(cumulativeSetsMatch?.[1]);
  const atGames =
    cumulativeSets !== null ? cumulativeSets * HOKUTO_AT_GAMES_PER_SET : null;
  const middleCherry = parseNonNegativeInteger(middleCherryMatch?.[1]);
  const weakSuika = parseNonNegativeInteger(weakSuikaMatch?.[1]);
  const strongSuika = parseNonNegativeInteger(strongSuikaMatch?.[1]);
  const musoTenseiChance = parseNonNegativeInteger(musoTenseiChanceMatch?.[1]);

  return {
    totalGames,
    normalGames,
    cumulativeSets,
    atGames,
    middleCherry,
    weakSuika,
    strongSuika,
    musoTenseiChance
  };
}

export function parseHokutoMyslotTrophySummary(value: string): HokutoMyslotTrophySummary {
  const normalizedValue = normalizeMyslotText(value);
  const counts: Record<HokutoTrophyKey, number> = {
    gold: 0,
    kirin: 0,
    rainbow: 0
  };
  const trophyEntries = normalizedValue.matchAll(
    /サミートロフィー\s*\(\s*(金|キリン|虹)\s*\)\s*([\d,]+)\s*獲得/g
  );
  let recognizedRowCount = 0;

  for (const entry of trophyEntries) {
    const category = HOKUTO_TROPHY_CATEGORIES.find((item) => item.label === entry[1]);
    const count = parseNonNegativeInteger(entry[2]);

    if (!category || count === null) {
      continue;
    }

    counts[category.key] += count;
    recognizedRowCount += 1;
  }

  const categories = HOKUTO_TROPHY_CATEGORIES.map((category) => ({
    ...category,
    count: counts[category.key]
  }));
  const totalCount = categories.reduce((sum, category) => sum + category.count, 0);
  const minimumSetting = categories.reduce(
    (currentMinimum, category) =>
      category.count > 0 ? Math.max(currentMinimum, category.minimumSetting) : currentMinimum,
    0
  );

  return {
    foundSection: normalizedValue.includes("サミートロフィー"),
    recognizedRowCount,
    totalCount,
    minimumSetting,
    categories
  };
}
