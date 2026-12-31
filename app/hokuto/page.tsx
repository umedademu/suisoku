"use client";

import { useEffect, useRef, useState } from "react";
import {
  HOKUTO_AT_GAMES_PER_MUSO_TENSEI_CHANCE,
  HOKUTO_AT_GAMES_PER_SET,
  HOKUTO_AT_GAMES_PER_SHUKUMEI_BATTLE,
  parseHokutoMyslotFields,
  parseHokutoMyslotTrophySummary
} from "../../lib/hokuto-myslot";
import { SaveSlotControls, useSaveSlots } from "../save-slots";
import { AutoEstimate, MachinePageHeader } from "../machine-page-controls";
import { MachineDataCopyButton } from "../machine-data-copy";

// 設定1と設定6の出現率から、設定1・2・4・5・6の5段階を均等割り振りする
function interpolateLinearRate(minRate: number, maxRate: number, stepIndex: number) {
  return minRate + ((maxRate - minRate) * stepIndex) / 4;
}

const AT_NAVI_HEIKO_RATIO_MIN_RATE = 1 / 12.4; // 11.4:1
const AT_NAVI_HEIKO_RATIO_MAX_RATE = 1 / 9; // 8.0:1
const AT_NO_NAVI_NANAME_MIN_RATE = 1 / 170;
const AT_NO_NAVI_NANAME_MAX_RATE = 1 / 105;
const AT_NO_NAVI_HEIKO_MIN_RATE = 1 / 400;
const AT_NO_NAVI_HEIKO_MAX_RATE = 1 / 210;

function formatSingleDecimalDenominator(rate: number) {
  return `1/${(1 / rate).toFixed(1)}`;
}

function formatBellRatio(heikoRate: number) {
  return `1 / ${((1 - heikoRate) / heikoRate).toFixed(2)}`;
}

const settings = [
  {
    rank: 1,
    setting: "設定1",
    at: "1/383.4",
    payout: "98.0%",
    weakSuika: "1/109.0",
    strongSuikaA: "1/546.1",
    strongSuikaTotal: "1/409.6",
    suikaTotal: "1/86.1",
    middleCherryA: "1/260.1",
    middleCherryTotal: "1/210.1",
    rareRoleTotal: "1/61.1",
    reachEye: "1/16384.0",
    allRareTotal: "1/32.1",
    normalHeikoBellRate: 32 / 352,
    atNaviHeikoBellRate: interpolateLinearRate(
      AT_NAVI_HEIKO_RATIO_MIN_RATE,
      AT_NAVI_HEIKO_RATIO_MAX_RATE,
      0
    ),
    atNoNaviNanameRate: interpolateLinearRate(
      AT_NO_NAVI_NANAME_MIN_RATE,
      AT_NO_NAVI_NANAME_MAX_RATE,
      0
    ),
    atNoNaviHeikoRate: interpolateLinearRate(
      AT_NO_NAVI_HEIKO_MIN_RATE,
      AT_NO_NAVI_HEIKO_MAX_RATE,
      0
    ),
    voiceNo1gShin: "5.65%",
    voiceNo1gSouther: "5.04%",
    voiceNo1gJagi: "3.36%",
    voiceNo1gAmiba: "1.22%",
    voice1gShin: "4.35%",
    voice1gSouther: "3.88%",
    voice1gJagi: "2.59%",
    voice1gAmiba: "0.94%"
  },
  {
    rank: 2,
    setting: "設定2",
    at: "1/370.5",
    payout: "98.9%",
    weakSuika: "1/108.7",
    strongSuikaA: "1/537.2",
    strongSuikaTotal: "1/404.5",
    suikaTotal: "1/85.7",
    middleCherryA: "1/252.1",
    middleCherryTotal: "1/204.8",
    rareRoleTotal: "1/60.4",
    reachEye: "1/13107.2",
    allRareTotal: "1/31.9",
    normalHeikoBellRate: 35 / 352,
    atNaviHeikoBellRate: interpolateLinearRate(
      AT_NAVI_HEIKO_RATIO_MIN_RATE,
      AT_NAVI_HEIKO_RATIO_MAX_RATE,
      1
    ),
    atNoNaviNanameRate: interpolateLinearRate(
      AT_NO_NAVI_NANAME_MIN_RATE,
      AT_NO_NAVI_NANAME_MAX_RATE,
      1
    ),
    atNoNaviHeikoRate: interpolateLinearRate(
      AT_NO_NAVI_HEIKO_MIN_RATE,
      AT_NO_NAVI_HEIKO_MAX_RATE,
      1
    ),
    voiceNo1gShin: "6.10%",
    voiceNo1gSouther: "5.34%",
    voiceNo1gJagi: "3.81%",
    voiceNo1gAmiba: "1.53%",
    voice1gShin: "4.71%",
    voice1gSouther: "4.12%",
    voice1gJagi: "2.94%",
    voice1gAmiba: "1.18%"
  },
  {
    rank: 4,
    setting: "設定4",
    at: "1/297.8",
    payout: "105.7%",
    weakSuika: "1/105.9",
    strongSuikaA: "1/489.1",
    strongSuikaTotal: "1/376.6",
    suikaTotal: "1/82.6",
    middleCherryA: "1/244.5",
    middleCherryTotal: "1/199.8",
    rareRoleTotal: "1/58.5",
    reachEye: "1/10922.7",
    allRareTotal: "1/31.3",
    normalHeikoBellRate: 38 / 352,
    atNaviHeikoBellRate: interpolateLinearRate(
      AT_NAVI_HEIKO_RATIO_MIN_RATE,
      AT_NAVI_HEIKO_RATIO_MAX_RATE,
      2
    ),
    atNoNaviNanameRate: interpolateLinearRate(
      AT_NO_NAVI_NANAME_MIN_RATE,
      AT_NO_NAVI_NANAME_MAX_RATE,
      2
    ),
    atNoNaviHeikoRate: interpolateLinearRate(
      AT_NO_NAVI_HEIKO_MIN_RATE,
      AT_NO_NAVI_HEIKO_MAX_RATE,
      2
    ),
    voiceNo1gShin: "6.26%",
    voiceNo1gSouther: "6.26%",
    voiceNo1gJagi: "6.26%",
    voiceNo1gAmiba: "6.26%",
    voice1gShin: "4.82%",
    voice1gSouther: "4.82%",
    voice1gJagi: "4.82%",
    voice1gAmiba: "4.82%"
  },
  {
    rank: 5,
    setting: "設定5",
    at: "1/258.7",
    payout: "110.0%",
    weakSuika: "1/100.7",
    strongSuikaA: "1/448.9",
    strongSuikaTotal: "1/352.3",
    suikaTotal: "1/78.3",
    middleCherryA: "1/237.4",
    middleCherryTotal: "1/195.0",
    rareRoleTotal: "1/55.9",
    reachEye: "1/9362.3",
    allRareTotal: "1/30.6",
    normalHeikoBellRate: 41 / 352,
    atNaviHeikoBellRate: interpolateLinearRate(
      AT_NAVI_HEIKO_RATIO_MIN_RATE,
      AT_NAVI_HEIKO_RATIO_MAX_RATE,
      3
    ),
    atNoNaviNanameRate: interpolateLinearRate(
      AT_NO_NAVI_NANAME_MIN_RATE,
      AT_NO_NAVI_NANAME_MAX_RATE,
      3
    ),
    atNoNaviHeikoRate: interpolateLinearRate(
      AT_NO_NAVI_HEIKO_MIN_RATE,
      AT_NO_NAVI_HEIKO_MAX_RATE,
      3
    ),
    voiceNo1gShin: "6.71%",
    voiceNo1gSouther: "6.71%",
    voiceNo1gJagi: "6.71%",
    voiceNo1gAmiba: "6.71%",
    voice1gShin: "5.18%",
    voice1gSouther: "5.18%",
    voice1gJagi: "5.18%",
    voice1gAmiba: "5.18%"
  },
  {
    rank: 6,
    setting: "設定6",
    at: "1/235.1",
    payout: "113.0%",
    weakSuika: "1/98.3",
    strongSuikaA: "1/425.6",
    strongSuikaTotal: "1/337.8",
    suikaTotal: "1/76.1",
    middleCherryA: "1/230.8",
    middleCherryTotal: "1/190.5",
    rareRoleTotal: "1/54.4",
    reachEye: "1/8192.0",
    allRareTotal: "1/30.1",
    normalHeikoBellRate: 44 / 352,
    atNaviHeikoBellRate: interpolateLinearRate(
      AT_NAVI_HEIKO_RATIO_MIN_RATE,
      AT_NAVI_HEIKO_RATIO_MAX_RATE,
      4
    ),
    atNoNaviNanameRate: interpolateLinearRate(
      AT_NO_NAVI_NANAME_MIN_RATE,
      AT_NO_NAVI_NANAME_MAX_RATE,
      4
    ),
    atNoNaviHeikoRate: interpolateLinearRate(
      AT_NO_NAVI_HEIKO_MIN_RATE,
      AT_NO_NAVI_HEIKO_MAX_RATE,
      4
    ),
    voiceNo1gShin: "7.17%",
    voiceNo1gSouther: "7.17%",
    voiceNo1gJagi: "7.17%",
    voiceNo1gAmiba: "7.17%",
    voice1gShin: "5.53%",
    voice1gSouther: "5.53%",
    voice1gJagi: "5.53%",
    voice1gAmiba: "5.53%"
  }
] as const;

const settingsDisplay = settings.map((setting) => ({
  ...setting,
  normalBellRatioText: formatBellRatio(setting.normalHeikoBellRate),
  atNaviBellRatioText: formatBellRatio(setting.atNaviHeikoBellRate),
  atNoNaviNanameText: formatSingleDecimalDenominator(setting.atNoNaviNanameRate),
  atNoNaviHeikoText: formatSingleDecimalDenominator(setting.atNoNaviHeikoRate),
  atNoNaviTotalText: formatSingleDecimalDenominator(
    setting.atNoNaviNanameRate + setting.atNoNaviHeikoRate
  )
}));

type HokutoSettingDisplay = (typeof settingsDisplay)[number];

type InputField = {
  key: string;
  label: string;
  unit?: string;
  widthClass?: string;
  keyboard?: "numeric" | "decimal";
};

type StandardInputGroup = {
  kind: "fields";
  title: string;
  note?: string;
  fields: InputField[];
};

type TrialInputGroup = {
  kind: "trial";
  title: string;
  note?: string;
  trialField: InputField;
  fields: InputField[];
  fieldsRowClass?: string;
};

type MySlotInputGroup = {
  kind: "myslot";
  title: string;
  note?: string;
};

type InputGroup = StandardInputGroup | TrialInputGroup | MySlotInputGroup;

const inputGroups: InputGroup[] = [
  {
    kind: "myslot",
    title: "マイスロ入力",
    note: "G数・小役・トロフィーを自動反映"
  },
  {
    kind: "fields",
    title: "総G数",
    note: "実践G数を小役・期待値に使用",
    fields: [
      { key: "beforeGames", label: "開始前" },
      { key: "currentGames", label: "現在" }
    ]
  },
  {
    kind: "fields",
    title: "実践G数内訳",
    note: "AT中G数をナビ無しベルに使用",
    fields: [
      { key: "normalGames", label: "通常時G数" },
      { key: "atGames", label: "AT中G数" }
    ]
  },
  {
    kind: "fields",
    title: "小役",
    note: "3役合算・リーチ目で推測",
    fields: [
      { key: "middleCherry", label: "中段チェリー" },
      { key: "weakSuika", label: "弱スイカ" },
      { key: "strongSuika", label: "強スイカ" },
      { key: "reachEye", label: "リーチ目" }
    ]
  },
  {
    kind: "fields",
    title: "通常時ベル",
    note: "斜め・平行の比率で推測",
    fields: [
      { key: "normalNanameBell", label: "斜めベル" },
      { key: "normalHeikoBell", label: "平行ベル" }
    ]
  },
  {
    kind: "fields",
    title: "AT中ナビありベル",
    note: "斜め・平行の比率で推測",
    fields: [
      { key: "atNaviNanameBell", label: "斜めベル" },
      { key: "atNaviHeikoBell", label: "平行ベル" }
    ]
  },
  {
    kind: "fields",
    title: "AT中ナビ無しベル",
    note: "AT中G数を分母に確率で推測",
    fields: [
      { key: "atNoNaviNanameBell", label: "斜めベル" },
      { key: "atNoNaviHeikoBell", label: "平行ベル" }
    ]
  },
  {
    kind: "trial",
    title: "ボイス(1G連非当選時)",
    note: "試行回数を分母に使用",
    trialField: {
      key: "voiceNo1gTrials",
      label: "試行回数",
      unit: "回",
      widthClass: "number-input-piece-tight"
    },
    fields: [
      { key: "voiceNo1gShin", label: "シン(弱)" },
      { key: "voiceNo1gSouther", label: "サウザー(弱)" },
      { key: "voiceNo1gJagi", label: "ジャギ(中)" },
      { key: "voiceNo1gAmiba", label: "アミバ(強)" },
      { key: "voiceNo1gKenshiro", label: "ケンシロウ(4以上)" },
      { key: "voiceNo1gYuria", label: "ユリア(5以上)" }
    ],
    fieldsRowClass: "input-row-2"
  },
  {
    kind: "trial",
    title: "ボイス(1G連当選時)",
    note: "試行回数を分母に使用",
    trialField: {
      key: "voice1gTrials",
      label: "試行回数",
      unit: "回",
      widthClass: "number-input-piece-tight"
    },
    fields: [
      { key: "voice1gShin", label: "シン(弱)" },
      { key: "voice1gSouther", label: "サウザー(弱)" },
      { key: "voice1gJagi", label: "ジャギ(中)" },
      { key: "voice1gAmiba", label: "アミバ(強)" },
      { key: "voice1gKenshiro", label: "ケンシロウ(4以上)" },
      { key: "voice1gYuria", label: "ユリア(5以上)" }
    ],
    fieldsRowClass: "input-row-2"
  },
  {
    kind: "fields",
    title: "店情報",
    fields: [
      {
        key: "medalRent",
        label: "貸枚数",
        unit: "枚",
        widthClass: "number-input-short"
      },
      {
        key: "exchangeRate",
        label: "交換率",
        unit: "枚",
        widthClass: "number-input-short",
        keyboard: "decimal"
      },
      {
        key: "cashInvestment",
        label: "現金投資",
        unit: "円",
        widthClass: "number-input-medium"
      }
    ]
  }
];

const initialValues: Record<string, string> = {
  ...Object.fromEntries(
    inputGroups.flatMap((group) =>
      group.kind === "fields"
        ? group.fields.map((field) => [field.key, ""] as const)
        : group.kind === "trial"
          ? [
              [group.trialField.key, ""] as const,
              ...group.fields.map((field) => [field.key, ""] as const)
            ]
          : []
    )
  ),
  myslotText: "",
  useTrophy: "1",
  atSetCount: "",
  shukumeiBattleCount: "",
  musoTenseiChanceCount: "",
  medalRent: "46",
  exchangeRate: "5.0"
};

const STORAGE_KEY = "suisoku-hokuto-inputs";

const specGroups: ReadonlyArray<{
  title: string;
  columns: ReadonlyArray<{ label: string; key: keyof HokutoSettingDisplay }>;
}> = [
  {
    title: "基本スペック",
    columns: [
      { label: "AT確率", key: "at" },
      { label: "機械割", key: "payout" }
    ]
  },
  {
    title: "小役合算",
    columns: [
      { label: "中段チェリー+弱&強スイカ合算", key: "rareRoleTotal" },
      { label: "中段チェリー合算", key: "middleCherryTotal" },
      { label: "弱&強スイカ合算", key: "suikaTotal" }
    ]
  },
  {
    title: "小役個別",
    columns: [
      { label: "弱スイカ", key: "weakSuika" },
      { label: "強スイカA", key: "strongSuikaA" },
      { label: "強スイカ合算", key: "strongSuikaTotal" },
      { label: "中段チェリーA", key: "middleCherryA" }
    ]
  },
  {
    title: "その他小役",
    columns: [
      { label: "リーチ目", key: "reachEye" },
      { label: "全レア小役合算", key: "allRareTotal" }
    ]
  },
  {
    title: "通常時ベル比率(推測値)",
    columns: [{ label: "比率", key: "normalBellRatioText" }]
  },
  {
    title: "AT中ナビありベル比率(推測値)",
    columns: [{ label: "比率", key: "atNaviBellRatioText" }]
  },
  {
    title: "AT中ナビ無しベル(推測値)",
    columns: [
      { label: "斜め", key: "atNoNaviNanameText" },
      { label: "平行", key: "atNoNaviHeikoText" },
      { label: "合算", key: "atNoNaviTotalText" }
    ]
  },
  {
    title: "ボイス出現率(1G連非当選時)",
    columns: [
      { label: "シン(弱)", key: "voiceNo1gShin" },
      { label: "サウザー(弱)", key: "voiceNo1gSouther" },
      { label: "ジャギ(中)", key: "voiceNo1gJagi" },
      { label: "アミバ(強)", key: "voiceNo1gAmiba" }
    ]
  },
  {
    title: "ボイス出現率(1G連当選時)",
    columns: [
      { label: "シン(弱)", key: "voice1gShin" },
      { label: "サウザー(弱)", key: "voice1gSouther" },
      { label: "ジャギ(中)", key: "voice1gJagi" },
      { label: "アミバ(強)", key: "voice1gAmiba" }
    ]
  }
];

type DetailMetricKey =
  | "rareRoleTotal"
  | "suikaTotal"
  | "middleCherryTotal"
  | "weakSuika"
  | "strongSuikaTotal"
  | "reachEye"
  | "atNoNaviNanameRate"
  | "atNoNaviHeikoRate"
  | "atNoNaviTotalRate"
  | "voiceNo1gShin"
  | "voiceNo1gSouther"
  | "voiceNo1gJagi"
  | "voiceNo1gAmiba"
  | "voice1gShin"
  | "voice1gSouther"
  | "voice1gJagi"
  | "voice1gAmiba";

type VoiceCategoryConfig = {
  title: string;
  trialKey: "voiceNo1gTrials" | "voice1gTrials";
  kenshiroKey: "voiceNo1gKenshiro" | "voice1gKenshiro";
  yuriaKey: "voiceNo1gYuria" | "voice1gYuria";
  items: ReadonlyArray<{
    key: string;
    label: string;
    metricKey: DetailMetricKey;
  }>;
};

const voiceCategoryConfigs: readonly VoiceCategoryConfig[] = [
  {
    title: "ボイス(1G連非当選時)",
    trialKey: "voiceNo1gTrials",
    kenshiroKey: "voiceNo1gKenshiro",
    yuriaKey: "voiceNo1gYuria",
    items: [
      { key: "voiceNo1gShin", label: "シン", metricKey: "voiceNo1gShin" },
      { key: "voiceNo1gSouther", label: "サウザー", metricKey: "voiceNo1gSouther" },
      { key: "voiceNo1gJagi", label: "ジャギ", metricKey: "voiceNo1gJagi" },
      { key: "voiceNo1gAmiba", label: "アミバ", metricKey: "voiceNo1gAmiba" }
    ]
  },
  {
    title: "ボイス(1G連当選時)",
    trialKey: "voice1gTrials",
    kenshiroKey: "voice1gKenshiro",
    yuriaKey: "voice1gYuria",
    items: [
      { key: "voice1gShin", label: "シン", metricKey: "voice1gShin" },
      { key: "voice1gSouther", label: "サウザー", metricKey: "voice1gSouther" },
      { key: "voice1gJagi", label: "ジャギ", metricKey: "voice1gJagi" },
      { key: "voice1gAmiba", label: "アミバ", metricKey: "voice1gAmiba" }
    ]
  }
];

function parseRate(value: string) {
  const trimmed = value.replace("1/", "");
  const denominator = Number(trimmed);

  if (!Number.isFinite(denominator) || denominator <= 0) {
    return 0;
  }

  return 1 / denominator;
}

function parsePayoutRate(value: string) {
  const trimmed = value.replace("%", "");
  const percent = Number(trimmed);

  if (!Number.isFinite(percent)) {
    return 0;
  }

  return percent / 100;
}

const settingRates = settings.map((setting) => ({
  rank: setting.rank,
  label: setting.setting,
  rareRoleTotal: parseRate(setting.rareRoleTotal),
  suikaTotal: parseRate(setting.suikaTotal),
  middleCherryTotal: parseRate(setting.middleCherryTotal),
  weakSuika: parseRate(setting.weakSuika),
  strongSuikaTotal: parseRate(setting.strongSuikaTotal),
  reachEye: parseRate(setting.reachEye),
  normalHeikoBellRate: setting.normalHeikoBellRate,
  atNaviHeikoBellRate: setting.atNaviHeikoBellRate,
  atNoNaviNanameRate: setting.atNoNaviNanameRate,
  atNoNaviHeikoRate: setting.atNoNaviHeikoRate,
  atNoNaviTotalRate: setting.atNoNaviNanameRate + setting.atNoNaviHeikoRate,
  voiceNo1gShin: parsePayoutRate(setting.voiceNo1gShin),
  voiceNo1gSouther: parsePayoutRate(setting.voiceNo1gSouther),
  voiceNo1gJagi: parsePayoutRate(setting.voiceNo1gJagi),
  voiceNo1gAmiba: parsePayoutRate(setting.voiceNo1gAmiba),
  voice1gShin: parsePayoutRate(setting.voice1gShin),
  voice1gSouther: parsePayoutRate(setting.voice1gSouther),
  voice1gJagi: parsePayoutRate(setting.voice1gJagi),
  voice1gAmiba: parsePayoutRate(setting.voice1gAmiba),
  payoutRate: parsePayoutRate(setting.payout),
  payoutText: setting.payout
}));

function toNumber(value: string) {
  if (!value || value.trim() === "") {
    return 0;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatDenominator(value: number) {
  const rounded = Math.round(value * 100) / 100;

  if (Number.isInteger(rounded)) {
    return rounded.toFixed(1);
  }

  return rounded.toFixed(2);
}

function formatProbability(count: number, base: number) {
  if (count <= 0 || base <= 0) {
    return "-";
  }

  return `1/${formatDenominator(base / count)}`;
}

function formatOccurrencePercent(count: number, base: number) {
  if (count < 0 || base <= 0 || count > base) {
    return "-";
  }

  return `${((count / base) * 100).toFixed(1)}%`;
}

function formatYen(value: number) {
  const rounded = Math.round(value);
  const sign = rounded > 0 ? "+" : rounded < 0 ? "-" : "";

  return `${sign}${Math.abs(rounded).toLocaleString("ja-JP")}円`;
}

function formatHourlyYen(value: number) {
  const rounded = Math.round(value * 10) / 10;
  const sign = rounded > 0 ? "+" : rounded < 0 ? "-" : "";

  return `${sign}${Math.abs(rounded).toLocaleString("ja-JP", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  })}円 / h`;
}

function formatTruncatedYen(value: number) {
  const truncated = Math.trunc(value * 100) / 100;
  return `${truncated.toFixed(2)}円`;
}

function formatLossYen(value: number) {
  const truncated = Math.trunc(value);
  const sign = truncated > 0 ? "-" : truncated < 0 ? "+" : "";

  return `${sign}${Math.abs(truncated).toLocaleString("ja-JP")}円`;
}

function formatPayout(value: number) {
  return `${(value * 100).toFixed(2)}%`;
}

function calculateLogBinomialProbability(
  successCount: number,
  totalCount: number,
  probability: number
) {
  if (
    totalCount < 0 ||
    successCount < 0 ||
    successCount > totalCount ||
    probability < 0 ||
    probability > 1
  ) {
    return Number.NEGATIVE_INFINITY;
  }

  if (totalCount === 0) {
    return successCount === 0 ? 0 : Number.NEGATIVE_INFINITY;
  }

  if (probability === 0) {
    return successCount === 0 ? 0 : Number.NEGATIVE_INFINITY;
  }

  if (probability === 1) {
    return successCount === totalCount ? 0 : Number.NEGATIVE_INFINITY;
  }

  const smallerSide = Math.min(successCount, totalCount - successCount);
  let logCombination = 0;

  for (let count = 1; count <= smallerSide; count += 1) {
    logCombination += Math.log(totalCount - smallerSide + count) - Math.log(count);
  }

  return (
    logCombination +
    successCount * Math.log(probability) +
    (totalCount - successCount) * Math.log(1 - probability)
  );
}

// 1回の抽選で排反に出現する各項目と残り（その他）を多項分布で評価する
function calculateLogMultinomialProbability(
  counts: number[],
  probabilities: number[],
  totalCount: number
) {
  if (totalCount < 0) {
    return Number.NEGATIVE_INFINITY;
  }

  const sumCount = counts.reduce((sum, value) => sum + value, 0);

  if (sumCount < 0 || sumCount > totalCount) {
    return Number.NEGATIVE_INFINITY;
  }

  const sumProbability = probabilities.reduce((sum, value) => sum + value, 0);
  const otherCount = totalCount - sumCount;
  const otherProbability = 1 - sumProbability;

  if (otherProbability < 0) {
    return Number.NEGATIVE_INFINITY;
  }

  let logValue = 0;

  for (let index = 0; index < counts.length; index += 1) {
    const count = counts[index];
    const probability = probabilities[index];

    if (count < 0) {
      return Number.NEGATIVE_INFINITY;
    }

    if (count === 0) {
      continue;
    }

    if (probability <= 0) {
      return Number.NEGATIVE_INFINITY;
    }

    logValue += count * Math.log(probability);
  }

  if (otherCount > 0) {
    if (otherProbability <= 0) {
      return Number.NEGATIVE_INFINITY;
    }

    logValue += otherCount * Math.log(otherProbability);
  }

  return logValue;
}

function normalizeLogWeights(logValues: number[]) {
  const finiteValues = logValues.filter(Number.isFinite);

  if (finiteValues.length === 0) {
    return logValues.map(() => 0);
  }

  const maxLogValue = Math.max(...finiteValues);
  const weights = logValues.map((value) =>
    Number.isFinite(value) ? Math.exp(value - maxLogValue) : 0
  );
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);

  return totalWeight > 0 ? weights.map((weight) => weight / totalWeight) : weights.map(() => 0);
}

function formatPercent(probability: number) {
  const percent = probability * 100;

  if (percent >= 1) {
    return `${percent.toFixed(2)}%`;
  }

  if (percent >= 0.01) {
    return `${percent.toFixed(3)}%`;
  }

  if (percent > 0) {
    return `${percent.toFixed(5)}%`;
  }

  return "0%";
}

function buildDetailColumn(
  label: string,
  metricKey: DetailMetricKey,
  count: number,
  base: number,
  hasInput: boolean,
  summaryStyle: "frequency" | "percent" = "frequency"
) {
  if (!hasInput || base <= 0) {
    return {
      label,
      summaryText: "未入力",
      values: settings.map((setting) => ({
        label: setting.setting,
        value: "-"
      }))
    };
  }

  const probabilities = normalizeLogWeights(
    settingRates.map((setting) =>
      calculateLogBinomialProbability(count, base, setting[metricKey])
    )
  );

  return {
    label,
    summaryText:
      summaryStyle === "percent"
        ? `${count}回 (${formatOccurrencePercent(count, base)})`
        : `${count} (${formatProbability(count, base)})`,
    values: settingRates.map((setting, index) => ({
      label: setting.label,
      value: formatPercent(probabilities[index])
    }))
  };
}

function buildBellRatioGroupDetail(
  title: string,
  rateKey: "normalHeikoBellRate" | "atNaviHeikoBellRate",
  nanameCount: number,
  heikoCount: number,
  hasValidBellInput: boolean
) {
  const totalCount = nanameCount + heikoCount;

  if (!hasValidBellInput || totalCount <= 0) {
    return {
      title,
      headerText: "0回",
      columns: [
        {
          label: "比率",
          summaryText: "未入力",
          values: settings.map((setting) => ({
            label: setting.setting,
            value: "-"
          }))
        }
      ]
    };
  }

  const probabilities = normalizeLogWeights(
    settingRates.map((setting) =>
      calculateLogBinomialProbability(heikoCount, totalCount, setting[rateKey])
    )
  );
  const summaryText = heikoCount > 0 ? `1 / ${(nanameCount / heikoCount).toFixed(2)}` : "-";

  return {
    title,
    headerText: `${totalCount}回`,
    columns: [
      {
        label: "比率",
        summaryText,
        values: settingRates.map((setting, index) => ({
          label: setting.label,
          value: formatPercent(probabilities[index])
        }))
      }
    ]
  };
}

function buildAtNoNaviBellGroupDetail({
  hasEffectiveAtGames,
  effectiveAtGames,
  nanameCount,
  heikoCount,
  hasNanameInput,
  hasHeikoInput
}: {
  hasEffectiveAtGames: boolean;
  effectiveAtGames: number;
  nanameCount: number;
  heikoCount: number;
  hasNanameInput: boolean;
  hasHeikoInput: boolean;
}) {
  const totalCount = nanameCount + heikoCount;
  const hasBothInputs = hasNanameInput && hasHeikoInput;

  if (hasEffectiveAtGames && effectiveAtGames > 0) {
    return {
      title: "AT中ナビ無しベル",
      headerText: `AT中 ${effectiveAtGames}G`,
      columns: [
        buildDetailColumn(
          "斜め",
          "atNoNaviNanameRate",
          nanameCount,
          effectiveAtGames,
          hasNanameInput
        ),
        buildDetailColumn(
          "平行",
          "atNoNaviHeikoRate",
          heikoCount,
          effectiveAtGames,
          hasHeikoInput
        ),
        buildDetailColumn(
          "合算",
          "atNoNaviTotalRate",
          totalCount,
          effectiveAtGames,
          hasBothInputs
        )
      ]
    };
  }

  return {
    title: "AT中ナビ無しベル",
    headerText: "AT中 0G",
    columns: [
      {
        label: "斜め",
        summaryText: "未入力",
        values: settings.map((setting) => ({
          label: setting.setting,
          value: "-"
        }))
      },
      {
        label: "平行",
        summaryText: "未入力",
        values: settings.map((setting) => ({
          label: setting.setting,
          value: "-"
        }))
      },
      {
        label: "合算",
        summaryText: "未入力",
        values: settings.map((setting) => ({
          label: setting.setting,
          value: "-"
        }))
      }
    ]
  };
}

function buildVoiceGroupDetail(
  config: VoiceCategoryConfig,
  trials: number,
  counts: number[],
  hasValidTrials: boolean,
  confirmMinSetting: number,
  kenshiroCount: number,
  yuriaCount: number
) {
  if (!hasValidTrials && confirmMinSetting <= 0) {
    return {
      title: config.title,
      headerText: "0回",
      columns: [
        {
          label: "全体",
          summaryText: "未入力",
          values: settings.map((setting) => ({
            label: setting.setting,
            value: "-"
          }))
        },
        ...config.items.map((item) => ({
          label: item.label,
          summaryText: "未入力",
          values: settings.map((setting) => ({
            label: setting.setting,
            value: "-"
          }))
        }))
      ]
    };
  }

  const confirmTag =
    confirmMinSetting > 0 ? ` / ${confirmMinSetting}以上確` : "";

  if (!hasValidTrials) {
    const allowedCount = settingRates.filter(
      (setting) => setting.rank >= confirmMinSetting
    ).length;
    const confirmLabels = [
      ...(kenshiroCount > 0 ? [`ケンシロウ${kenshiroCount}`] : []),
      ...(yuriaCount > 0 ? [`ユリア${yuriaCount}`] : [])
    ].join("・");

    return {
      title: config.title,
      headerText: "確定示唆",
      columns: [
        {
          label: "全体",
          summaryText: `${confirmLabels} (${confirmMinSetting}以上確)`,
          values: settingRates.map((setting) => ({
            label: setting.label,
            value:
              setting.rank >= confirmMinSetting && allowedCount > 0
                ? formatPercent(1 / allowedCount)
                : "0%"
          }))
        },
        ...config.items.map((item) => ({
          label: item.label,
          summaryText: "未入力",
          values: settings.map((setting) => ({
            label: setting.setting,
            value: "-"
          }))
        }))
      ]
    };
  }

  const hintTotal = counts.reduce((sum, value) => sum + value, 0);
  const overallProbabilities = normalizeLogWeights(
    settingRates.map((setting) => {
      if (confirmMinSetting > 0 && setting.rank < confirmMinSetting) {
        return Number.NEGATIVE_INFINITY;
      }

      return calculateLogMultinomialProbability(
        counts,
        config.items.map((item) => setting[item.metricKey]),
        trials
      );
    })
  );

  return {
    title: config.title,
    headerText: `${trials}回`,
    columns: [
      {
        label: "全体",
        summaryText: `示唆${hintTotal}回 (${formatOccurrencePercent(hintTotal, trials)})${confirmTag}`,
        values: settingRates.map((setting, index) => ({
          label: setting.label,
          value: formatPercent(overallProbabilities[index])
        }))
      },
      ...config.items.map((item, index) =>
        buildDetailColumn(item.label, item.metricKey, counts[index], trials, true, "percent")
      )
    ]
  };
}

function buildVoiceConfirmGroupDetail(kenshiroCount: number, yuriaCount: number) {
  const totalCount = kenshiroCount + yuriaCount;
  const minimumSetting = yuriaCount > 0 ? 5 : kenshiroCount > 0 ? 4 : 0;

  if (minimumSetting <= 0) {
    return {
      title: "ボイス確定示唆",
      headerText: "確定示唆",
      columns: [
        {
          label: "確定示唆",
          summaryText: "未入力",
          values: settings.map((setting) => ({
            label: setting.setting,
            value: "-"
          }))
        }
      ]
    };
  }

  const activeText = [
    ...(kenshiroCount > 0 ? [`ケンシロウ${kenshiroCount}`] : []),
    ...(yuriaCount > 0 ? [`ユリア${yuriaCount}`] : [])
  ].join(" / ");
  const confirmText = `設定${minimumSetting}以上確定`;
  const allowedCount = settingRates.filter(
    (setting) => setting.rank >= minimumSetting
  ).length;

  return {
    title: "ボイス確定示唆",
    headerText: `${totalCount}回`,
    columns: [
      {
        label: "確定示唆",
        summaryText: `${activeText} (${confirmText})`,
        values: settingRates.map((setting) => ({
          label: setting.label,
          value:
            setting.rank >= minimumSetting && allowedCount > 0
              ? formatPercent(1 / allowedCount)
              : "0%"
        }))
      }
    ]
  };
}

function buildTrophyGroupDetail(value: string) {
  const trophySummary = parseHokutoMyslotTrophySummary(value);

  if (trophySummary.minimumSetting <= 0) {
    return {
      title: "サミートロフィー",
      headerText: "確定示唆",
      columns: [
        {
          label: "確定示唆",
          summaryText: "未入力",
          values: settings.map((setting) => ({
            label: setting.setting,
            value: "-"
          }))
        }
      ]
    };
  }

  const activeTrophiesText = trophySummary.categories
    .filter((category) => category.count > 0)
    .map((category) => `${category.label}${category.count}`)
    .join(" / ");
  const confirmText =
    trophySummary.minimumSetting === 6
      ? "設定6確定"
      : `設定${trophySummary.minimumSetting}以上確定`;
  const allowedCount = settingRates.filter(
    (setting) => setting.rank >= trophySummary.minimumSetting
  ).length;

  return {
    title: "サミートロフィー",
    headerText: `${trophySummary.totalCount}個`,
    columns: [
      {
        label: "確定示唆",
        summaryText: `${activeTrophiesText} (${confirmText})`,
        values: settingRates.map((setting) => ({
          label: setting.label,
          value:
            setting.rank >= trophySummary.minimumSetting && allowedCount > 0
              ? formatPercent(1 / allowedCount)
              : "0%"
        }))
      }
    ]
  };
}

function EstimationToggle({
  label,
  ariaLabel = label,
  checked,
  compact = false,
  onChange
}: {
  label: string;
  ariaLabel?: string;
  checked: boolean;
  compact?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label
      className={`light-rate-estimation-toggle${
        compact ? " light-rate-estimation-toggle-compact" : ""
      }`}
    >
      <input
        aria-label={ariaLabel}
        checked={checked}
        className="light-rate-estimation-input"
        role="switch"
        type="checkbox"
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
      <span aria-hidden="true" className="light-rate-estimation-track" />
      <span className="light-rate-estimation-label">{label}</span>
      <strong className="light-rate-estimation-state">{checked ? "ON" : "OFF"}</strong>
    </label>
  );
}

function HokutoMyslotInput({
  value,
  onChange,
  useTrophy,
  onUseTrophyChange
}: {
  value: string;
  onChange: (value: string) => void;
  useTrophy: boolean;
  onUseTrophyChange: (checked: boolean) => void;
}) {
  const trophySummary = parseHokutoMyslotTrophySummary(value);
  const [clipboardMessage, setClipboardMessage] = useState<{
    text: string;
    isError: boolean;
  } | null>(null);

  const handleClipboardPaste = async () => {
    if (!navigator.clipboard?.readText) {
      setClipboardMessage({
        text: "このブラウザでは直接貼り付けできません。入力欄を長押しして貼り付けてください。",
        isError: true
      });
      return;
    }

    try {
      const clipboardText = await navigator.clipboard.readText();

      if (clipboardText.trim() === "") {
        setClipboardMessage({
          text: "クリップボードに文字がありません。現在の入力内容は変更していません。",
          isError: true
        });
        return;
      }

      onChange(clipboardText);
      setClipboardMessage({
        text: "クリップボードの内容でマイスロ入力欄を書き換えました。",
        isError: false
      });
    } catch {
      setClipboardMessage({
        text: "クリップボードを読み取れませんでした。貼り付けを許可するか、入力欄を長押しして貼り付けてください。",
        isError: true
      });
    }
  };

  const handleDelete = () => {
    setClipboardMessage(null);
    onChange("");
  };

  return (
    <div className="myslot-voice-panel">
      <textarea
        aria-label="マイスロ入力欄"
        className="myslot-textarea"
        placeholder="マイスロの表示内容を貼り付けてください"
        spellCheck={false}
        value={value}
        onChange={(event) => {
          setClipboardMessage(null);
          onChange(event.currentTarget.value);
        }}
      />
      <div className="myslot-input-actions">
        <button
          aria-label="クリップボードからマイスロ内容を貼り付け"
          className="myslot-input-paste-button"
          type="button"
          onClick={handleClipboardPaste}
        >
          マイスロ貼り付け
        </button>
        <button
          aria-label="マイスロの内容をすべて削除"
          className="clear-button myslot-input-delete-button"
          type="button"
          onClick={handleDelete}
        >
          削除
        </button>
      </div>
      {clipboardMessage ? (
        <p
          aria-live="polite"
          className={`myslot-voice-message${clipboardMessage.isError ? " is-error" : ""}`}
          role={clipboardMessage.isError ? "alert" : "status"}
        >
          {clipboardMessage.text}
        </p>
      ) : null}
      <div className="myslot-summary-block" data-myslot-summary="trophy">
        <div className="myslot-voice-summary-heading">
          <p className="myslot-voice-summary-title">サミートロフィー</p>
          <EstimationToggle
            ariaLabel="サミートロフィーを推測に使用"
            checked={useTrophy}
            compact
            label="推測に使用"
            onChange={onUseTrophyChange}
          />
        </div>
        <div className="myslot-voice-summary-grid">
          {trophySummary.categories.map((category) => (
            <div
              aria-label={`サミートロフィー ${category.label} ${category.count}`}
              className="myslot-voice-summary-item"
              key={category.key}
              role="status"
            >
              <span className="myslot-voice-summary-label">{category.label}</span>
              <strong className="myslot-voice-summary-value">{category.count}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const ACTION_HISTORY_LIMIT = 50;
const OPERATION_METER_DURATION_MS = 17_000;
const OPERATION_METER_TICK_MS = 100;
const OPERATION_METER_MINIMUM_GAP = 0.035;
const OPERATION_METER_MAX_BLOCKS = 40;

type HokutoVoiceTrialKey = "voiceNo1gTrials" | "voice1gTrials";

type HokutoVoiceCounterKey =
  | "voiceNo1gDefault"
  | "voiceNo1gShin"
  | "voiceNo1gSouther"
  | "voiceNo1gJagi"
  | "voiceNo1gAmiba"
  | "voiceNo1gKenshiro"
  | "voiceNo1gYuria"
  | "voice1gDefault"
  | "voice1gShin"
  | "voice1gSouther"
  | "voice1gJagi"
  | "voice1gAmiba"
  | "voice1gKenshiro"
  | "voice1gYuria";

type HokutoCounterKey =
  | "normalNanameBell"
  | "normalHeikoBell"
  | "atNaviNanameBell"
  | "atNaviHeikoBell"
  | "atNoNaviNanameBell"
  | "atNoNaviHeikoBell"
  | "atSetCount"
  | "shukumeiBattleCount"
  | "musoTenseiChanceCount"
  | "middleCherry"
  | "weakSuika"
  | "reachEye"
  | "strongSuika"
  | HokutoVoiceCounterKey;

type HokutoCounterButtonTone =
  | "yellow-normal"
  | "yellow-navi"
  | "yellow-nonavi"
  | "deep-yellow-normal"
  | "deep-yellow-navi"
  | "deep-yellow-nonavi"
  | "bonus-teal"
  | "bonus-orange"
  | "bonus-blue"
  | "rare-red"
  | "rare-purple"
  | "rare-green"
  | "rare-deep-green"
  | "voice-default"
  | "voice-shin"
  | "voice-souther"
  | "voice-jagi"
  | "voice-amiba"
  | "voice-kenshiro"
  | "voice-yuria";

type HokutoOperationMeterTone = HokutoCounterButtonTone | "white" | "gray";

type HokutoOperationMeterBlock = {
  id: number;
  label: string;
  progress: number;
  tone: HokutoOperationMeterTone;
};

type HokutoCounterButtonConfig = {
  countKey: HokutoCounterKey;
  label: string;
  subLabel?: string;
  quote?: string;
  atGamesStep?: number;
  tone: HokutoCounterButtonTone;
  minusClassName?: string;
};

type HokutoCounterColumnConfig = {
  key: string;
  title?: string;
  trialKey?: HokutoVoiceTrialKey;
  theme:
    | "yellow"
    | "deep-yellow"
    | "teal"
    | "orange"
    | "blue"
    | "rare-left"
    | "green"
    | "voice-no1g"
    | "voice-1g";
  minusPosition: "left" | "right" | "bottom";
  buttons: ReadonlyArray<HokutoCounterButtonConfig>;
};

const hokutoVoiceCharacterKeysByTrial: Record<HokutoVoiceTrialKey, readonly string[]> = {
  voiceNo1gTrials: [
    "voiceNo1gShin",
    "voiceNo1gSouther",
    "voiceNo1gJagi",
    "voiceNo1gAmiba",
    "voiceNo1gKenshiro",
    "voiceNo1gYuria"
  ],
  voice1gTrials: [
    "voice1gShin",
    "voice1gSouther",
    "voice1gJagi",
    "voice1gAmiba",
    "voice1gKenshiro",
    "voice1gYuria"
  ]
};

const hokutoVoiceCounterMeta: Record<
  HokutoVoiceCounterKey,
  { trialKey: HokutoVoiceTrialKey; isDefault: boolean }
> = {
  voiceNo1gDefault: { trialKey: "voiceNo1gTrials", isDefault: true },
  voiceNo1gShin: { trialKey: "voiceNo1gTrials", isDefault: false },
  voiceNo1gSouther: { trialKey: "voiceNo1gTrials", isDefault: false },
  voiceNo1gJagi: { trialKey: "voiceNo1gTrials", isDefault: false },
  voiceNo1gAmiba: { trialKey: "voiceNo1gTrials", isDefault: false },
  voiceNo1gKenshiro: { trialKey: "voiceNo1gTrials", isDefault: false },
  voiceNo1gYuria: { trialKey: "voiceNo1gTrials", isDefault: false },
  voice1gDefault: { trialKey: "voice1gTrials", isDefault: true },
  voice1gShin: { trialKey: "voice1gTrials", isDefault: false },
  voice1gSouther: { trialKey: "voice1gTrials", isDefault: false },
  voice1gJagi: { trialKey: "voice1gTrials", isDefault: false },
  voice1gAmiba: { trialKey: "voice1gTrials", isDefault: false },
  voice1gKenshiro: { trialKey: "voice1gTrials", isDefault: false },
  voice1gYuria: { trialKey: "voice1gTrials", isDefault: false }
};

function isHokutoVoiceCounterKey(key: HokutoCounterKey): key is HokutoVoiceCounterKey {
  return key in hokutoVoiceCounterMeta;
}

const hokutoBellCounterColumns: readonly HokutoCounterColumnConfig[] = [
  {
    key: "naname",
    title: "斜めベル",
    theme: "yellow",
    minusPosition: "left",
    buttons: [
      { countKey: "normalNanameBell", label: "通常", tone: "yellow-normal" },
      { countKey: "atNaviNanameBell", label: "ナビあり", tone: "yellow-navi" },
      { countKey: "atNoNaviNanameBell", label: "ナビなし", tone: "yellow-nonavi" }
    ]
  },
  {
    key: "heiko",
    title: "平行ベル",
    theme: "deep-yellow",
    minusPosition: "right",
    buttons: [
      { countKey: "normalHeikoBell", label: "通常", tone: "deep-yellow-normal" },
      { countKey: "atNaviHeikoBell", label: "ナビあり", tone: "deep-yellow-navi" },
      { countKey: "atNoNaviHeikoBell", label: "ナビなし", tone: "deep-yellow-nonavi" }
    ]
  }
];

const hokutoAtBonusCounterColumns: readonly HokutoCounterColumnConfig[] = [
  {
    key: "at-set",
    theme: "teal",
    minusPosition: "bottom",
    buttons: [
      {
        countKey: "atSetCount",
        label: "1set",
        subLabel: `+${HOKUTO_AT_GAMES_PER_SET}G`,
        atGamesStep: HOKUTO_AT_GAMES_PER_SET,
        tone: "bonus-teal"
      }
    ]
  },
  {
    key: "shukumei",
    theme: "orange",
    minusPosition: "bottom",
    buttons: [
      {
        countKey: "shukumeiBattleCount",
        label: "宿命バトル",
        subLabel: `+${HOKUTO_AT_GAMES_PER_SHUKUMEI_BATTLE}G`,
        atGamesStep: HOKUTO_AT_GAMES_PER_SHUKUMEI_BATTLE,
        tone: "bonus-orange"
      }
    ]
  },
  {
    key: "muso-tensei-chance",
    theme: "blue",
    minusPosition: "bottom",
    buttons: [
      {
        countKey: "musoTenseiChanceCount",
        label: "無想転生チャンス",
        subLabel: `+${HOKUTO_AT_GAMES_PER_MUSO_TENSEI_CHANCE}G`,
        atGamesStep: HOKUTO_AT_GAMES_PER_MUSO_TENSEI_CHANCE,
        tone: "bonus-blue"
      }
    ]
  }
];

const hokutoRareCounterColumns: readonly HokutoCounterColumnConfig[] = [
  {
    key: "rare-left",
    theme: "rare-left",
    minusPosition: "left",
    buttons: [
      {
        countKey: "middleCherry",
        label: "中段チェリー",
        tone: "rare-red",
        minusClassName: "hokuto-rare-minus-red"
      },
      {
        countKey: "reachEye",
        label: "リーチ目",
        tone: "rare-purple",
        minusClassName: "hokuto-rare-minus-purple"
      }
    ]
  },
  {
    key: "rare-right",
    theme: "green",
    minusPosition: "right",
    buttons: [
      {
        countKey: "weakSuika",
        label: "弱スイカ",
        tone: "rare-green",
        minusClassName: "hokuto-rare-minus-green"
      },
      {
        countKey: "strongSuika",
        label: "強スイカ",
        tone: "rare-deep-green",
        minusClassName: "hokuto-rare-minus-deep-green"
      }
    ]
  }
];

const hokutoVoiceCounterColumns: readonly HokutoCounterColumnConfig[] = [
  {
    key: "voice-no1g",
    title: "1G連非当選",
    trialKey: "voiceNo1gTrials",
    theme: "voice-no1g",
    minusPosition: "left",
    buttons: [
      {
        countKey: "voiceNo1gDefault",
        label: "デフォルト",
        subLabel: "バット・リン",
        tone: "voice-default",
        minusClassName: "hokuto-voice-minus-default"
      },
      {
        countKey: "voiceNo1gShin",
        label: "シン",
        subLabel: "弱",
        quote: "「おまえが思っているほど北斗神拳は無敵ではない」",
        tone: "voice-shin",
        minusClassName: "hokuto-voice-minus-shin"
      },
      {
        countKey: "voiceNo1gSouther",
        label: "サウザー",
        subLabel: "弱",
        quote: "「退かぬ！媚びぬ！省みぬ！」",
        tone: "voice-souther",
        minusClassName: "hokuto-voice-minus-souther"
      },
      {
        countKey: "voiceNo1gJagi",
        label: "ジャギ",
        subLabel: "中",
        quote: "「ケンシロウ おれの名を言ってみろ！」",
        tone: "voice-jagi",
        minusClassName: "hokuto-voice-minus-jagi"
      },
      {
        countKey: "voiceNo1gAmiba",
        label: "アミバ",
        subLabel: "強",
        quote: "「ふむ…この秘孔ではないらしい…」",
        tone: "voice-amiba",
        minusClassName: "hokuto-voice-minus-amiba"
      },
      {
        countKey: "voiceNo1gKenshiro",
        label: "ケンシロウ",
        subLabel: "4以上",
        quote: "「戦うのが北斗神拳伝承者としての宿命だ!!」",
        tone: "voice-kenshiro",
        minusClassName: "hokuto-voice-minus-kenshiro"
      },
      {
        countKey: "voiceNo1gYuria",
        label: "ユリア",
        subLabel: "5以上",
        quote: "「まちつづけるのがわたしの宿命 そしてケンとの約束」",
        tone: "voice-yuria",
        minusClassName: "hokuto-voice-minus-yuria"
      }
    ]
  },
  {
    key: "voice-1g",
    title: "1G連当選",
    trialKey: "voice1gTrials",
    theme: "voice-1g",
    minusPosition: "right",
    buttons: [
      {
        countKey: "voice1gDefault",
        label: "デフォルト",
        subLabel: "バット・リン",
        tone: "voice-default",
        minusClassName: "hokuto-voice-minus-default"
      },
      {
        countKey: "voice1gShin",
        label: "シン",
        subLabel: "弱",
        quote: "「おまえが思っているほど北斗神拳は無敵ではない」",
        tone: "voice-shin",
        minusClassName: "hokuto-voice-minus-shin"
      },
      {
        countKey: "voice1gSouther",
        label: "サウザー",
        subLabel: "弱",
        quote: "「退かぬ！媚びぬ！省みぬ！」",
        tone: "voice-souther",
        minusClassName: "hokuto-voice-minus-souther"
      },
      {
        countKey: "voice1gJagi",
        label: "ジャギ",
        subLabel: "中",
        quote: "「ケンシロウ おれの名を言ってみろ！」",
        tone: "voice-jagi",
        minusClassName: "hokuto-voice-minus-jagi"
      },
      {
        countKey: "voice1gAmiba",
        label: "アミバ",
        subLabel: "強",
        quote: "「ふむ…この秘孔ではないらしい…」",
        tone: "voice-amiba",
        minusClassName: "hokuto-voice-minus-amiba"
      },
      {
        countKey: "voice1gKenshiro",
        label: "ケンシロウ",
        subLabel: "4以上",
        quote: "「戦うのが北斗神拳伝承者としての宿命だ!!」",
        tone: "voice-kenshiro",
        minusClassName: "hokuto-voice-minus-kenshiro"
      },
      {
        countKey: "voice1gYuria",
        label: "ユリア",
        subLabel: "5以上",
        quote: "「まちつづけるのがわたしの宿命 そしてケンとの約束」",
        tone: "voice-yuria",
        minusClassName: "hokuto-voice-minus-yuria"
      }
    ]
  }
];

function HokutoOperationMeter({
  blocks
}: {
  blocks: HokutoOperationMeterBlock[];
}) {
  return (
    <div
      aria-label="直近のカウント操作を色付きブロックで確認する表示"
      className="kabaneri-operation-meter"
      role="img"
    >
      <div className="kabaneri-operation-meter-track" aria-hidden="true">
        {blocks.map((block) => (
          <span
            className={`kabaneri-operation-meter-block kabaneri-operation-meter-block-${block.tone}`}
            key={block.id}
            style={{ right: `${block.progress * 100}%` }}
            title={block.label}
          />
        ))}
      </div>
    </div>
  );
}

function HokutoActionHistoryButton({
  direction,
  disabled,
  onClick
}: {
  direction: "undo" | "redo";
  disabled: boolean;
  onClick: () => void;
}) {
  const isUndo = direction === "undo";
  const label = isUndo ? "元に戻す" : "やり直し";

  return (
    <button
      aria-label={`${label}（直近のカウンター操作）`}
      className="hokuto-bell-history-button character-action-history-button"
      disabled={disabled}
      type="button"
      onClick={onClick}
    >
      <svg
        aria-hidden="true"
        className="character-action-history-icon"
        focusable="false"
        viewBox="0 0 24 24"
      >
        {isUndo ? (
          <>
            <path d="M9 6 4 11l5 5" />
            <path d="M4 11h8.5A7.5 7.5 0 0 1 20 18.5" />
          </>
        ) : (
          <>
            <path d="m15 6 5 5-5 5" />
            <path d="M20 11h-8.5A7.5 7.5 0 0 0 4 18.5" />
          </>
        )}
      </svg>
      <span className="character-action-history-label">{label}</span>
    </button>
  );
}

function HokutoCounterColumns({
  columns,
  getCount,
  getRateText,
  getTrialCount,
  onIncrement,
  onDecrement
}: {
  columns: readonly HokutoCounterColumnConfig[];
  getCount: (key: HokutoCounterKey) => number;
  getRateText?: (key: HokutoCounterKey) => string | null;
  getTrialCount?: (key: HokutoVoiceTrialKey) => number;
  onIncrement: (
    key: HokutoCounterKey,
    tone: HokutoCounterButtonTone,
    label: string,
    atGamesStep?: number
  ) => void;
  onDecrement: (key: HokutoCounterKey, label: string, atGamesStep?: number) => void;
}) {
  return (
    <>
      {columns.map((column) => {
        const trialCount =
          column.trialKey && getTrialCount ? getTrialCount(column.trialKey) : null;

        return (
          <div className="character-point-column" key={column.key}>
            <div className={`character-point-panel character-point-panel-${column.theme}`}>
              {column.title ? (
                <p className="hokuto-bell-column-heading">
                  <span>{column.title}</span>
                  {trialCount !== null ? (
                    <span className="hokuto-voice-column-trials">（{trialCount}回）</span>
                  ) : null}
                </p>
              ) : null}
              <div className="character-point-button-grid">
                {column.buttons.map((button) => {
                  const count = getCount(button.countKey);
                  const rateText = getRateText ? getRateText(button.countKey) : null;
                  const displayName = button.subLabel
                    ? `${button.label}${button.subLabel}`
                    : button.label;
                  const fullLabel = column.title
                    ? `${displayName} ${column.title}`
                    : displayName;
                  const decrementButton = (
                    <button
                      aria-label={`${fullLabel} 1回減らす`}
                      className={`character-point-minus-button${
                        button.minusClassName ? ` ${button.minusClassName}` : ""
                      }`}
                      disabled={count <= 0}
                      type="button"
                      onClick={() =>
                        onDecrement(button.countKey, `${fullLabel} -1`, button.atGamesStep)
                      }
                    >
                      −
                    </button>
                  );
                  const incrementButton = (
                    <button
                      aria-label={`${fullLabel} 1回加算（現在${count}回${
                        rateText && rateText !== "-" ? ` ${rateText}` : ""
                      }）`}
                      className={`character-point-button character-point-button-${button.tone}${
                        button.quote ? " hokuto-voice-button-with-quote" : ""
                      }`}
                      type="button"
                      onClick={() =>
                        onIncrement(
                          button.countKey,
                          button.tone,
                          `${fullLabel} +1`,
                          button.atGamesStep
                        )
                      }
                    >
                      <span className="character-point-button-name">
                        {button.label}
                        {button.subLabel ? (
                          button.quote ? (
                            <span className="hokuto-voice-button-hint">({button.subLabel})</span>
                          ) : (
                            <span className="hokuto-counter-button-sub">{button.subLabel}</span>
                          )
                        ) : null}
                      </span>
                      <span className="character-point-button-stats">
                        <span className="character-point-button-count">{count}</span>
                        {rateText !== null ? (
                          <span className="hokuto-counter-button-rate">{rateText}</span>
                        ) : null}
                      </span>
                      {button.quote ? (
                        <span className="hokuto-voice-button-quote">{button.quote}</span>
                      ) : null}
                    </button>
                  );

                  return (
                    <div
                      className={
                        column.minusPosition === "bottom"
                          ? "hokuto-at-bonus-control"
                          : `character-point-control character-point-control-minus-${column.minusPosition}`
                      }
                      key={button.countKey}
                    >
                      {column.minusPosition === "left" ? (
                        <>
                          {decrementButton}
                          {incrementButton}
                        </>
                      ) : (
                        <>
                          {incrementButton}
                          {decrementButton}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}

function HokutoBellCounter({
  getCount,
  getRateText,
  getTrialCount,
  onIncrement,
  onDecrement,
  operationMeterBlocks,
  canUndo,
  canRedo,
  onUndo,
  onRedo
}: {
  getCount: (key: HokutoCounterKey) => number;
  getRateText: (key: HokutoCounterKey) => string | null;
  getTrialCount: (key: HokutoVoiceTrialKey) => number;
  onIncrement: (
    key: HokutoCounterKey,
    tone: HokutoCounterButtonTone,
    label: string,
    atGamesStep?: number
  ) => void;
  onDecrement: (key: HokutoCounterKey, label: string, atGamesStep?: number) => void;
  operationMeterBlocks: HokutoOperationMeterBlock[];
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
}) {
  return (
    <section
      aria-label="ベル・レア役・ボイスカウンター"
      className="input-group character-points-group"
      data-copy-skip=""
    >
      <div className="hokuto-bell-counter-grid">
        <HokutoCounterColumns
          columns={hokutoBellCounterColumns}
          getCount={getCount}
          getRateText={getRateText}
          onDecrement={onDecrement}
          onIncrement={onIncrement}
        />
        <div className="hokuto-at-bonus-row">
          <HokutoCounterColumns
            columns={hokutoAtBonusCounterColumns}
            getCount={getCount}
            onDecrement={onDecrement}
            onIncrement={onIncrement}
          />
        </div>
        <HokutoOperationMeter blocks={operationMeterBlocks} />
        <HokutoCounterColumns
          columns={hokutoRareCounterColumns}
          getCount={getCount}
          getRateText={getRateText}
          onDecrement={onDecrement}
          onIncrement={onIncrement}
        />
        <div className="hokuto-bell-history-actions">
          <HokutoActionHistoryButton
            direction="undo"
            disabled={!canUndo}
            onClick={onUndo}
          />
          <HokutoActionHistoryButton
            direction="redo"
            disabled={!canRedo}
            onClick={onRedo}
          />
        </div>
        <div className="hokuto-voice-counter-row">
          <HokutoCounterColumns
            columns={hokutoVoiceCounterColumns}
            getCount={getCount}
            getTrialCount={getTrialCount}
            onDecrement={onDecrement}
            onIncrement={onIncrement}
          />
        </div>
      </div>
    </section>
  );
}

export default function HokutoPage() {
  const [inputValues, setInputValues] = useState<Record<string, string>>(initialValues);
  const [errorMessage, setErrorMessage] = useState("");
  const [settingExpectationTable, setSettingExpectationTable] = useState<
    | {
        headerText: string;
        payoutHeaderText: string;
        hourlyText: string;
        rows: Array<{
          label: string;
          payoutText: string;
          expectationText: string;
          probabilityText: string;
          weightedText: string;
        }>;
        totalPayoutText: string;
        totalText: string;
      }
    | null
  >(null);
  const [overallSettingRows, setOverallSettingRows] = useState<
    Array<{ label: string; value: string }> | null
  >(null);
  const [probabilityGroups, setProbabilityGroups] = useState<
    Array<{
      title: string;
      headerText: string;
      columns: Array<{
        label: string;
        summaryText: string;
        values: Array<{ label: string; value: string }>;
      }>;
    }> | null
  >(null);
  const [hasLoadedSavedValues, setHasLoadedSavedValues] = useState(false);
  const [undoHistory, setUndoHistory] = useState<Array<Record<string, string>>>([]);
  const [redoHistory, setRedoHistory] = useState<Array<Record<string, string>>>([]);
  const [operationMeterBlocks, setOperationMeterBlocks] = useState<
    HokutoOperationMeterBlock[]
  >([]);
  const operationMeterBlockIdRef = useRef(0);
  const hasOperationMeterBlocks = operationMeterBlocks.length > 0;

  useEffect(() => {
    if (!hasOperationMeterBlocks) {
      return;
    }

    const intervalId = window.setInterval(() => {
      const progressIncrement =
        OPERATION_METER_TICK_MS / OPERATION_METER_DURATION_MS;

      setOperationMeterBlocks((current) =>
        current
          .map((block) => ({
            ...block,
            progress: block.progress + progressIncrement
          }))
          .filter((block) => block.progress <= 1.05)
      );
    }, OPERATION_METER_TICK_MS);

    return () => window.clearInterval(intervalId);
  }, [hasOperationMeterBlocks]);

  const resetResults = () => {
    setErrorMessage("");
    setSettingExpectationTable(null);
    setOverallSettingRows(null);
    setProbabilityGroups(null);
  };

  const clearActionHistory = () => {
    setUndoHistory([]);
    setRedoHistory([]);
  };

  const addOperationMeterBlock = (
    tone: HokutoOperationMeterTone,
    label: string
  ) => {
    operationMeterBlockIdRef.current += 1;
    const nextBlock: HokutoOperationMeterBlock = {
      id: operationMeterBlockIdRef.current,
      label,
      progress: 0,
      tone
    };

    setOperationMeterBlocks((current) => {
      const separatedBlocks = current
        .filter((block) => block.progress <= 1.05)
        .slice(-(OPERATION_METER_MAX_BLOCKS - 1));
      let minimumProgress = OPERATION_METER_MINIMUM_GAP;

      for (let index = separatedBlocks.length - 1; index >= 0; index -= 1) {
        const block = separatedBlocks[index];
        const separatedProgress = Math.max(block.progress, minimumProgress);

        separatedBlocks[index] = {
          ...block,
          progress: separatedProgress
        };
        minimumProgress = separatedProgress + OPERATION_METER_MINIMUM_GAP;
      }

      return [...separatedBlocks, nextBlock];
    });
  };

  const saveSlots = useSaveSlots({
    storageKey: STORAGE_KEY,
    inputValues,
    initialValues,
    isReady: hasLoadedSavedValues,
    onLoad: (nextValues) => {
      setInputValues(nextValues);
      clearActionHistory();
      resetResults();
    }
  });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);

      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, unknown>;
        const nextValues: Record<string, string> = { ...initialValues };

        Object.entries(parsed).forEach(([key, value]) => {
          if (typeof value === "string" && key in nextValues) {
            nextValues[key] = value;
          }
        });

        setInputValues(nextValues);
      }
    } catch {
      // 端末内保存の読込に失敗した場合は初期値を使う
    }

    setHasLoadedSavedValues(true);
  }, []);

  useEffect(() => {
    if (!hasLoadedSavedValues) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(inputValues));
  }, [hasLoadedSavedValues, inputValues]);

  // 総G数・通常時G数・AT中G数のうち2つが揃っていれば、未入力の1つを自動補完の目安として薄く表示する
  const liveBeforeGames = toNumber(inputValues.beforeGames ?? "");
  const liveCurrentGamesRaw = inputValues.currentGames ?? "";
  const liveNormalGamesRaw = inputValues.normalGames ?? "";
  const liveAtGamesRaw = inputValues.atGames ?? "";
  const liveHasCurrentGames = liveCurrentGamesRaw.trim() !== "";
  const liveHasNormalGames = liveNormalGamesRaw.trim() !== "";
  const liveHasAtGames = liveAtGamesRaw.trim() !== "";
  const livePracticeGamesFromTotal = liveHasCurrentGames
    ? toNumber(liveCurrentGamesRaw) - liveBeforeGames
    : 0;
  const liveNormalGames = toNumber(liveNormalGamesRaw);
  const liveAtGames = toNumber(liveAtGamesRaw);
  const liveEffectivePracticeGames = liveHasCurrentGames
    ? Math.max(0, livePracticeGamesFromTotal)
    : liveHasNormalGames && liveHasAtGames
      ? Math.max(0, liveNormalGames + liveAtGames)
      : 0;
  const liveEffectiveAtGames = liveHasAtGames
    ? Math.max(0, liveAtGames)
    : liveHasCurrentGames && liveHasNormalGames
      ? Math.max(0, livePracticeGamesFromTotal - liveNormalGames)
      : 0;
  const fieldPlaceholders: Record<string, string> = {
    currentGames:
      !liveHasCurrentGames &&
      liveHasNormalGames &&
      liveHasAtGames &&
      liveNormalGames >= 0 &&
      liveAtGames >= 0 &&
      liveNormalGames + liveAtGames > 0
        ? String(liveBeforeGames + liveNormalGames + liveAtGames)
        : "",
    normalGames:
      !liveHasNormalGames &&
      livePracticeGamesFromTotal > 0 &&
      liveHasAtGames &&
      liveAtGames >= 0 &&
      livePracticeGamesFromTotal >= liveAtGames
        ? String(livePracticeGamesFromTotal - liveAtGames)
        : "",
    atGames:
      !liveHasAtGames &&
      livePracticeGamesFromTotal > 0 &&
      liveHasNormalGames &&
      liveNormalGames >= 0 &&
      livePracticeGamesFromTotal >= liveNormalGames
        ? String(livePracticeGamesFromTotal - liveNormalGames)
        : ""
  };

  const medalRentValue = toNumber(inputValues.medalRent ?? "");
  const exchangeRateValue = toNumber(inputValues.exchangeRate ?? "");
  const cashInvestmentValue = Math.max(0, toNumber(inputValues.cashInvestment ?? ""));
  const liveYenPerMedal = medalRentValue > 0 ? 1000 / medalRentValue : 0;
  const liveExchangeYen = exchangeRateValue > 0 ? 100 / exchangeRateValue : 0;
  const liveCashGapLoss =
    medalRentValue > 0 && exchangeRateValue > 0
      ? cashInvestmentValue * (1 - (medalRentValue * liveExchangeYen) / 1000)
      : 0;
  const liveFieldTexts: Record<string, string> = {
    medalRent: medalRentValue > 0 ? formatTruncatedYen(liveYenPerMedal) : "",
    exchangeRate: exchangeRateValue > 0 ? formatTruncatedYen(liveExchangeYen) : "",
    cashInvestment:
      cashInvestmentValue > 0 && liveCashGapLoss > 0 ? formatLossYen(liveCashGapLoss) : ""
  };

  const getVoiceTrialCount = (trialKey: HokutoVoiceTrialKey) =>
    Math.max(0, Math.floor(toNumber(inputValues[trialKey] ?? "")));

  const getVoiceCharacterSum = (
    values: Record<string, string>,
    trialKey: HokutoVoiceTrialKey
  ) =>
    hokutoVoiceCharacterKeysByTrial[trialKey].reduce(
      (sum, itemKey) => sum + Math.max(0, Math.floor(toNumber(values[itemKey] ?? ""))),
      0
    );

  const getBellCount = (key: HokutoCounterKey) => {
    if (isHokutoVoiceCounterKey(key)) {
      const meta = hokutoVoiceCounterMeta[key];

      if (meta.isDefault) {
        const trials = Math.max(0, Math.floor(toNumber(inputValues[meta.trialKey] ?? "")));
        const characterSum = getVoiceCharacterSum(inputValues, meta.trialKey);
        return Math.max(0, trials - characterSum);
      }
    }

    return Math.max(0, Math.floor(toNumber(inputValues[key] ?? "")));
  };

  const getCounterRateText = (key: HokutoCounterKey): string | null => {
    switch (key) {
      case "normalHeikoBell": {
        const naname = getBellCount("normalNanameBell");
        const heiko = getBellCount("normalHeikoBell");
        return heiko > 0 ? `1 / ${(naname / heiko).toFixed(2)}` : "-";
      }
      case "atNaviHeikoBell": {
        const naname = getBellCount("atNaviNanameBell");
        const heiko = getBellCount("atNaviHeikoBell");
        return heiko > 0 ? `1 / ${(naname / heiko).toFixed(2)}` : "-";
      }
      case "atNoNaviNanameBell":
      case "atNoNaviHeikoBell":
        return formatProbability(getBellCount(key), liveEffectiveAtGames);
      case "middleCherry":
      case "reachEye":
      case "weakSuika":
      case "strongSuika":
        return formatProbability(getBellCount(key), liveEffectivePracticeGames);
      default:
        return null;
    }
  };

  const applyUndoableInputUpdate = (
    updater: (current: Record<string, string>) => Record<string, string>
  ) => {
    const nextValues = updater(inputValues);

    if (nextValues === inputValues) {
      return false;
    }

    setUndoHistory((current) => [
      ...current.slice(-(ACTION_HISTORY_LIMIT - 1)),
      inputValues
    ]);
    setRedoHistory([]);
    setInputValues(nextValues);
    return true;
  };

  const handleBellIncrement = (
    key: HokutoCounterKey,
    tone: HokutoCounterButtonTone,
    label: string,
    atGamesStep = 0
  ) => {
    const updated = applyUndoableInputUpdate((current) => {
      if (isHokutoVoiceCounterKey(key)) {
        const meta = hokutoVoiceCounterMeta[key];
        const currentTrials = Math.max(0, Math.floor(toNumber(current[meta.trialKey] ?? "")));
        const characterSum = getVoiceCharacterSum(current, meta.trialKey);
        const nextTrials = Math.max(currentTrials, characterSum) + 1;

        if (meta.isDefault) {
          return {
            ...current,
            [meta.trialKey]: String(nextTrials)
          };
        }

        const currentCount = Math.max(0, Math.floor(toNumber(current[key] ?? "")));

        return {
          ...current,
          [key]: String(currentCount + 1),
          [meta.trialKey]: String(nextTrials)
        };
      }

      const currentCount = Math.max(0, Math.floor(toNumber(current[key] ?? "")));
      const nextAtGames =
        atGamesStep > 0
          ? Math.max(0, Math.floor(toNumber(current.atGames ?? ""))) + atGamesStep
          : null;

      return {
        ...current,
        [key]: String(currentCount + 1),
        ...(nextAtGames !== null ? { atGames: String(nextAtGames) } : {})
      };
    });

    if (updated) {
      addOperationMeterBlock(tone, label);
    }
  };

  const handleBellDecrement = (
    key: HokutoCounterKey,
    label: string,
    atGamesStep = 0
  ) => {
    const updated = applyUndoableInputUpdate((current) => {
      if (isHokutoVoiceCounterKey(key)) {
        const meta = hokutoVoiceCounterMeta[key];
        const currentTrials = Math.max(0, Math.floor(toNumber(current[meta.trialKey] ?? "")));

        if (meta.isDefault) {
          const characterSum = getVoiceCharacterSum(current, meta.trialKey);

          if (currentTrials - characterSum <= 0) {
            return current;
          }

          const nextTrials = currentTrials - 1;

          return {
            ...current,
            [meta.trialKey]: nextTrials > 0 ? String(nextTrials) : ""
          };
        }

        const currentCount = Math.max(0, Math.floor(toNumber(current[key] ?? "")));

        if (currentCount <= 0) {
          return current;
        }

        const nextCount = currentCount - 1;
        const nextTrials = Math.max(0, currentTrials - 1);

        return {
          ...current,
          [key]: nextCount > 0 ? String(nextCount) : "",
          [meta.trialKey]: nextTrials > 0 ? String(nextTrials) : ""
        };
      }

      const currentCount = Math.max(0, Math.floor(toNumber(current[key] ?? "")));

      if (currentCount <= 0) {
        return current;
      }

      const nextCount = currentCount - 1;
      const currentAtGames = Math.max(0, Math.floor(toNumber(current.atGames ?? "")));
      const nextAtGames =
        atGamesStep > 0 ? Math.max(0, currentAtGames - atGamesStep) : null;

      return {
        ...current,
        [key]: nextCount > 0 ? String(nextCount) : "",
        ...(nextAtGames !== null
          ? { atGames: nextAtGames > 0 ? String(nextAtGames) : "" }
          : {})
      };
    });

    if (updated) {
      addOperationMeterBlock("white", label);
    }
  };

  const handleUndo = () => {
    const previousValues = undoHistory[undoHistory.length - 1];

    if (!previousValues) {
      return;
    }

    setUndoHistory(undoHistory.slice(0, -1));
    setRedoHistory((current) => [
      ...current.slice(-(ACTION_HISTORY_LIMIT - 1)),
      inputValues
    ]);
    setInputValues(previousValues);
    addOperationMeterBlock("gray", "元に戻す");
  };

  const handleRedo = () => {
    const nextValues = redoHistory[redoHistory.length - 1];

    if (!nextValues) {
      return;
    }

    setRedoHistory(redoHistory.slice(0, -1));
    setUndoHistory((current) => [
      ...current.slice(-(ACTION_HISTORY_LIMIT - 1)),
      inputValues
    ]);
    setInputValues(nextValues);
    addOperationMeterBlock("gray", "やり直し");
  };

  const handleDirectInputChange = (key: string, value: string) => {
    clearActionHistory();
    setInputValues((current) => ({
      ...current,
      [key]: value
    }));
  };

  const handleMyslotInputChange = (value: string) => {
    const parsed = parseHokutoMyslotFields(value);

    clearActionHistory();
    setInputValues((current) => {
      const shukumeiCount = Math.max(
        0,
        Math.floor(toNumber(current.shukumeiBattleCount ?? ""))
      );
      const musoTenseiCount = Math.max(
        0,
        Math.floor(toNumber(current.musoTenseiChanceCount ?? ""))
      );
      // 1set+30G分はマイスロの累計set数を優先して上書きし、宿命バトル・無想転生チャンスの手動カウント分を別に加算する
      const nextAtGames =
        parsed.atGames !== null
          ? parsed.atGames +
            shukumeiCount * HOKUTO_AT_GAMES_PER_SHUKUMEI_BATTLE +
            musoTenseiCount * HOKUTO_AT_GAMES_PER_MUSO_TENSEI_CHANCE
          : null;

      return {
        ...current,
        myslotText: value,
        ...(parsed.totalGames === null
          ? {}
          : {
              beforeGames: "0",
              currentGames: String(parsed.totalGames)
            }),
        ...(parsed.normalGames === null ? {} : { normalGames: String(parsed.normalGames) }),
        ...(parsed.cumulativeSets === null
          ? {}
          : {
              atSetCount: parsed.cumulativeSets > 0 ? String(parsed.cumulativeSets) : ""
            }),
        ...(nextAtGames === null
          ? {}
          : { atGames: nextAtGames > 0 ? String(nextAtGames) : "" }),
        ...(parsed.middleCherry === null ? {} : { middleCherry: String(parsed.middleCherry) }),
        ...(parsed.weakSuika === null ? {} : { weakSuika: String(parsed.weakSuika) }),
        ...(parsed.strongSuika === null ? {} : { strongSuika: String(parsed.strongSuika) })
      };
    });
  };

  const handleClear = () => {
    clearActionHistory();
    saveSlots.onClearCurrentData();
  };

  const handleClearAll = () => {
    clearActionHistory();
    saveSlots.onClearAllData();
  };

  const handleEstimate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const beforeGamesRaw = inputValues.beforeGames ?? "";
    const currentGamesRaw = inputValues.currentGames ?? "";
    const normalGamesRaw = inputValues.normalGames ?? "";
    const atGamesRaw = inputValues.atGames ?? "";
    const middleCherryRaw = inputValues.middleCherry ?? "";
    const weakSuikaRaw = inputValues.weakSuika ?? "";
    const strongSuikaRaw = inputValues.strongSuika ?? "";
    const reachEyeRaw = inputValues.reachEye ?? "";
    const normalNanameBellRaw = inputValues.normalNanameBell ?? "";
    const normalHeikoBellRaw = inputValues.normalHeikoBell ?? "";
    const atNaviNanameBellRaw = inputValues.atNaviNanameBell ?? "";
    const atNaviHeikoBellRaw = inputValues.atNaviHeikoBell ?? "";
    const atNoNaviNanameBellRaw = inputValues.atNoNaviNanameBell ?? "";
    const atNoNaviHeikoBellRaw = inputValues.atNoNaviHeikoBell ?? "";
    const myslotText = inputValues.myslotText ?? "";
    const useTrophy = (inputValues.useTrophy ?? "1") !== "0";
    const trophySummary = parseHokutoMyslotTrophySummary(myslotText);
    const hasValidTrophyInput = useTrophy && trophySummary.minimumSetting > 0;

    const hasBeforeGamesInput = beforeGamesRaw.trim() !== "";
    const hasCurrentGamesInput = currentGamesRaw.trim() !== "";
    const hasNormalGamesInput = normalGamesRaw.trim() !== "";
    const hasAtGamesInput = atGamesRaw.trim() !== "";
    const hasMiddleCherryInput = middleCherryRaw.trim() !== "";
    const hasWeakSuikaInput = weakSuikaRaw.trim() !== "";
    const hasStrongSuikaInput = strongSuikaRaw.trim() !== "";
    const hasReachEyeInput = reachEyeRaw.trim() !== "";
    const hasNormalNanameBellInput = normalNanameBellRaw.trim() !== "";
    const hasNormalHeikoBellInput = normalHeikoBellRaw.trim() !== "";
    const hasAtNaviNanameBellInput = atNaviNanameBellRaw.trim() !== "";
    const hasAtNaviHeikoBellInput = atNaviHeikoBellRaw.trim() !== "";
    const hasAtNoNaviNanameBellInput = atNoNaviNanameBellRaw.trim() !== "";
    const hasAtNoNaviHeikoBellInput = atNoNaviHeikoBellRaw.trim() !== "";
    const hasAnyNormalBellInput = hasNormalNanameBellInput || hasNormalHeikoBellInput;
    const hasAnyAtNaviBellInput = hasAtNaviNanameBellInput || hasAtNaviHeikoBellInput;
    const hasAnyAtNoNaviBellInput = hasAtNoNaviNanameBellInput || hasAtNoNaviHeikoBellInput;
    const hasSuikaInput = hasWeakSuikaInput || hasStrongSuikaInput;
    const hasRareRoleInput = hasMiddleCherryInput || hasSuikaInput;

    const voiceInputs = voiceCategoryConfigs.map((config) => {
      const trialsRaw = inputValues[config.trialKey] ?? "";
      const hasTrialsInput = trialsRaw.trim() !== "";
      const trials = toNumber(trialsRaw);
      const itemRaws = config.items.map((item) => inputValues[item.key] ?? "");
      const hasAnyItemInput = itemRaws.some((raw) => raw.trim() !== "");
      const counts = itemRaws.map(toNumber);
      const sumCount = counts.reduce((sum, value) => sum + value, 0);
      const kenshiroRaw = inputValues[config.kenshiroKey] ?? "";
      const yuriaRaw = inputValues[config.yuriaKey] ?? "";
      const hasKenshiroInput = kenshiroRaw.trim() !== "";
      const hasYuriaInput = yuriaRaw.trim() !== "";
      const kenshiro = toNumber(kenshiroRaw);
      const yuria = toNumber(yuriaRaw);
      const totalRecordedCount = sumCount + kenshiro + yuria;
      const confirmMinSetting = yuria > 0 ? 5 : kenshiro > 0 ? 4 : 0;

      return {
        config,
        hasTrialsInput,
        trials,
        itemRaws,
        hasAnyItemInput,
        counts,
        sumCount,
        hasKenshiroInput,
        hasYuriaInput,
        kenshiro,
        yuria,
        totalRecordedCount,
        confirmMinSetting,
        hasValidTrials: hasTrialsInput && trials > 0
      };
    });

    const totalVoiceKenshiro = voiceInputs.reduce((sum, voice) => sum + voice.kenshiro, 0);
    const totalVoiceYuria = voiceInputs.reduce((sum, voice) => sum + voice.yuria, 0);
    const voiceConfirmMinSetting =
      totalVoiceYuria > 0 ? 5 : totalVoiceKenshiro > 0 ? 4 : 0;
    const hasValidVoiceConfirmInput = voiceConfirmMinSetting > 0;
    const minimumConfirmedSetting = Math.max(
      hasValidTrophyInput ? trophySummary.minimumSetting : 0,
      voiceConfirmMinSetting
    );

    const hasAnyVoiceInput = voiceInputs.some(
      (voice) =>
        voice.hasTrialsInput ||
        voice.hasAnyItemInput ||
        voice.hasKenshiroInput ||
        voice.hasYuriaInput
    );
    const hasValidVoiceInput = voiceInputs.some((voice) => voice.hasValidTrials);

    if (
      !hasCurrentGamesInput &&
      !hasNormalGamesInput &&
      !hasAtGamesInput &&
      !hasAnyVoiceInput &&
      !hasAnyNormalBellInput &&
      !hasAnyAtNaviBellInput &&
      !hasAnyAtNoNaviBellInput &&
      !hasValidTrophyInput
    ) {
      resetResults();
      return;
    }

    const beforeGames = toNumber(beforeGamesRaw);
    const currentGames = toNumber(currentGamesRaw);
    const normalGames = toNumber(normalGamesRaw);
    const atGames = toNumber(atGamesRaw);
    const middleCherry = toNumber(middleCherryRaw);
    const weakSuika = toNumber(weakSuikaRaw);
    const strongSuika = toNumber(strongSuikaRaw);
    const reachEye = toNumber(reachEyeRaw);
    const normalNanameBell = toNumber(normalNanameBellRaw);
    const normalHeikoBell = toNumber(normalHeikoBellRaw);
    const atNaviNanameBell = toNumber(atNaviNanameBellRaw);
    const atNaviHeikoBell = toNumber(atNaviHeikoBellRaw);
    const atNoNaviNanameBell = toNumber(atNoNaviNanameBellRaw);
    const atNoNaviHeikoBell = toNumber(atNoNaviHeikoBellRaw);

    const integerInputs = [
      ...(hasBeforeGamesInput ? [beforeGames] : []),
      ...(hasCurrentGamesInput ? [currentGames] : []),
      ...(hasNormalGamesInput ? [normalGames] : []),
      ...(hasAtGamesInput ? [atGames] : []),
      ...(hasMiddleCherryInput ? [middleCherry] : []),
      ...(hasWeakSuikaInput ? [weakSuika] : []),
      ...(hasStrongSuikaInput ? [strongSuika] : []),
      ...(hasReachEyeInput ? [reachEye] : []),
      ...(hasNormalNanameBellInput ? [normalNanameBell] : []),
      ...(hasNormalHeikoBellInput ? [normalHeikoBell] : []),
      ...(hasAtNaviNanameBellInput ? [atNaviNanameBell] : []),
      ...(hasAtNaviHeikoBellInput ? [atNaviHeikoBell] : []),
      ...(hasAtNoNaviNanameBellInput ? [atNoNaviNanameBell] : []),
      ...(hasAtNoNaviHeikoBellInput ? [atNoNaviHeikoBell] : []),
      ...voiceInputs.flatMap((voice) => [
        ...(voice.hasTrialsInput ? [voice.trials] : []),
        ...voice.counts.filter((_, index) => voice.itemRaws[index].trim() !== ""),
        ...(voice.hasKenshiroInput ? [voice.kenshiro] : []),
        ...(voice.hasYuriaInput ? [voice.yuria] : [])
      ])
    ];

    if (integerInputs.some((value) => value < 0 || !Number.isInteger(value))) {
      resetResults();
      setErrorMessage("G数・小役回数・ベル回数・ボイス回数は0以上の整数で入力してください。");
      return;
    }

    for (const voice of voiceInputs) {
      if (!voice.hasTrialsInput && voice.hasAnyItemInput) {
        resetResults();
        setErrorMessage(`${voice.config.title}の試行回数を入力してください。`);
        return;
      }

      if (voice.hasTrialsInput && voice.totalRecordedCount > voice.trials) {
        resetResults();
        setErrorMessage(`${voice.config.title}の合計回数は試行回数以下にしてください。`);
        return;
      }
    }

    // 実践総G数・AT中G数の確定（未入力の1項目を他2項目から補完）
    const practiceGamesFromTotal = hasCurrentGamesInput ? currentGames - beforeGames : 0;

    if (hasCurrentGamesInput && practiceGamesFromTotal <= 0) {
      resetResults();
      setErrorMessage("現在のG数は開始前のG数より大きい値を入力してください。");
      return;
    }

    if (hasCurrentGamesInput && hasNormalGamesInput && normalGames > practiceGamesFromTotal) {
      resetResults();
      setErrorMessage("通常時G数は実践総G数以下にしてください。");
      return;
    }

    const hasEffectivePracticeGames =
      hasCurrentGamesInput || (hasNormalGamesInput && hasAtGamesInput && normalGames + atGames > 0);
    const effectivePracticeGames = hasCurrentGamesInput
      ? practiceGamesFromTotal
      : hasNormalGamesInput && hasAtGamesInput
        ? normalGames + atGames
        : 0;

    const hasEffectiveAtGames =
      hasAtGamesInput || (hasCurrentGamesInput && hasNormalGamesInput);
    const effectiveAtGames = hasAtGamesInput
      ? atGames
      : hasCurrentGamesInput && hasNormalGamesInput
        ? Math.max(0, practiceGamesFromTotal - normalGames)
        : 0;

    const suikaTotal = weakSuika + strongSuika;
    const rareRoleTotal = middleCherry + suikaTotal;
    const normalBellTotal = normalNanameBell + normalHeikoBell;
    const atNaviBellTotal = atNaviNanameBell + atNaviHeikoBell;
    const atNoNaviBellTotal = atNoNaviNanameBell + atNoNaviHeikoBell;

    if (hasEffectivePracticeGames && hasRareRoleInput && rareRoleTotal > effectivePracticeGames) {
      resetResults();
      setErrorMessage("中段チェリー・弱スイカ・強スイカの合計回数は実践G数以下にしてください。");
      return;
    }

    if (hasEffectivePracticeGames && hasReachEyeInput && reachEye > effectivePracticeGames) {
      resetResults();
      setErrorMessage("リーチ目の回数は実践G数以下にしてください。");
      return;
    }

    if (hasEffectiveAtGames && hasAnyAtNoNaviBellInput) {
      if (
        hasAtNoNaviNanameBellInput &&
        hasAtNoNaviHeikoBellInput &&
        atNoNaviBellTotal > effectiveAtGames
      ) {
        resetResults();
        setErrorMessage("AT中ナビ無しベルの合計回数はAT中G数以下にしてください。");
        return;
      }

      if (
        (hasAtNoNaviNanameBellInput && atNoNaviNanameBell > effectiveAtGames) ||
        (hasAtNoNaviHeikoBellInput && atNoNaviHeikoBell > effectiveAtGames)
      ) {
        resetResults();
        setErrorMessage("AT中ナビ無しベルの回数はAT中G数以下にしてください。");
        return;
      }
    }

    const hasValidRareRoleInput = hasEffectivePracticeGames && hasRareRoleInput;
    const hasValidReachEyeInput = hasEffectivePracticeGames && hasReachEyeInput;
    const hasValidNormalBellInput = hasAnyNormalBellInput && normalBellTotal > 0;
    const hasValidAtNaviBellInput = hasAnyAtNaviBellInput && atNaviBellTotal > 0;
    const hasValidAtNoNaviBellInput =
      hasEffectiveAtGames && effectiveAtGames > 0 && hasAnyAtNoNaviBellInput;
    const hasAnyEstimateInput =
      hasValidRareRoleInput ||
      hasValidReachEyeInput ||
      hasValidNormalBellInput ||
      hasValidAtNaviBellInput ||
      hasValidAtNoNaviBellInput ||
      hasValidVoiceInput ||
      hasValidVoiceConfirmInput ||
      hasValidTrophyInput;

    if (!hasEffectivePracticeGames && !hasAnyEstimateInput) {
      resetResults();
      return;
    }

    setErrorMessage("");

    const medalRent = toNumber(inputValues.medalRent ?? "");
    const exchangeRate = toNumber(inputValues.exchangeRate ?? "");
    const cashInvestment = Math.max(0, toNumber(inputValues.cashInvestment ?? ""));
    const yenPerMedal = exchangeRate > 0 ? 100 / exchangeRate : 0;
    const cashGapLoss =
      medalRent > 0 && exchangeRate > 0
        ? cashInvestment * (1 - (medalRent * yenPerMedal) / 1000)
        : 0;

    const settingExpectationValues = settingRates.map((setting) => ({
      label: setting.label,
      payoutRate: setting.payoutRate,
      payoutText: setting.payoutText,
      expectedYen:
        effectivePracticeGames * 3 * yenPerMedal * (setting.payoutRate - 1) - cashGapLoss
    }));

    setProbabilityGroups([
      {
        title: "小役合算",
        headerText: `${effectivePracticeGames}G`,
        columns: [
          buildDetailColumn(
            "中段チェリー+弱&強スイカ合算",
            "rareRoleTotal",
            rareRoleTotal,
            effectivePracticeGames,
            hasValidRareRoleInput
          ),
          buildDetailColumn(
            "弱&強スイカ合算",
            "suikaTotal",
            suikaTotal,
            effectivePracticeGames,
            hasEffectivePracticeGames && hasSuikaInput
          )
        ]
      },
      {
        title: "小役個別",
        headerText: `${effectivePracticeGames}G`,
        columns: [
          buildDetailColumn(
            "中段チェリー",
            "middleCherryTotal",
            middleCherry,
            effectivePracticeGames,
            hasEffectivePracticeGames && hasMiddleCherryInput
          ),
          buildDetailColumn(
            "弱スイカ",
            "weakSuika",
            weakSuika,
            effectivePracticeGames,
            hasEffectivePracticeGames && hasWeakSuikaInput
          ),
          buildDetailColumn(
            "強スイカ",
            "strongSuikaTotal",
            strongSuika,
            effectivePracticeGames,
            hasEffectivePracticeGames && hasStrongSuikaInput
          ),
          buildDetailColumn(
            "リーチ目",
            "reachEye",
            reachEye,
            effectivePracticeGames,
            hasValidReachEyeInput
          )
        ]
      },
      buildBellRatioGroupDetail(
        "通常時ベル",
        "normalHeikoBellRate",
        normalNanameBell,
        normalHeikoBell,
        hasValidNormalBellInput
      ),
      buildBellRatioGroupDetail(
        "AT中ナビありベル",
        "atNaviHeikoBellRate",
        atNaviNanameBell,
        atNaviHeikoBell,
        hasValidAtNaviBellInput
      ),
      buildAtNoNaviBellGroupDetail({
        hasEffectiveAtGames,
        effectiveAtGames,
        nanameCount: atNoNaviNanameBell,
        heikoCount: atNoNaviHeikoBell,
        hasNanameInput: hasAtNoNaviNanameBellInput,
        hasHeikoInput: hasAtNoNaviHeikoBellInput
      }),
      ...voiceInputs.map((voice) =>
        buildVoiceGroupDetail(
          voice.config,
          voice.trials,
          voice.counts,
          voice.hasValidTrials,
          voice.confirmMinSetting,
          voice.kenshiro,
          voice.yuria
        )
      ),
      buildVoiceConfirmGroupDetail(totalVoiceKenshiro, totalVoiceYuria),
      buildTrophyGroupDetail(myslotText)
    ]);

    if (!hasAnyEstimateInput) {
      setOverallSettingRows(null);
      setSettingExpectationTable({
        headerText: `${effectivePracticeGames}G`,
        payoutHeaderText: "公表値",
        hourlyText: "-",
        rows: settingExpectationValues.map((row) => ({
          label: row.label,
          payoutText: row.payoutText,
          expectationText: formatYen(row.expectedYen),
          probabilityText: "-",
          weightedText: "-"
        })),
        totalPayoutText: "-",
        totalText: "-"
      });
      return;
    }

    // 総合推測は入力済みの各要素を掛け合わせ、トロフィー・ボイスの確定条件で候補外設定を除外する
    const probabilities = normalizeLogWeights(
      settingRates.map((setting) => {
        if (minimumConfirmedSetting > 0 && setting.rank < minimumConfirmedSetting) {
          return Number.NEGATIVE_INFINITY;
        }

        let logValue = 0;

        if (hasValidRareRoleInput) {
          logValue += calculateLogBinomialProbability(
            rareRoleTotal,
            effectivePracticeGames,
            setting.rareRoleTotal
          );
        }

        if (hasValidReachEyeInput) {
          logValue += calculateLogBinomialProbability(
            reachEye,
            effectivePracticeGames,
            setting.reachEye
          );
        }

        if (hasValidNormalBellInput) {
          logValue += calculateLogBinomialProbability(
            normalHeikoBell,
            normalBellTotal,
            setting.normalHeikoBellRate
          );
        }

        if (hasValidAtNaviBellInput) {
          logValue += calculateLogBinomialProbability(
            atNaviHeikoBell,
            atNaviBellTotal,
            setting.atNaviHeikoBellRate
          );
        }

        if (hasValidAtNoNaviBellInput) {
          if (hasAtNoNaviNanameBellInput && hasAtNoNaviHeikoBellInput) {
            logValue += calculateLogMultinomialProbability(
              [atNoNaviNanameBell, atNoNaviHeikoBell],
              [setting.atNoNaviNanameRate, setting.atNoNaviHeikoRate],
              effectiveAtGames
            );
          } else if (hasAtNoNaviNanameBellInput) {
            logValue += calculateLogBinomialProbability(
              atNoNaviNanameBell,
              effectiveAtGames,
              setting.atNoNaviNanameRate
            );
          } else if (hasAtNoNaviHeikoBellInput) {
            logValue += calculateLogBinomialProbability(
              atNoNaviHeikoBell,
              effectiveAtGames,
              setting.atNoNaviHeikoRate
            );
          }
        }

        voiceInputs.forEach((voice) => {
          if (voice.hasValidTrials) {
            logValue += calculateLogMultinomialProbability(
              voice.counts,
              voice.config.items.map((item) => setting[item.metricKey]),
              voice.trials
            );
          }
        });

        return logValue;
      })
    );

    setOverallSettingRows(
      settingRates.map((setting, index) => ({
        label: setting.label,
        value: formatPercent(probabilities[index])
      }))
    );

    const expectationRows = settingExpectationValues.map((row, index) => {
      const probability = probabilities[index];

      return {
        label: row.label,
        payoutText: row.payoutText,
        expectationText: hasEffectivePracticeGames ? formatYen(row.expectedYen) : "-",
        probabilityText: formatPercent(probability),
        weightedText: hasEffectivePracticeGames ? formatYen(row.expectedYen * probability) : "-"
      };
    });

    const totalExpectedYen = settingExpectationValues.reduce(
      (sum, row, index) => sum + row.expectedYen * probabilities[index],
      0
    );
    const totalExpectedPayoutRate = settingExpectationValues.reduce(
      (sum, row, index) => sum + row.payoutRate * probabilities[index],
      0
    );
    const hourlyExpectedYen = hasEffectivePracticeGames
      ? (totalExpectedYen * 700) / effectivePracticeGames
      : 700 * 3 * yenPerMedal * (totalExpectedPayoutRate - 1);

    setSettingExpectationTable({
      headerText: hasEffectivePracticeGames ? `${effectivePracticeGames}G` : "G数未入力",
      payoutHeaderText: "公表値",
      hourlyText: formatHourlyYen(hourlyExpectedYen),
      rows: expectationRows,
      totalPayoutText: formatPayout(totalExpectedPayoutRate),
      totalText: hasEffectivePracticeGames ? formatYen(totalExpectedYen) : "-"
    });
  };

  return (
    <main className="page-shell">
      <div className="card card-wide">
        <MachinePageHeader
          title="スマスロ北斗の拳"
          onClear={handleClear}
          onClearAll={handleClearAll}
        >
          <SaveSlotControls {...saveSlots} />
        </MachinePageHeader>
        <form className="input-form" noValidate onSubmit={handleEstimate}>
          <AutoEstimate inputValues={inputValues} isReady={hasLoadedSavedValues} />
          <HokutoBellCounter
            canRedo={redoHistory.length > 0}
            canUndo={undoHistory.length > 0}
            getCount={getBellCount}
            getRateText={getCounterRateText}
            getTrialCount={getVoiceTrialCount}
            onDecrement={handleBellDecrement}
            onIncrement={handleBellIncrement}
            onRedo={handleRedo}
            onUndo={handleUndo}
            operationMeterBlocks={operationMeterBlocks}
          />
          {inputGroups.map((group, index) => (
            <section className="input-group" key={`${group.title}-${index}`}>
              <div className="group-title-row">
                <p className="group-title">【{group.title}】</p>
                {group.note ? <p className="group-note">{group.note}</p> : null}
              </div>
              {group.kind === "myslot" ? (
                <HokutoMyslotInput
                  value={inputValues.myslotText ?? ""}
                  onChange={handleMyslotInputChange}
                  useTrophy={(inputValues.useTrophy ?? "1") !== "0"}
                  onUseTrophyChange={(checked) =>
                    handleDirectInputChange("useTrophy", checked ? "1" : "0")
                  }
                />
              ) : group.kind === "fields" ? (
                <div className={`input-row input-row-${Math.min(group.fields.length, 3)}`}>
                  {group.fields.map((field) => (
                    <div className="input-field-wrap" key={field.key}>
                      <label className="input-field">
                        <span className="input-label">{field.label}</span>
                        <span className="input-control">
                          <input
                            className={`number-input${field.widthClass ? ` ${field.widthClass}` : ""}`}
                            type="number"
                            inputMode={field.keyboard ?? "numeric"}
                            min="0"
                            step={field.keyboard === "decimal" ? "0.1" : "1"}
                            placeholder={fieldPlaceholders[field.key] || undefined}
                            value={inputValues[field.key] ?? ""}
                            onChange={(event) =>
                              handleDirectInputChange(field.key, event.target.value)
                            }
                          />
                          {field.unit ? <span className="input-unit">{field.unit}</span> : null}
                          {liveFieldTexts[field.key] ? (
                            <span className="input-live-text">{liveFieldTexts[field.key]}</span>
                          ) : null}
                        </span>
                      </label>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <div className="input-row input-row-1">
                    <div className="input-field-wrap">
                      <label className="input-field">
                        <span className="input-label">{group.trialField.label}</span>
                        <span className="input-control">
                          <input
                            className={`number-input${
                              group.trialField.widthClass ? ` ${group.trialField.widthClass}` : ""
                            }`}
                            type="number"
                            inputMode="numeric"
                            min="0"
                            step="1"
                            value={inputValues[group.trialField.key] ?? ""}
                            onChange={(event) =>
                              handleDirectInputChange(group.trialField.key, event.target.value)
                            }
                          />
                          {group.trialField.unit ? (
                            <span className="input-unit">{group.trialField.unit}</span>
                          ) : null}
                        </span>
                      </label>
                    </div>
                  </div>
                  <div
                    className={`input-row ${
                      group.fieldsRowClass ?? `input-row-${Math.min(group.fields.length, 3)}`
                    }`}
                  >
                    {group.fields.map((field) => (
                      <div className="input-field-wrap" key={field.key}>
                        <label className="input-field">
                          <span className="input-label">{field.label}</span>
                          <span className="input-control">
                            <input
                              className={`number-input${
                                field.widthClass ? ` ${field.widthClass}` : ""
                              }`}
                              type="number"
                              inputMode="numeric"
                              min="0"
                              step="1"
                              value={inputValues[field.key] ?? ""}
                              onChange={(event) =>
                                handleDirectInputChange(field.key, event.target.value)
                              }
                            />
                            {field.unit ? <span className="input-unit">{field.unit}</span> : null}
                          </span>
                        </label>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </section>
          ))}
        </form>
        <section className="result-group" id="estimate-results">
          <h2 className="result-title">推測結果</h2>
          <MachineDataCopyButton />
          {errorMessage ? (
            <p className="result-placeholder" role="alert">
              {errorMessage}
            </p>
          ) : settingExpectationTable ? (
            <>
              {overallSettingRows ? (
                <div className="result-list">
                  {overallSettingRows.map((row) => (
                    <div className="result-item" key={`overall-${row.label}`}>
                      <p className="result-label">{row.label}</p>
                      <p className="result-value">{row.value}</p>
                    </div>
                  ))}
                </div>
              ) : null}
              <div className="result-subgroup">
                <div className="table-wrap table-wrap-tight">
                  <table className="data-table data-table-compact">
                    <thead>
                      <tr>
                        <th>
                          <div className="table-head-main">実践期待値</div>
                          <div className="table-head-sub">{settingExpectationTable.headerText}</div>
                        </th>
                        <th>
                          <div className="table-head-main">機械割</div>
                          <div className="table-head-sub">{settingExpectationTable.payoutHeaderText}</div>
                        </th>
                        <th>設定別期待値</th>
                        <th>推測割合</th>
                        <th>推測期待値</th>
                      </tr>
                    </thead>
                    <tbody>
                      {settingExpectationTable.rows.map((row) => (
                        <tr key={`expectation-${row.label}`}>
                          <th scope="row">{row.label}</th>
                          <td>{row.payoutText}</td>
                          <td>{row.expectationText}</td>
                          <td>{row.probabilityText}</td>
                          <td>{row.weightedText}</td>
                        </tr>
                      ))}
                      <tr>
                        <th scope="row">合計</th>
                        <td>{settingExpectationTable.totalPayoutText}</td>
                        <td>-</td>
                        <td>-</td>
                        <td>{settingExpectationTable.totalText}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="result-list">
                  <div className="result-item result-item-inline">
                    <p className="result-label">期待時給</p>
                    <p className="result-value">{settingExpectationTable.hourlyText}</p>
                  </div>
                </div>
              </div>
              {probabilityGroups ? (
                <div className="result-subgroup">
                  <h3 className="result-section-title">各項目ごとの推測値</h3>
                  {probabilityGroups.map((group) => (
                    <section className="result-metric-group" key={group.title}>
                      <div className="table-wrap table-wrap-tight">
                        <table className="data-table data-table-compact">
                          <thead>
                            <tr>
                              <th>
                                <div className="table-head-main">{group.title}</div>
                                <div className="table-head-sub">{group.headerText}</div>
                              </th>
                              {group.columns.map((column) => (
                                <th key={`${group.title}-${column.label}`}>
                                  <div className="table-head-main">{column.label}</div>
                                  <div className="table-head-sub">{column.summaryText}</div>
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {settings.map((setting, index) => (
                              <tr key={`${group.title}-${setting.setting}`}>
                                <th scope="row">{setting.setting}</th>
                                {group.columns.map((column) => (
                                  <td key={`${setting.setting}-${column.label}`}>
                                    {column.values[index].value}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </section>
                  ))}
                </div>
              ) : null}
            </>
          ) : null}
        </section>
        <section className="spec-group-wrap">
          {specGroups.map((group) => (
            <section className="spec-group" key={group.title}>
              <h2 className="spec-title">【{group.title}】</h2>
              <div className="table-wrap">
                <table className="data-table data-table-compact">
                  <thead>
                    <tr>
                      <th>設定</th>
                      {group.columns.map((column) => (
                        <th key={`${group.title}-${column.key}`}>{column.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {settingsDisplay.map((row) => (
                      <tr key={`${group.title}-${row.setting}`}>
                        <th scope="row">{row.setting}</th>
                        {group.columns.map((column) => (
                          <td key={`${row.setting}-${column.key}`}>{row[column.key]}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </section>
      </div>
    </main>
  );
}
