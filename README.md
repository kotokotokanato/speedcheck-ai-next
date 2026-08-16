# SpeedCheckAI Next

SpeedCheckAIを既存コードから切り離して新規実装した、日本語の回線測定・切り分けWebアプリです。ブラウザで観測できた値を正本とし、未計測値は`null`のまま扱います。1回の測定だけで端末、Wi-Fi、ルーター、回線事業者などを原因と断定しません。

本リポジトリはローカル検証済みのデプロイ候補です。本番デプロイ、Vercel設定、DNS、既存サイトのリダイレクトは行っていません。

## 必要環境と起動

- Node.js 20.9以上
- pnpm 11.19.0（`packageManager`で固定）

```bash
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm dev
```

Windows PowerShellでは`Copy-Item .env.example .env.local`を使えます。`http://localhost:3000`を開き、開始操作の前にモードと通信量を確認してください。ページ表示だけでは速度測定通信を始めません。

## 測定方式

本番用Adapterは`@cloudflare/speedtest` 1.13.0を開始時に遅延ロードし、ブラウザからCloudflareの測定エンドポイントへHTTP通信を送ります。

- `autoStart: false`で、利用者のクリック後だけ開始
- 独自の`measurements`配列をモードごとに明示
- 下り・上り・アイドル時遅延・ジッター・負荷中遅延を取得
- `logMeasurementApiUrl: null`、`logAimApiUrl: null`で結果ログ送信を無効化
- `includeCredentials: false`
- 認証済みTURNがない初期版ではpacket loss phaseを含めない
- 中止時はsession tokenを先に無効化し、停止可能な進行中通信を`pause()`で止め、遅延callbackを無視

測定結果の流れは次の1本です。

```text
measurement engine
  -> normalize()
  -> SpeedTestRecordV1
  -> assessRepeatability()
  -> diagnose()
  -> DiagnosisResult
  -> buildResultViewModel()
```

`SpeedTestRecordV1`が計測値の唯一の正本です。内部値は丸めず、表示時だけ丸めます。`undefined`、`NaN`、`Infinity`、負数は`null`へ正規化し、実測0と未計測を区別します。

## 通信量モード

値は測定用リクエストbodyの理論最大値です。1 MB = 1,000,000 bytesです。

| モード | 理論最大payload | 設計上限 | 用途 |
| --- | ---: | ---: | --- |
| 節約 | 30.4 MB | 35 MB | モバイル通信、データセーバー向け |
| 標準 | 108.4 MB | 120 MB | 通常の切り分け |
| 詳細 | 288.4 MB | 300 MB | 明示確認後の追加サンプル |

HTTP/TLSヘッダー、0-byte遅延リクエスト、再送、接続確立等のオーバーヘッドは含みません。実通信量はこの目安より増える場合があります。中止しても開始済み通信の一部は発生します。

## 診断と既知の限界

診断は`src/config/diagnosis-rules.ts`の決定論的ルールだけで生成します。既知の`poor`がある場合は、別の必須指標が欠けていても観測済みの悪化を隠しません。一方、悪化がなくても必須指標が欠ける用途は`unknown`です。

高信頼は、標準または詳細モードの完全な2回が15分以内で、品質注意がなく、主要値が許容差内の場合だけです。単発結果は高信頼にしません。詳しい閾値・出典・製品判断は[docs/diagnosis-rules.md](docs/diagnosis-rules.md)にあります。

測定先はCloudflare測定拠点であり、ICMP Pingやゲーム・会議サービスのサーバーではありません。ブラウザ測定だけでは問題箇所、契約速度、宅内配線、ISP混雑を確定できません。Cloudflare公開エンドポイントのSLA・quotaも公開保証としては確認できていないため、実運用監視が必要です。

## 履歴、比較、共有

- version付き結果と診断snapshotを`speedcheckai:v1:results`へ保存
- 最大20件または90日間の短い方まで保持
- ログイン、DB、クラウド同期なし
- 破損JSON、未知version、`SecurityError`、`QuotaExceededError`を安全に処理
- 保存不能時は現在結果をメモリに残し、利用者へ明示
- 個別削除と確認付き全削除
- 再測定では`baseResultId`、実施した無料対策、実験IDを保持
- 共有はWeb Share、Clipboard、手動コピーの順。ローカル結果ID、IP、SSID、端末詳細は共有しない

## 環境変数

`.env.example`を正本にしてください。

| 変数 | 既定 | 用途 |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://speedcheck-ai.com` | canonical、OGP、sitemap、robotsの単一origin。productionでlocalhostを拒否 |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | 空 | 確認済みSearch Console値だけを設定 |
| `NEXT_PUBLIC_ANALYTICS_PROVIDER` | `none` | 予約済み。初期版は`none`だけで外部送信なし |
| `NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG` | 空 | 公開可能な確認済みtag。秘密鍵ではない |
| `NEXT_PUBLIC_AMAZON_ASSOCIATE_NAME` | 空 | Amazon指定表示に使う確認済み登録名義 |
| `TURN_CREDENTIALS_ENDPOINT` | 空 | 将来の短期TURN資格情報用。初期版では未使用 |

Amazon機能は、上記2値に加えて`src/config/affiliate-products.ts`へ人間が確認したASIN、同じtag、reason code、確認日を追加したときだけ候補を表示します。現在の承認済み商品配列は意図的に空です。価格、在庫、評価、Prime、Amazon画像・ロゴは表示しません。API秘密鍵を`NEXT_PUBLIC_*`へ入れてはいけません。

Analyticsはtyped Provider境界とイベントschemaまで実装し、現在のproviderはno-opです。外部provider、Cookie、永続IDは追加していません。データの流れは[docs/privacy-data-map.md](docs/privacy-data-map.md)を参照してください。

## 検証コマンド

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm verify:production
pnpm test:e2e
pnpm verify
```

`pnpm verify`はlint、型検査、Vitest、production build、production client asset検査を順に実行します。E2Eは実ネットワークへ依存せず、build時にだけproduction engine providerをMockへaliasします。通常production buildにはMock選択経路が含まれないことを別検査します。Playwrightは1440×900と390×844で主要フローを実行し、320px reflow、reduced motion、WCAG 2.2 A/AAタグのaxe検査も行います。

## 構成

- `src/lib/measurement`: 本番Adapter、session controller、E2E専用Mock
- `src/domain`: Zod schema、正規化、再現性、診断、比較、表示model
- `src/lib/storage`: localStorageとmemory fallback
- `src/lib/affiliate`: 中立診断から分離した商品選択とAmazon link builder
- `src/lib/analytics`: no-op既定のtyped Provider境界
- `src/content`: 5本の固定ガイドとFAQ
- `e2e`: 測定、失敗、中止、保存、共有、SEO、アクセシビリティ、responsive検証
- `docs`: アーキテクチャ、診断根拠、privacy data map、SEO移行表、公開前checklist

## 本番公開前の停止条件

既存サイトの32記事のうち27 URLは新サイトに対応本文がありません。近いだけのページやトップへ一括転送せず、各URLを保持するか内容一致の1対1リダイレクトを決めるまで、本番置換を止めてください。詳細は[docs/seo-migration-map.md](docs/seo-migration-map.md)と[docs/release-checklist.md](docs/release-checklist.md)にあります。

本番デプロイ、DNS変更、Amazon審査、Search Console登録、法的適合性の保証はこの実装範囲外です。
