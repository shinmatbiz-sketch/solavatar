# Solavatar 🐣 — ウォレットで育つピクセルアバター

Solanaアドレスを入れると、オンチェーン活動からピクセルアバターが生まれて育つWebアプリ。
**読み取り専用** — 署名・ウォレット接続・オンチェーン書き込みは一切ありません（Phase 1）。

## しくみ

| オンチェーン指標 | ステータス |
|---|---|
| トランザクション数 | Lv（√スケール） |
| スワップ・DeFi操作 | ちから |
| NFT売買・ミント | みりょく |
| ステーキング | たいりょく |
| ウォレット年齢 | ちえ |
| 触れたプログラムの多様性 | こうきしん |

- 総合スコアの閾値（5 / 50 / 110 / 135 / 160 / 185）で **初心者 → 専門家 → 師範 → 超越者 → 伝説 → 神話 → 古代神話** に進化（Stage 0〜6の7段階）。各ステージはドット絵マスク（EGG → HATCHLING → ADULT → HYPER → LEGEND → MYTHIC → ANCIENT）と1対1で対応し、最上位の古代神話（ANCIENT）では天使の翼と金色ドット装飾が解禁されます。
- **レア度（★）**: 5つのステータス（ちから・みりょく・たいりょく・ちえ・こうきしん）は100ポイント毎に★1つを獲得（リミットブレイク）。★の合計数でレア度が決まります — **コモン(0) / レア(1) / エピック(2〜3) / レジェンド(4+)**。ステータスカードでは各ステータス値の隣に獲得した★を表示します。
- アバターの外見はアドレスをシードにした決定論的生成（同じアドレスは常に同じアバター）
- `/w/[address]` ごとにOGPシェアカードを動的生成（モンスタードット絵を使用）
- **もちもの（トークン）**: 保有トークンを評価額（JPY換算）順に、単価（＠¥）・4時間前比の変動%付きで表示
  - 残高・価格: Helius DAS API（`getAssetsByOwner` + showFungible/showNativeBalance）
  - 4h変動（優先）: Birdeye `/defi/price_volume/multi`（`BIRDEYE_API_KEY` 設定時）— 1リクエストで全トークン分を一括取得
  - 4h変動（フォールバック）: GeckoTerminal（キー不要）。信頼できるプール（USDC/USDT/SOLカウンターパート・作成3日以上・出来高順）の1時間足OHLCVから計算。レート制限が厳しいため上位4件のみ＋キャッシュ
  - 為替: frankfurter.app のUSD/JPY（1時間キャッシュ、取得失敗時はUSD表示）
- **NFTミント/更新（Devnet）**: Phantomを接続すると、自分のウォレットのアバターを Metaplex Core NFT としてミント可能。ミント済みの場合は「🔄 NFTを最新ステータスに更新」でオンチェーンの名前・Attributes を現在の育成状況に追従できる（署名は保有者のPhantom、サーバーは鍵を持たない）。メタデータ・画像は `/api/nft/[address]` が動的生成

## セットアップ

```bash
npm install
cp .env.example .env.local   # HELIUS_API_KEY を設定（無料: https://dev.helius.xyz/）
                             # BIRDEYE_API_KEY も設定推奨（無料: https://bds.birdeye.so）
                             # NEXT_PUBLIC_APP_URL に公開URLを設定（Phantomで画像表示するのに必要）
npm run dev
```

APIキーなしでもデモモードで動作します: `/w/demo:newbie`, `/w/demo:degen`, `/w/demo:og`

## 開発

```bash
npm test        # Vitest（純関数のユニットテスト）
npm run build   # 本番ビルド
```

主要モジュール（`src/lib/` および `src/components/`）:

- `helius.ts` — Helius Enhanced Transactions API クライアント＋正規化
- `metrics.ts` — tx履歴 → 指標集計（`aggregateMetrics`）
- `scoring.ts` — 指標 → ステータス・進化段階（`computeStats`）
- `skinGenerator.ts` — アドレス → 人型アバター・Minecraftスキン・正面SVG（メイン表示用）
- `character.ts` — アドレス → モンスタードット絵SVG（OGP・404用）
- `rng.ts` — 決定論的生成のための FNV-1a ハッシュおよび Mulberry32 乱数生成
- `address.ts` — Base58 アドレスフォーマット正規表現およびバリデーション
- `components/avatarCanvas.ts` — キャンバス描画および画像ダウンロードヘルパー
- `tokens.ts` — DAS API → 保有トークン正規化（`normalizeDasAssets`）
- `prices.ts` — GeckoTerminalプール選定＋4h変動＋USD/JPY（`selectTopPool`, `fetchChange4h`）
- `portfolio.ts` — 上記を束ねるポートフォリオ取得
- `fixtures.ts` — デモ用の決定論的tx履歴・トークン残高

## デプロイ（Vercel）

1. GitHubへpush → Vercelでimport
2. 環境変数 `HELIUS_API_KEY` を設定
3. デプロイ

## ロードマップ

- **Phase 2**: Metaplex Core（Attributesプラグイン）でキャラをNFT化（完了。ミント + 保有者による手動更新）
- **Phase 3（今後のロードマップ候補）**:
  - Metaplex Core Collection化
  - Helius Webhookによるアバター進化時のオンチェーン属性自動更新
  - Solana Mainnet-beta への移行
