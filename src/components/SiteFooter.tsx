import { ArrowUpRight, Heart, Plus } from "lucide-react";
import { Jump } from "./Jump";
import { RECOMMENDED_PLANS } from "../data/plans";

export default function SiteFooter() {
  const operator = process.env.SITE_OPERATOR?.trim();
  const email = process.env.CONTACT_EMAIL?.trim();
  const ads = RECOMMENDED_PLANS.filter(
    (p) => p.active && p.affiliateUrl?.startsWith("https://"),
  );
  const sections = [
    {
      title: "プライバシーポリシー",
      body: (
        <>
          <h3>試算に使う情報</h3>
          <p>
            入力した料金や契約条件は、プランの比較と節約額の計算のためにブラウザ内で処理します。入力内容を顧客データベースに保存することはありません。
          </p>
          <h3>URLと共有</h3>
          <p>
            通信量・通話区分・料金版と変更した並び順はURLに含まれます。共有時に選択した月額や契約先などは「#」以降に追加されます。選んだ月額と契約先はXの投稿文にも入ります。リンクを知る人が読み取れるほか、端末の履歴やクリップボードに残ることがあります。
          </p>
          <h3>アクセス記録</h3>
          <p>
            ページの配信、障害調査、不正アクセス防止のため、配信サーバーにIPアドレス、アクセス日時、ブラウザ情報、リクエスト先のURL（「#」以降を除く）が記録される場合があります。
          </p>
          <h3>お問い合わせ</h3>
          <p>
            お名前、メールアドレス、お問い合わせ内容など、ご提供いただいた情報は、事実確認と回答に利用します。個人情報に関するご相談もページ下部のフォームで受け付けます。
          </p>
        </>
      ),
    },
    {
      title: "広告・ランキングについて",
      body: (
        <ul className="notice-list">
          <li>
            <strong>広告の掲載について:</strong>{" "}
            {ads.length
              ? "当サイトでは一部のリンクに成果報酬型広告を利用しています。PRと表示したリンクからのお申し込みで紹介料を受け取る場合があります。"
              : "現在、成果報酬型の広告リンクは掲載していません。"}
            広告の有無や報酬額は試算・順位に影響しません。
          </li>
          <li>
            <strong>ランキングの並び順:</strong>{" "}
            初期表示は初年度総額（初期費用と最初の12か月分の合計）が安い順です。通常月額順・3年総額順にも変更できます。
          </li>
          <li>
            <strong>同額になった場合の優先順位:</strong>{" "}
            選択した基準で同額なら初年度総額を比較します。それも同額で、50GB以上かつ自宅セット割希望の場合は無制限またはセット割適用プランを優先します。その後は3年総額、通常月額、プランIDの順で比較します。
          </li>
          <li>
            <strong>条件変更時の再計算:</strong>{" "}
            現在のキャリア、月額、データ容量、割引チェックボックスを変更すると、条件に合うプランや順位・節約額が再計算されます。
          </li>
        </ul>
      ),
    },
    {
      title: "Cookie・外部送信について",
      body: (
        <>
          <p>
            当サイトの試算機能はCookieを使用せず、第三者のアクセス解析タグも設置していません。外部サイトでは、各社の方針に従ってCookieが使用される場合があります。保存や削除はブラウザの設定で管理できます。
          </p>
          <h3>外部リンクと広告</h3>
          <p>
            リンクを開くと、ページの表示に必要なIPアドレスやブラウザ情報などがリンク先に送信されます。試算した料金や契約情報を広告リンクに付け加えることはありません。
          </p>
          {ads.length === 0 ? (
            <p>現在、アフィリエイト広告の計測リンクは設置していません。</p>
          ) : (
            ads.map(({ id, provider, affiliateUrl, adNetwork: n }) => (
              <p key={id}>
                {provider} ／ {n?.name || new URL(affiliateUrl!).hostname}
                <br />
                送信情報　
                {n?.data || "広告リンクの識別子、IPアドレス、ブラウザ情報など"}
                <br />
                利用目的　{n?.purpose || "広告のクリック・申込成果の計測"}
                {n?.privacyUrl.startsWith("https://") && (
                  <a
                    className="source"
                    href={n.privacyUrl}
                    rel="noreferrer"
                    target="_blank"
                  >
                    事業者の方針 ↗
                  </a>
                )}
              </p>
            ))
          )}
          <h3>Googleフォーム</h3>
          <p>
            お問い合わせにはGoogleフォームを利用します。フォームを開くとGoogleにアクセス情報が送信され、送信した回答はGoogleのサービス上に保存されます。当サイトから試算内容をフォームに自動転記することはありません。
          </p>
          <p>
            <a
              className="source"
              href="https://policies.google.com/privacy?hl=ja"
              target="_blank"
              rel="noopener noreferrer"
            >
              Googleのプライバシーポリシー ↗
            </a>
          </p>
          <h3>Xでの共有</h3>
          <p>
            投稿画面を開いた時点で、投稿する前でも、投稿文と共有URLがX
            Corp.に送信されます。公開したくない情報が含まれていないか、事前にご確認ください。
          </p>
          <a
            className="source"
            href="https://x.com/ja/privacy"
            target="_blank"
            rel="noreferrer"
          >
            Xのプライバシーポリシー ↗
          </a>
        </>
      ),
    },
    {
      title: "利用上の注意・免責事項",
      body: (
        <ul className="notice-list">
          <li>
            <strong>試算の位置づけ:</strong>{" "}
            表示金額や節約額は入力条件に基づく目安であり、実際の請求額や将来の削減額を保証するものではありません。
          </li>
          <li>
            <strong>最新情報の確認:</strong>{" "}
            各社の料金・割引・キャンペーン・通信仕様は予告なく変更されるため、契約前に必ず公式サイトの最新情報をご確認ください。
          </li>
          <li>
            <strong>免責・外部リンク:</strong>{" "}
            当サイトの情報・共有URLの利用により生じた損害や契約トラブルについて一切の責任を負いません。外部リンク先での手続きは各社の規約に従ってください。
          </li>
        </ul>
      ),
    },
    {
      title: "運営者情報・お問い合わせ",
      body: (
        <>
          <p>サイト名　SIMくらべ</p>
          {operator && <p>運営者　{operator}</p>}
          <p>
            掲載情報の訂正依頼やご相談は、下の「お問い合わせフォーム」からお送りください。電話番号や契約番号は入力しないでください。
          </p>
          {email && (
            <p>
              メールでのご連絡先　
              <a className="source" href={"mailto:" + email}>
                {email}
              </a>
            </p>
          )}
        </>
      ),
    },
  ];
  return (
    <footer id="guide" tabIndex={-1}>
      <section className="panel policies" aria-label="サイトのご案内">
        <h2>
          <Heart size={19} aria-hidden="true" />
          サイトのご案内
        </h2>
        {sections.map(({ title, body }) => (
          <details key={title}>
            <summary>
              {title}
              <Plus size={17} aria-hidden="true" />
            </summary>
            <div>{body}</div>
          </details>
        ))}
        <a
          className="cta"
          href="https://docs.google.com/forms/d/e/1FAIpQLSd9iYc--oFHQYG-86TUqO_K-qNPZ7Hxh__bXc3VhCSs_TBosg/viewform"
          target="_blank"
          rel="noopener noreferrer"
          aria-describedby="contact-note"
        >
          お問い合わせフォーム
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
        <p id="contact-note" className="mt-2 text-center">
          Googleフォームが新しいタブで開きます。
        </p>
      </section>
      <nav className="jumps">
        <Jump to="settings">利用状況に戻る</Jump>
        <Jump to="result">試算結果に戻る</Jump>
      </nav>
      <small>© SIMくらべ　・　最終更新日 2026年12月15日</small>
    </footer>
  );
}
