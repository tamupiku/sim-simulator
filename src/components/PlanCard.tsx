import { ArrowUpRight, Crown } from "lucide-react";
import { campaign, impact, yen, type Result } from "../lib/calculator";
import { sortLabels, type Sort } from "../lib/share";
export default function PlanCard({
  r,
  place,
  order,
  callMode,
}: {
  r: Result;
  place: number;
  order: Sort;
  callMode: string;
}) {
  const { p, t } = r;
  const ad = p.affiliateUrl?.startsWith("https://") ? p.affiliateUrl : null;
  const promo = campaign(
    p,
    new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" }),
  );
  const duration = r.link
    ? "Rakuten Link"
    : callMode === "2"
      ? "国内かけ放題"
      : callMode === "1" || t.callOptions[0] === 0
        ? "毎回" + t.minutes + "分まで"
        : "通常通話0分想定";
  return (
    <article className="panel">
      <div className="row wrap">
        <b className="tag" data-rank={place}>
          {place <= 3 && (
            <Crown
              size={23}
              fill="var(--metal)"
              strokeWidth={1.7}
              aria-hidden="true"
            />
          )}
          <span>{place}位</span>
          {p.provider}
        </b>
        <small>{p.badge}</small>
      </div>
      <h3>
        {p.name} ・{" "}
        {t.maxDataGb === "unlimited" ? "無制限" : t.maxDataGb + "GB"}
      </h3>
      <dl className="costs">
        {Object.entries(sortLabels).map(([key, label]) => (
          <div key={key} className={key === order ? "primary" : ""}>
            <dt>{label}</dt>
            <dd>{yen(r[key as Sort])}</dd>
          </div>
        ))}
      </dl>
      <div className="row wrap saving">
        <b>初年度の差額</b>
        <b className="accent">{impact(r.saving)}</b>
      </div>
      <dl className="facts">
        <div>
          <dt>初期費用</dt>
          <dd>{yen(r.initial)}</dd>
        </div>
        <div>
          <dt>国内通話</dt>
          <dd>
            {duration}
            {r.call > 0 ? "（月" + yen(r.call) + "込み）" : ""}
          </dd>
        </div>
        <div>
          <dt>月額割引</dt>
          <dd>
            {r.d
              ? (r.d.kind === "set" ? "自宅セット" : "家族") +
                "割 " +
                yen(r.discount) +
                "（" +
                r.d.start +
                "か月目から）"
              : "適用なし"}
          </dd>
        </div>
      </dl>
      <p className="caution">
        {p.note}{" "}
        {callMode !== "2" &&
          (callMode === "1" || t.callOptions[0] === 0) &&
          !r.link &&
          "定額時間を超えた分は別料金です。"}{" "}
        対象外番号は別料金です。
      </p>
      {promo && (
        <a
          className="source"
          target="_blank"
          rel="noopener noreferrer"
          href={promo.source}
        >
          {promo.text}（{promo.terms}・{promo.until}まで）
        </a>
      )}
      <details>
        <summary>料金内訳と公式資料</summary>
        <p>
          基本料 {yen(t.monthlyPrice)} ＋ 通話 {yen(r.call)}{" "}
          {r.link ? "（Rakuten Link）" : ""} ＋ 追加費用 {yen(r.extra)} − 割引{" "}
          {yen(r.discount)}
        </p>
        <p>
          {r.d
            ? (r.d.kind === "set" ? "自宅セット" : "家族") +
              "割・" +
              r.d.start +
              "か月目から"
            : "割引なし（対象外・条件未確認・適用しても安くならない場合）"}
        </p>
        <p>
          初期費用 {yen(r.initial)} ／ {p.checked} 確認
        </p>
        {[p.official, ...p.sources].map((u, n) => (
          <a
            className="source"
            key={u}
            href={u}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
              p.provider +
              " " +
              p.name +
              " 公式資料" +
              (n + 1) +
              "（新しいタブ）"
            }
          >
            公式資料 {n + 1} ↗
          </a>
        ))}
      </details>
      <a
        className="cta"
        href={ad || p.official}
        target="_blank"
        rel={
          ad ? "nofollow sponsored noopener noreferrer" : "noopener noreferrer"
        }
        aria-label={
          (ad ? "【PR】" : "") +
          p.ctaText +
          "：" +
          p.provider +
          " " +
          p.name +
          "（新しいタブ）"
        }
      >
        {ad && <span>【PR】</span>}
        {p.ctaText}
        <ArrowUpRight size={19} aria-hidden="true" />
      </a>
    </article>
  );
}
