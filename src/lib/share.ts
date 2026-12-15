import { version, CURRENT_CARRIERS } from "../data/plans";
export const ranges = ["3", "10", "20", "30", "50", "more", "all"];
export const calls = ["ほぼなし", "1回5分以内", "かけ放題"];
export const sortLabels = {
  year: "初年度総額",
  monthly: "通常月額",
  three: "3年総額",
};
export type Sort = keyof typeof sortLabels;
export function sortKey(value: string): Sort {
  return value === "monthly" || value === "three" ? value : "year";
}
export function configuredSite(configured?: string) {
  try {
    const site = new URL(configured || "");
    if (
      site.protocol === "https:" &&
      !site.username &&
      !site.password &&
      site.hostname !== "example.com"
    )
      return site.origin + site.pathname;
  } catch {
    return undefined;
  }
}
export function publicBase(active: string, configured?: string) {
  const page = new URL(active);
  return configuredSite(configured) ?? page.origin + page.pathname;
}
export const defaults = {
  sort: "year",
  carrier: "0",
  bill: "7500",
  data: "20",
  gb: "60",
  call: "0",
  app: "0",
  family: "0",
  lines: "2",
  role: "main",
  group: "none",
  set: "0",
  home: "none",
  extra: "0",
  fifth: "0",
};
export type Input = typeof defaults;
export type Key = keyof Input;
const binary = ["0", "1"];
const allowed: Record<Key, string[] | [number, number]> = {
  sort: Object.keys(sortLabels),
  carrier: CURRENT_CARRIERS.map((_, i) => String(i)),
  bill: [1000, 15000],
  data: ranges,
  gb: [51, 99999],
  call: ["0", "1", "2"],
  app: binary,
  family: binary,
  lines: [2, 10],
  role: ["main", "sub"],
  group: ["none", "rak", "toku", "y"],
  set: binary,
  home: ["none", "toku", "y"],
  extra: [0, 99999],
  fifth: binary,
};
export const keys = Object.keys(defaults) as Key[];
export function valid(k: Key, v: string) {
  const a = allowed[k];
  return typeof a[0] === "number"
    ? /^(0|[1-9]\d*)$/.test(v) && +v >= a[0] && +v <= Number(a[1])
    : (a as string[]).includes(v);
}
export const pub: Key[] = ["data", "gb", "call", "sort"];
export const privateKeys = keys.filter((k) => !pub.includes(k));
export function encode(base: string, i: Input, selected?: Key[]) {
  const u = new URL(base),
    h = new URLSearchParams();
  u.search = "";
  u.hash = "";
  u.searchParams.set("v", version);
  for (const k of pub)
    if (
      valid(k, i[k]) &&
      (k !== "gb" || i.data === "more") &&
      (k !== "sort" || i.sort !== "year")
    )
      u.searchParams.set(k, i[k]);
  if (selected) {
    h.set("share", "1");
    for (const k of selected) if (privateKeys.includes(k)) h.set(k, i[k]);
    u.hash = h.toString();
  }
  return u.href;
}
export function decode(url: string) {
  const u = new URL(url),
    q = u.searchParams,
    h = new URLSearchParams(u.hash.slice(1)),
    input = { ...defaults },
    missing: Key[] = [];
  const shared = h.getAll("share").length === 1 && h.get("share") === "1";
  const invalidShare = h.has("share") && !shared;
  for (const k of keys) {
    const a = pub.includes(k) ? q : h;
    if (a === h && !shared) {
      if (invalidShare) missing.push(k);
      continue;
    }
    if (k === "sort" && !q.has(k)) continue;
    if (k === "gb" && input.data !== "more") continue;
    const values = a.getAll(k);
    if (values.length === 1 && valid(k, values[0])) input[k] = values[0];
    else if (shared || values.length || k === "gb") missing.push(k);
  }
  return {
    input,
    missing,
    old:
      (shared || q.has("v") || pub.some((k) => q.has(k))) &&
      (q.getAll("v").length !== 1 || q.get("v") !== version),
  };
}
export function tweet(url: string, impact = "") {
  const u = new URL("https://twitter.com/intent/tweet");
  u.searchParams.set(
    "text",
    "スマホ料金を試算しました。" + impact + " #スマホ代見直し #格安SIM",
  );
  u.searchParams.set("url", url);
  return u.href;
}
