import { useState } from "react";
import { Copy, Share2 } from "lucide-react";
import { CURRENT_CARRIERS, version } from "../data/plans";
import { yen } from "../lib/calculator";
import {
  calls,
  encode,
  tweet,
  sortLabels,
  sortKey,
  type Input,
  type Key,
} from "../lib/share";

const groups: { name: string; fields: Key[] }[] = [
  { name: "現在のキャリア", fields: ["carrier"] },
  { name: "月額", fields: ["bill"] },
  { name: "通話アプリ・契約履歴", fields: ["app", "fifth"] },
  {
    name: "家族・自宅の条件",
    fields: ["family", "lines", "role", "group", "set", "home", "extra"],
  },
];
export function missingLabels(fields: Key[]) {
  return [
    ...groups
      .filter((g) => g.fields.some((k) => fields.includes(k)))
      .map((g) => g.name),
    ...fields
      .filter((k) => ["data", "gb", "call", "sort"].includes(k))
      .map((k) =>
        k === "call" ? "通話区分" : k === "sort" ? "並び順" : "通信量",
      ),
  ].join("、");
}
export function conditions(i: Input) {
  return [
    i.data === "all"
      ? "無制限必須"
      : i.data === "more"
        ? i.gb + "GB"
        : "〜" + i.data + "GB",
    "通話 " + calls[+i.call],
    sortLabels[sortKey(i.sort)] + "順",
  ];
}
export default function SharePanel({
  base,
  input,
  summary,
}: {
  base: string;
  input: Input;
  summary?: string;
}) {
  const [selected, select] = useState<Key[]>([]);
  const [publish, allow] = useState(false);
  const [feedback, report] = useState({ url: "", text: "" });
  const url = encode(base, input, selected);
  const included = groups.filter((g) => selected.includes(g.fields[0]));
  const omitted = groups.filter((g) => !selected.includes(g.fields[0]));
  const details = [
    ...conditions(input),
    "料金版 " + version,
    ...included.map((g) => g.name),
  ];
  const text = [
    ...conditions(input),
    selected.includes("carrier") ? CURRENT_CARRIERS[+input.carrier] : "",
    selected.includes("bill") ? "月額" + yen(+input.bill) : "",
    publish ? summary : "",
  ]
    .filter(Boolean)
    .join("・");
  const intent = tweet(url, text);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(
    new URL(base).hostname,
  );
  return (
    <section className="panel sharing" id="sharing" tabIndex={-1}>
      <h2>
        <Share2 aria-hidden="true" />
        試算を共有する
      </h2>
      <p>
        通信量・通話区分・並び順・料金版は常に共有します。追加でリンクに含める情報を選んでください。
        キャリアと月額を選ぶとXの投稿文にも表示されます。
      </p>
      <div className="share-options">
        {groups.map(({ name, fields }) => (
          <label key={name} className="check">
            <input
              type="checkbox"
              checked={selected.includes(fields[0])}
              onChange={(e) => {
                select(
                  e.target.checked
                    ? [...selected, ...fields]
                    : selected.filter((k) => !fields.includes(k)),
                );
                report({ url: "", text: "" });
              }}
            />
            {name}
          </label>
        ))}
      </div>
      <div className="inset" aria-live="polite">
        <b>リンクに含む情報</b>
        <p>{details.join(" ／ ")}</p>
        <b>含めない情報</b>
        <p>
          {omitted.length
            ? omitted.map((g) => g.name).join(" ／ ") +
              "（受け取り側で確認・再入力が必要です）"
            : "なし。同じ料金版なら結果を再現できます。"}
        </p>
        <code>{url}</code>
      </div>
      {local && (
        <p className="alert">
          このURLはこの端末での確認用です。外部に共有するには公開サイトのURLが必要です。
        </p>
      )}
      <button
        className="copy-link"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            report({ url, text: "リンクをコピーしました" });
          } catch {
            report({ url, text: "上のURLを選択してコピーしてください" });
          }
        }}
      >
        <Copy size={17} />
        リンクをコピー
      </button>
      <p role="status">{feedback.url === url ? feedback.text : ""}</p>
      <h3>Xの投稿プレビュー</h3>
      {summary && (
        <label className="check">
          <input
            type="checkbox"
            checked={publish}
            onChange={(e) => allow(e.target.checked)}
          />
          投稿文に初年度の差額を含める
        </label>
      )}
      <div className="inset" aria-live="polite">
        {new URL(intent).searchParams.get("text")}
        <br />
        <small>＋ 上記の共有リンク</small>
      </div>
      <p>
        投稿画面を開くと、投稿前でも文面とリンクがXに送信されます。選んだ情報はリンクを知る人が確認できます。
      </p>
      <a
        className="post-link"
        href={intent}
        target="_blank"
        rel="noopener noreferrer"
      >
        Xで投稿画面を開く ↗
      </a>
    </section>
  );
}
