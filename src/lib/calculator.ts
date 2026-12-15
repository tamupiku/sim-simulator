import { CURRENT_CARRIERS, RECOMMENDED_PLANS, type Plan } from "../data/plans";
import { keys, valid, sortKey, type Input } from "./share";
export const yen = (n: number) => n.toLocaleString("ja-JP") + "円";
export const impact = (n: number) =>
  n === 0 ? "変化なし" : yen(Math.abs(n)) + (n > 0 ? "節約" : "負担増");
export const usage = (i: Input) =>
  i.data === "all" ? Infinity : i.data === "more" ? +i.gb : +i.data;
export function totals(
  bill: number,
  monthly: number,
  initial: number,
  changes: Plan["changes"] = [],
) {
  function cost(n: number) {
    return (
      initial +
      monthly * n +
      changes.reduce(
        (s, c) => s + c.delta * Math.max(0, Math.min(c.end, n) - c.start + 1),
        0,
      )
    );
  }
  return {
    initial,
    monthly,
    monthDiff: bill - monthly,
    year: cost(12),
    three: cost(36),
    saving: bill * 12 - cost(12),
    long: bill * 36 - cost(36),
  };
}
export function campaign(plan: Plan, today: string) {
  const c = plan.campaignHighlight;
  return c?.terms && c.until >= today && c.source.startsWith("https://")
    ? c
    : undefined;
}
export function rank(i: Input, plans = RECOMMENDED_PLANS) {
  if (!keys.every((k) => valid(k, i[k]))) return [];
  const metric = sortKey(i.sort);
  const compare = (a: Score, b: Score) =>
    a[metric] - b[metric] || compareAnnual(a, b);
  const need = usage(i),
    current = CURRENT_CARRIERS[+i.carrier];
  const group = (s: string) =>
    [
      ["ドコモ", "ahamo"],
      ["au", "UQ mobile"],
      ["ソフトバンク", "LINEMO", "ワイモバイル"],
    ].find((g) => g.includes(s))?.[0] ?? s;
  return plans
    .flatMap((p) => {
      if (
        !p.active ||
        p.initial === null ||
        group(current) === group(p.provider) ||
        p.category !== "sim"
      )
        return [];
      const initial =
        p.initial + (p.id === "rak" && i.fifth === "1" ? 3850 : 0);
      const link = p.id === "rak" && i.app === "1" && i.call !== "0";
      const discounts = p.discounts.filter((d) =>
        d.kind === "family"
          ? i.family === "1" &&
            i.group === p.id &&
            (!d.secondary || i.role === "sub")
          : i.set === "1" && i.home === p.id,
      );
      return p.tiers
        .flatMap((t) => {
          const unlimited = t.maxDataGb === "unlimited";
          if (t.maxDataGb !== "unlimited" && t.maxDataGb < need) return [];
          const call = i.call === "0" || link ? 0 : t.callOptions[+i.call - 1];
          if (call === null) return [];
          return [undefined, ...discounts].map((d) => {
            const extra = d?.kind === "set" ? +i.extra : 0;
            const discount = d?.amount ?? 0;
            const monthly = t.monthlyPrice + call + extra - discount;
            const changes = [...(p.changes ?? [])];
            if (d && d.start > 1)
              changes.push({
                start: 1,
                end: d.start - 1,
                delta: discount - extra,
              });
            const preferred =
              need >= 50 && i.set === "1" && (unlimited || d?.kind === "set");
            return {
              p,
              t,
              call,
              link,
              discount,
              d,
              extra,
              preferred,
              ...totals(+i.bill, monthly, initial, changes),
            };
          });
        })
        .sort(compare)
        .slice(0, 1);
    })
    .sort(compare);
}
type Score = {
  year: number;
  preferred: boolean;
  three: number;
  monthly: number;
  p: Plan;
};
function compareAnnual(a: Score, b: Score) {
  return (
    a.year - b.year ||
    Number(b.preferred) - Number(a.preferred) ||
    a.three - b.three ||
    a.monthly - b.monthly ||
    a.p.id.localeCompare(b.p.id)
  );
}
export type Result = ReturnType<typeof rank>[number];
