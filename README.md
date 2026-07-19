# SolPet 🐣 — ウォレットで育つピクセルモンスター

Solanaアドレスを入れると、オンチェーン活動からピクセルキャラクターが生まれて育つWebアプリ。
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

- 総合スコアの閾値（5 / 20 / 50）で **たまご → 幼体 → 成体 → 進化体** に進化
- キャラの外見はアドレスをシードにした決定論的生成（同じアドレスは常に同じキャラ）
- `/w/[address]` ごとにOGPシェアカードを動的生成
- **もちもの（トークン）**: 保有トークンを評価額（JPY換算）順に、単価（＠¥）・4時間前比の変動%付きで表示
  - 残高・価格: Helius DAS API（`getAssetsByOwner` + showFungible/showNativeBalance）
  - 4h変動（優先）: Birdeye `/defi/price_volume/multi`（`BIRDEYE_API_KEY` 設定時）— 1リクエストで全トークン分を一括取得
  - 4h変動（フォールバック）: GeckoTerminal（キー不要）。信頼できるプール（USDC/USDT/SOLカウンターパート・作成3日以上・出来高順）の1時間足OHLCVから計算。レート制限が厳しいため上位4件のみ＋キャッシュ
  - 為替: frankfurter.app のUSD/JPY（1時間キャッシュ、取得失敗時はUSD表示）

## セットアップ

```bash
npm install
cp .env.example .env.local   # HELIUS_API_KEY を設定（無料: https://dev.helius.xyz/）
                             # BIRDEYE_API_KEY も設定推奨（無料: https://bds.birdeye.so）
npm run dev
```

APIキーなしでもデモモードで動作します: `/w/demo:newbie`, `/w/demo:degen`, `/w/demo:og`

## 開発

```bash
npm test        # Vitest（純関数のユニットテスト）
npm run build   # 本番ビルド
```

主要モジュール（すべて `src/lib/`、純関数中心）:

- `helius.ts` — Helius Enhanced Transactions API クライアント＋正規化
- `metrics.ts` — tx履歴 → 指標集計（`aggregateMetrics`）
- `scoring.ts` — 指標 → ステータス・進化段階（`computeStats`）
- `character.ts` — アドレス → ドット絵SVG（`generateCharacterSvg`）
- `tokens.ts` — DAS API → 保有トークン正規化（`normalizeDasAssets`）
- `prices.ts` — GeckoTerminalプール選定＋4h変動＋USD/JPY（`selectTopPool`, `fetchChange4h`）
- `portfolio.ts` — 上記を束ねるポートフォリオ取得
- `fixtures.ts` — デモ用の決定論的tx履歴・トークン残高

## デプロイ（Vercel）

1. GitHubへpush → Vercelでimport
2. 環境変数 `HELIUS_API_KEY` を設定
3. デプロイ

## ロードマップ

- **Phase 2**: Metaplex Core（Attributesプラグイン）でキャラをNFT化し、
  Helius Webhookで属性を自動更新する「育つNFT」へ
