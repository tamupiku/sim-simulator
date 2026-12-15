export const version = "2026-12-15";
export const CURRENT_CARRIERS = [
  "ドコモ",
  "au",
  "ソフトバンク",
  "楽天モバイル",
  "ahamo",
  "UQ mobile",
  "ワイモバイル",
  "LINEMO",
  "IIJmio",
  "その他格安SIM",
  "その他",
];
export type Tier = {
  maxDataGb: number | "unlimited";
  monthlyPrice: number;
  callOptions: [number | null, number | null];
  minutes: number;
};
export type Plan = {
  id: string;
  name: string;
  provider: string;
  category: "sim" | "wifi_router" | "fiber_bundle";
  active: boolean;
  contract: "MNP";
  checked: string;
  official: string;
  sources: string[];
  tiers: Tier[];
  initial: number | null;
  badge: string;
  pros: string[];
  note: string;
  affiliateUrl?: string;
  adNetwork?: {
    name: string;
    privacyUrl: string;
    data: string;
    purpose: string;
  };
  ctaText: string;
  discounts: {
    kind: "family" | "set";
    amount: number;
    start: number;
    secondary?: boolean;
  }[];
  changes?: { start: number; end: number; delta: number }[];
  campaignHighlight?: {
    text: string;
    terms: string;
    until: string;
    source: string;
  };
};
// TODO: Replace with ASP affiliate URL in the matching plan's affiliateUrl.
function tiers(
  rows: number[][],
  short: number,
  full: number | null,
  minutes = 5,
): Tier[] {
  return rows.map(([gb, monthlyPrice]) => ({
    maxDataGb: gb || "unlimited",
    monthlyPrice,
    callOptions: [short, full],
    minutes,
  }));
}
function sim(
  id: string,
  brand: number,
  name: string,
  initial: number,
  prices: Tier[],
  urls: string[],
  note: string,
  discounts: Plan["discounts"] = [],
  badge = "容量選択式",
): Plan {
  const [official, ...sources] = urls.map((u) => "https://" + u);
  const max = prices.at(-1)!;
  return {
    id,
    name,
    provider: CURRENT_CARRIERS[brand],
    initial,
    tiers: prices,
    official,
    sources,
    note,
    discounts,
    badge,
    category: "sim",
    contract: "MNP",
    active: true,
    checked: version,
    ctaText: "公式サイトで条件を確認",
    pros: [
      max.maxDataGb === "unlimited"
        ? "国内データ無制限"
        : "最大" + max.maxDataGb + "GB",
      prices[0].callOptions[0] === 0
        ? prices[0].minutes + "分通話込み"
        : prices[0].minutes + "分定額あり",
      initial ? "オンライン申込" : "契約手数料0円※",
    ],
  };
}
const line = [
  "www.linemo.jp/plan/index.html",
  "www.linemo.jp/plan/payment/",
  "www.linemo.jp/support/faq/view/27282",
];
const uq = [
  "www.uqwimax.jp/mobile/support/faq/pages/pg00002818.html",
  "www.uqwimax.jp/mobile/plan/option/calling-option-5g/",
];
export const RECOMMENDED_PLANS: Plan[] = [
  sim(
    "rak",
    3,
    "Rakuten最強プラン",
    0,
    tiers(
      [
        [3, 1078],
        [20, 2178],
        [0, 3278],
      ],
      1100,
      null,
      15,
    ),
    [
      "network.mobile.rakuten.co.jp/fee/saikyo-plan/",
      "network.mobile.rakuten.co.jp/service/standard-free-call/",
      "network.mobile.rakuten.co.jp/guide/family/",
    ],
    "無制限でも混雑時などは速度制御あり。無料通話にはRakuten Linkが必要。累計5回線目以降は手数料あり。",
    [{ kind: "family", amount: 110, start: 1 }],
    "自動段階制",
  ),
  sim(
    "aha",
    4,
    "ahamo",
    0,
    tiers(
      [
        [40, 3135],
        [60, 4125],
        [120, 5115],
      ],
      0,
      1100,
    ),
    ["ahamo.com/plan/"],
    "オンライン手続き前提。120GB超で速度制限。",
    [],
    "自動段階制",
  ),
  sim(
    "best",
    7,
    "ベストプラン",
    3850,
    tiers(
      [
        [3, 990],
        [10, 2090],
      ],
      550,
      1650,
    ),
    line,
    "3GBを超えると月額が上がります。",
    [],
    "自動段階制",
  ),
  sim(
    "v",
    7,
    "ベストプランV",
    3850,
    tiers([[30, 2970]], 0, 1100),
    line,
    "標準で1回5分の国内通話込み。",
  ),
  sim(
    "toku",
    5,
    "トクトクプラン2",
    3850,
    tiers(
      [
        [5, 2948],
        [30, 4048],
      ],
      880,
      1980,
      10,
    ),
    [
      "www.uqwimax.jp/mobile/plan/tokutoku2/",
      ...uq,
      "www.uqwimax.jp/mobile/newplan/kazoku/",
    ],
    "家族セット割と自宅セット割は併用不可。カード割は含みません。",
    [
      { kind: "family", amount: 550, start: 2 },
      { kind: "set", amount: 1100, start: 2 },
    ],
    "自動段階制",
  ),
  sim(
    "komi",
    5,
    "コミコミプランバリュー",
    3850,
    tiers([[35, 3828]], 0, 1100, 10),
    ["www.uqwimax.jp/mobile/otokuwari/", ...uq],
    "標準で1回10分の国内通話込み。",
  ),
  sim(
    "y",
    6,
    "シンプル3 S / M / L",
    3850,
    [
      ...tiers(
        [
          [5, 3278],
          [30, 4378],
        ],
        880,
        1980,
        10,
      ),
      ...tiers([[35, 5478]], 0, 1100, 10),
    ],
    [
      "www.ymobile.jp/jusetsu/jusetsu04/",
      "www.ymobile.jp/plan/",
      "www.ymobile.jp/store/sp/special_sale/",
      "www.ymobile.jp/sp/price_info_2026/pdf/price_table_simple3.pdf",
    ],
    "カード割・期間限定の手数料免除は含みません。",
    [
      { kind: "family", amount: 1100, start: 1, secondary: true },
      { kind: "set", amount: 1650, start: 1 },
    ],
  ),
  sim(
    "iij",
    8,
    "ギガプラン 音声SIM",
    4283,
    tiers(
      [
        [2, 850],
        [5, 950],
        [10, 1400],
        [15, 1600],
        [25, 2000],
        [35, 2400],
        [45, 3300],
        [55, 3900],
      ],
      500,
      1400,
    ),
    [
      "help.iijmio.jp/answer/602dc1d407f19b0012186e68/",
      "help.iijmio.jp/answer/61396b9d98bf9c001935a5ae/",
      "help.iijmio.jp/answer/602dc50207f19b0012186f09/",
    ],
    "タイプDの物理SIM。発行手数料433.4円は円単位に丸めています。",
  ),
];
export const router = {
  name: "音声SIM ＋ SoftBank Air",
  url: "https://www.softbank.jp/internet/air/",
};
