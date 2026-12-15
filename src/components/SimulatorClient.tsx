"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { SlidersHorizontal, RotateCcw, ArrowDown, ArrowUp } from "lucide-react";
import { CURRENT_CARRIERS, router, version } from "../data/plans";
import { rank, impact, yen, usage } from "../lib/calculator";
import {
  calls,
  ranges,
  defaults,
  decode,
  encode,
  keys,
  valid,
  publicBase,
  sortLabels,
  sortKey,
  type Input,
  type Key,
} from "../lib/share";
import SharePanel, { conditions, missingLabels } from "./SharePanel";
import { Dock, Jump } from "./Jump";
import PlanCard from "./PlanCard";

export default function SimulatorClient() {
  useSearchParams();
  const [i, set] = useState(defaults),
    [base, origin] = useState(""),
    [notice, msg] = useState(""),
    [pending, hold] = useState(false);
  const [generation, resetShare] = useState(0);
  const [status, say] = useState("");
  useEffect(() => {
    function restore() {
      const { input, missing, old } = decode(location.href);
      set(input);
      origin(publicBase(location.href, process.env.NEXT_PUBLIC_SITE_URL));
      hold(!!missing.length);
      msg(
        [
          old
            ? "料金版が異なるか不明のため、現在の掲載料金で再計算します。"
            : "",
          missing.length
            ? "未共有または無効な項目（" +
              missingLabels(missing) +
              "）は初期値です。必要に応じて再入力してください。"
            : "",
        ].join(""),
      );
      resetShare((n) => n + 1);
    }
    const id = setTimeout(restore, 0);
    window.addEventListener("popstate", restore);
    window.addEventListener("hashchange", restore);
    return () => {
      clearTimeout(id);
      window.removeEventListener("popstate", restore);
      window.removeEventListener("hashchange", restore);
    };
  }, []);
  const results = rank(i),
    r = results[0],
    ok = keys.every((k) => valid(k, i[k]));
  const summary = !ok
    ? "入力を確認してください"
    : pending
      ? "条件の確認待ち"
      : r
        ? "初年度 " + impact(r.saving)
        : "該当プランなし";
  useEffect(() => {
    const id = setTimeout(() => say(summary), 650);
    return () => clearTimeout(id);
  }, [summary]);
  if (!base) return <p>条件を読み込み中…</p>;
  function update(value: Input) {
    const next = { ...value };
    if (next.call === "0") next.app = "0";
    if (next.data !== "more") next.gb = defaults.gb;
    if (next.family === "0")
      Object.assign(next, { lines: "2", role: "main", group: "none" });
    if (next.set === "0") Object.assign(next, { home: "none", extra: "0" });
    set(next);

    history.replaceState(history.state, "", encode(location.href, next));
  }
  function change(k: Key, v: string) {
    update({ ...i, [k]: v });
  }
  function number(k: Key, title: string, unit: string) {
    return (
      <label>
        {title}
        <span className="num">
          <input
            aria-invalid={!valid(k, i[k])}
            inputMode="numeric"
            value={i[k]}
            onChange={(e) => {
              const v = e.target.value.normalize("NFKC");
              if (/^\d*$/.test(v)) change(k, v);
            }}
          />
          {unit}
        </span>
      </label>
    );
  }
  function choose(k: Key, title: string, values: string[], labels = values) {
    return (
      <label>
        {title}
        <select value={i[k]} onChange={(e) => change(k, e.target.value)}>
          {values.map((v, n) => (
            <option key={v} value={v}>
              {labels[n]}
            </option>
          ))}
        </select>
      </label>
    );
  }
  function check(k: Key, title: string) {
    return (
      <label className="check">
        <input
          type="checkbox"
          checked={i[k] === "1"}
          onChange={(e) => change(k, e.target.checked ? "1" : "0")}
        />
        {title}
      </label>
    );
  }
  function pills(k: Key, title: string, values: string[], labels: string[]) {
    return (
      <fieldset>
        <legend>{title}</legend>
        <div className="pills">
          {values.map((v, n) => (
            <button
              key={v}
              aria-pressed={i[k] === v}
              onClick={() => change(k, v)}
            >
              {labels[n]}
            </button>
          ))}
        </div>
      </fieldset>
    );
  }
  const order = sortKey(i.sort);
  const cards = results.map((result, n) => (
    <PlanCard
      key={result.p.id}
      r={result}
      place={n + 1}
      order={order}
      callMode={i.call}
    />
  ));
  return (
    <>
      <div className="layout">
        <section id="settings" tabIndex={-1} className="panel settings">
          <div className="row">
            <h2>
              <SlidersHorizontal /> 利用状況
            </h2>
            <button
              className="reset"
              onClick={() => {
                update(defaults);
                hold(false);
                msg("");
                resetShare((n) => n + 1);
              }}
            >
              <RotateCcw size={15} />
              リセット
            </button>
          </div>
          {notice && <p className="alert">{notice}</p>}
          {choose(
            "carrier",
            "現在のキャリア",
            CURRENT_CARRIERS.map((_, n) => String(n)),
            CURRENT_CARRIERS,
          )}
          {number("bill", "毎月のスマホ代（1人分）", "円")}
          <input
            type="range"
            aria-label="月額調整"
            min="1000"
            max="15000"
            value={+i.bill}
            onChange={(e) => change("bill", e.target.value)}
          />
          <div className="row">
            <small>1,000円</small>
            <small>15,000円</small>
          </div>
          <p>
            通話料込み・割引後。端末代、コンテンツ代、自宅ネット代は除きます。
          </p>
          {pills("data", "月間データ使用量", ranges, [
            "〜3GB",
            "〜10GB",
            "〜20GB",
            "〜30GB",
            "〜50GB",
            "50GB超",
            "無制限必須",
          ])}
          {i.data === "more" && number("gb", "必要な容量（51〜99,999）", "GB")}
          <p>各区間の上限で試算します。</p>
          {pills("call", "国内通話", ["0", "1", "2"], calls)}
          <p>
            「ほぼなし」は通常通話0分。短い通話は毎回5分以上無料の定額で比較します。
          </p>
          {i.call !== "0" && check("app", "Rakuten Linkで発信できる")}
          {check("fifth", "楽天モバイルは累計5回線目以降")}
          {check("family", "家族割を利用したい")}
          {i.family === "1" && (
            <div className="inset">
              {choose(
                "group",
                "適用条件を確認済みの家族グループ",
                ["none", "rak", "toku", "y"],
                ["未確認", "楽天モバイル", "UQ mobile", "ワイモバイル"],
              )}
              {number("lines", "対象回線数（2〜10）", "回線")}
              {choose(
                "role",
                "今回の回線",
                ["main", "sub"],
                ["主回線", "副回線"],
              )}
            </div>
          )}
          {check("set", "自宅回線とのセット割を利用したい")}
          {i.set === "1" && (
            <div className="inset">
              {choose(
                "home",
                "既存の対象回線（必須オプション確認済み）",
                ["none", "toku", "y"],
                [
                  "未確認・新規契約",
                  "auひかり＋電話（UQ）",
                  "SoftBank 光＋指定オプション（ワイモバイル）",
                ],
              )}
              {number("extra", "割引開始時からの追加月額（0〜99,999）", "円")}
            </div>
          )}
          {!ok && (
            <p role="alert">赤枠の項目を範囲内の整数で入力してください。</p>
          )}
          {!pending && ok && (
            <Jump className="jump-result" to="result">
              {r ? "試算結果とランキングを見る" : "試算結果を見る"}
              <ArrowDown size={16} />
            </Jump>
          )}
          {pending && (
            <button
              className="cta"
              disabled={!ok}
              onClick={() => {
                hold(false);
                msg("");
                update(i);
              }}
            >
              入力内容を確認して試算
            </button>
          )}
        </section>
        <div id="result" tabIndex={-1}>
          <span className="sr-only" aria-live="polite">
            {status}
          </span>
          {ok && !pending && r ? (
            <>
              <div className="context">
                <div className="row wrap">
                  <b>今回の条件</b>
                  <Jump to="settings">
                    条件を変更 <ArrowUp size={15} />
                  </Jump>
                </div>
                <p>
                  {[
                    CURRENT_CARRIERS[+i.carrier],
                    yen(+i.bill) + "/月",
                    ...conditions(i).slice(0, 2),
                    i.app === "1" && i.call !== "0" && "Link可",
                    i.fifth === "1" && "楽天5回線目以降",
                    i.family === "1" &&
                      (i.group === "none" ? "家族割未確認" : "家族割希望"),
                    i.set === "1" &&
                      (i.home === "none" ? "セット割未確認" : "セット割希望"),
                  ]
                    .filter(Boolean)
                    .join(" ・ ")}
                </p>
              </div>
              <section className="hero">
                <div className="row">
                  <b>{sortLabels[order]}順 1位の初年度</b>
                  <span>{r.p.provider}</span>
                </div>
                <div key={summary} className="big">
                  {r.saving !== 0 && <small>約 </small>}
                  {impact(r.saving)}
                </div>
                {r.saving < 0 && <p>このプランでは初年度の負担が増えます。</p>}
                <div className="row wrap">
                  <div>
                    通常月<b>{impact(r.monthDiff)}</b>
                  </div>
                  <div>
                    3年間<b>{impact(r.long)}</b>
                  </div>
                </div>
                {["+現在", "乗り換え後"].map((s, n) => {
                  const cost = n ? r.year : +i.bill * 12;
                  return (
                    <div className="bar" key={s}>
                      <div className="row">
                        <span>{n ? s : "現在"}（年）</span>
                        {yen(cost)}
                      </div>
                      <div
                        style={{
                          width:
                            (100 * cost) / Math.max(r.year, +i.bill * 12) + "%",
                        }}
                      />
                    </div>
                  );
                })}
                <p>
                  {r.p.name}の初期費用 {yen(r.initial)} を含みます。
                  {r.saving !== r.monthDiff * 12 &&
                    "初期費用や割引開始月により、通常月の差額の12倍とは異なります。"}
                </p>
              </section>
              <nav className="jumps" aria-label="試算結果のメニュー">
                <Jump to="ranking">プラン比較</Jump>
                <Jump to="sharing">共有する</Jump>
                <Jump to="notes">試算の前提</Jump>
              </nav>
              <section id="ranking" tabIndex={-1}>
                <h2>
                  おすすめプラン <small>条件に合う全{results.length}件</small>
                </h2>
                <fieldset className="ordering">
                  <legend>安い順に並べ替え</legend>
                  <div className="pills">
                    {Object.entries(sortLabels).map(([key, label]) => (
                      <button
                        key={key}
                        aria-pressed={key === order}
                        onClick={() => change("sort", key)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <p>
                  初期表示は初年度総額順。上の試算は選択した順の1位です。広告報酬は順位に影響しません。
                </p>
                <details>
                  <summary>同額の場合の順位と比較対象</summary>
                  <p>
                    オンラインの他社乗り換えで、容量・通話条件を満たすプランを比較。各プランの料金構成も選択した基準で決めます。同額なら初年度総額、50GB以上でセット割希望時は無制限・対象セット、3年総額、通常月額、IDの順に判定します。
                  </p>
                </details>
                {cards.slice(0, 3)}
                {cards.length > 3 && (
                  <details className="more-plans" key={generation}>
                    <summary>
                      <span>残りのプランを見る（{cards.length - 3}件）</span>
                      <span>4位以降を閉じる</span>
                    </summary>
                    {cards.slice(3)}
                  </details>
                )}
                <nav className="jumps">
                  <Jump to="settings">条件を変更</Jump>
                  <Jump to="ranking">順位に戻る</Jump>
                  <Jump to="sharing">共有する</Jump>
                </nav>
              </section>
            </>
          ) : (
            <section className="panel">
              <h2>{summary}</h2>
              <p>通信量・通話条件や入力内容をご確認ください。</p>
              <Jump className="jump-result" to="settings">
                条件に戻る
              </Jump>
            </section>
          )}
        </div>
      </div>
      {ok && !pending && (
        <SharePanel
          key={generation}
          base={base}
          input={i}
          summary={r ? summary : undefined}
        />
      )}
      {ok && !pending && usage(i) >= 50 && <RouterEstimate input={i} />}
      <section className="panel notes" id="notes" tabIndex={-1}>
        <h2>試算の前提</h2>
        <ul className="notice-list">
          <li>
            <strong>計算基準:</strong>{" "}
            成人1名の他社MNP（オンライン・標準料金）を想定し、選択した容量の上限値と現在の月額が初月から一定と仮定しています。
          </li>
          <li>
            <strong>反映範囲:</strong>{" "}
            確認できた割引・基本手数料（端数丸め含む）のみ反映しています。端末代・違約金・ユニバーサル料・日割り・キャンペーン・通話超過・0570等は含みません。
          </li>
          <li>
            <strong>最新条件:</strong> 料金確認日（{version}
            ）時点のデータです。実際の適用条件や最新料金は各社公式サイトでご確認ください。
          </li>
        </ul>
        <nav className="jumps">
          <Jump to="settings">条件に戻る</Jump>
          <Jump to="result">試算結果</Jump>
          <Jump to="guide">サイトのご案内</Jump>
        </nav>
      </section>
      <Dock summary={summary} ready={ok && !pending} />
    </>
  );
}
function RouterEstimate({ input }: { input: Input }) {
  const [values, set] = useState(["", "", "", "", ""]);
  const [out, home, old, fee, initial] = values.map(Number);
  const sim = rank({
    ...input,
    sort: "year",
    data: "more",
    gb: String(Math.max(51, out)),
    set: "0",
  });
  const best =
    out <= 50
      ? rank({
          ...input,
          sort: "year",
          data: ranges.slice(0, 5).find((s) => +s >= out)!,
          set: "0",
        })[0]
      : sim[0];
  const ready =
    values.every((v) => /^\d{1,6}$/.test(v)) &&
    out > 0 &&
    home > 0 &&
    out + home >= usage(input) &&
    best;
  return (
    <details className="panel">
      <summary>参考試算 ・ {router.name}</summary>
      <p>
        外出分は音声SIM、自宅分はルーターで利用。
        <a
          className="source"
          href={router.url}
          rel="noopener noreferrer"
          target="_blank"
        >
          公式条件
        </a>
        で対象エリア・容量・見積額を確認し、端末代は初期費用だけに含めてください。共有・順位の対象外です。
      </p>
      {[
        "外出先GB",
        "自宅GB",
        "現在の自宅月額（円）",
        "新しい自宅月額（円）",
        "端末総額・工事・事務費等（円）",
      ].map((l, n) => (
        <label key={l}>
          {l}
          <input
            inputMode="numeric"
            value={values[n]}
            onChange={(e) =>
              set(values.map((v, j) => (n === j ? e.target.value : v)))
            }
          />
        </label>
      ))}
      <p>
        {ready
          ? best.p.provider +
            " 併用・初年度 " +
            impact(best.saving - initial - 12 * (fee - old))
          : "合計が必要容量以上になるよう入力してください。無制限必須・対象SIMなしの場合は試算できません。"}
      </p>
    </details>
  );
}
