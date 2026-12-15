# SIMくらべ

スマホ料金・格安SIMの乗り換え節約シミュレーター。Next.js App Router と TypeScript を使用し、料金計算はブラウザ内で完結します。

## 開発・検証

Node.js 24 と pnpm 11.25.0 で検証。プロジェクト直下で実行します。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

http://localhost:3000 を開きます。本番相当の検証は次の順で実行します。

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm e2e
pnpm start
```

E2E はインストール済みの Microsoft Edge を使い、127.0.0.1 の3127番ポートで本番サーバーを一時起動します。Chrome を使う場合は BROWSER_CHANNEL を chrome に変更します。

## 公開前

### GitHub から Cloudflare Pages に公開する場合

1. GitHub の対象リポジトリは [tamupiku/sim-simulator](https://github.com/tamupiku/sim-simulator) です。既存の履歴がある場合は先に差分を確認し、強制プッシュは行いません。
2. 公開するファイル、Git のコミット作成者名・メールアドレスを確認し、対象リポジトリに main を送ります。.env.local は送信しません。
3. Cloudflare の Workers & Pages で Pages の Git 連携を選び、対象リポジトリだけを接続します。[公式の連携手順](https://developers.cloudflare.com/pages/get-started/git-integration/)
4. 以下を設定します。デプロイを開始すると、独自ドメインを取得していなくても発行された URL から閲覧できるようになります。初回デプロイ前に掲載内容と公開範囲を確認してください。

| 項目 | 値 |
| --- | --- |
| 本番ブランチ | `main` |
| ルート | リポジトリ直下 |
| ビルドコマンド | `pnpm build:pages` |
| 出力先 | `out` |
| NODE_VERSION | `24` |
| PNPM_VERSION | `11.25.0` |
| SITE_OPERATOR | 公開可能な運営者名 |
| CONTACT_EMAIL | 公開メールを併記する場合のみ設定。Googleフォームは設定済み |
| NEXT_PUBLIC_SITE_URL | 本番トップの HTTPS URL。パスやクエリは指定しない |

5. 本番URL未確定時は NEXT_PUBLIC_SITE_URL を空にします。URL確定後に本番環境だけに設定し再デプロイします。空欄または main 以外のビルドには検索除外用のヘッダーを付けます。これはアクセス制限ではありません。Git連携後の変更は自動公開の設定にも注意してください。
6. 本番URLでシミュレーター、共有リンク、公式リンク、Googleフォーム、robots.txt、sitemap.xml を確認します。広告案件・免責事項・データ送信先を公開時の実態に合わせて確認してください。

ローカルの静的版検証は `pnpm build:pages` の後、PowerShell で `$env:TEST_STATIC='1'; pnpm e2e` を実行します。通常の Next.js サーバーに戻す場合は `Remove-Item Env:TEST_STATIC -ErrorAction SilentlyContinue` を実行し、`pnpm build` で再ビルドしてください。静的版を直接確認する場合は `node scripts/preview-pages.mjs` で http://127.0.0.1:3127 を開きます。Cloudflare 固有のヘッダーは本番でも確認します。

### 掲載内容と設定

共有先とcanonicalには NEXT_PUBLIC_SITE_URL に設定した本番のHTTPS URLを使います。空欄・不正なURL・テンプレートの example.com の場合、共有先は現在のページです。設定を変えたら再ビルドします。動作確認用のURLを公開SNSに投稿しないでください。

初期表示は初年度総額順です。通常月額順（sort=monthly）と3年総額順（sort=three）では、各プラン内の構成もその基準で比較します。同額なら従来の初年度基準で判定します。並び順を変えた後の差額は、その時の1位を基準にした初年度の差額です。試算条件と並び順は共有リンクで復元でき、未共有の個別項目があれば受け手に確認を求めます。

フッターの運営者名は SITE_OPERATOR、公開用メールアドレスは CONTACT_EMAIL に設定し、再ビルドします。広告を掲載するときは各プランの affiliateUrl と一緒に adNetwork の name（送信先事業者）、privacyUrl（方針のHTTPS URL）、data（送信情報）、purpose（利用目的）を契約先の仕様に合わせて入力します。計測タグ・アクセス解析の導入や配信環境の変更時は src/components/SiteFooter.tsx の記載と更新日も見直してください。

1. ローカルでは .env.example を .env.local に複製して編集できます。本番設定に認証パスワードやトークンを記入しないでください。
2. src/data/plans.ts で各社公式ページ、提供条件、申込受付、初期費用、対象回線、割引開始月、通話、端末代と改定予定を再確認します。公式資料へのリンクは各カードの内訳にも表示します。受付終了は active を false にし、初期費用不明は initial を null にします。金額は税込円です。更新時は version を変更し、変更していないプランの確認日も再点検してください。
3. 広告を使う場合は対象の sim(...) をオブジェクトに展開し、affiliateUrl に承認済みの HTTPS リンクを指定します。未設定時は公式ページを使用します。広告文と遷移先の一致も確認します。
4. 自動適用の料金変動は changes に開始月・終了月と符号付きの月差額を設定します。特典の表示には campaignHighlight の条件・期限・公式出典が必要です。検証後にプレビューで公式リンクと共有URLを確認してから公開します。

## 料金の範囲と制約

2026年12月15日に公式情報を調査。楽天モバイル、ahamo、LINEMO 2種、UQ mobile 2種、ワイモバイル、IIJmio の8候補を収録。月初にオンラインで乗り換える標準ケースを比較します。自動段階制は利用量に応じた料金、選択式は要件を満たす最安構成を採用します。年間総額の算定では端数を円単位に丸めます。

- 公式ページに掲載される期間限定の手数料免除や通話キャンペーン、決済カード割引、年齢限定特典、IIJmio の家族・光回線割引等は未反映です。契約別の適用可否は申込画面で確認してください。ワイモバイルは開通月に割引手続きが完了する前提です。
- 同一企業グループ内の変更は対象外です。家族グループと既存回線の適用条件は利用者の確認を前提とし、契約情報の照会はしません。セット割の追加月額は割引開始月から計上します。
- 自宅回線を変更する場合は、50GB以上で表示する音声SIMとSoftBank Airの参考試算を利用できます。個別の端末割引や工事費、回線の提供可否は自動判定しません。新旧の自宅料金差額と利用者の見積額を使い、外出先の必要量は音声SIMのみで満たします。参考試算は共有対象外です。
- 共有時に選択した情報は暗号化されません。リンクの転送先や履歴から閲覧できます。過去の料金版は保存せず、最新料金で再計算します。広告URL・公開URLは未設定です。
