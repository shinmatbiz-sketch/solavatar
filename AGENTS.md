<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Repository Map & Engineering Rules (`../GEMINI.md` §3 / §8 / §11)

- 共通プレイブック: `../GEMINI.md`
- App Router / ページ / API ルート: `src/app/`（`w/[address]/`, `playground/`, `avatar/`, `api/wallet/`, `api/battle/`, `api/skin/`, `api/nft/`）
- UI・3D アリーナ・ウォレット連携コンポーネント: `src/components/`（`arena/`, `i18n/`, `wallet/`）
- ドメインロジック・メトリクス・レポート・NFT・スキン生成: `src/lib/`（`metrics.ts`, `report.ts`, `scoring.ts`, `battle.ts`, `helius.ts`, `prices.ts`, `nft/`, `skin/`, `i18n/`）
- 補助スクリプト: `scripts/`（`generate-starter-skins.mjs`, `ingest-skins.mjs`）

### 編集前後の必須ルール（Layer 2: Guard / Layer 3: Review）
1. 編集前に最も近い `*.test.ts` を確認し、既存のドメイン仕様・スナップショットを把握すること。
2. 変更後は以下の決定論的ゲートをすべて通過させること（テストのスキップ・アサーション弱体化・リンター無効化は禁止）：
   - `npm run lint`
   - `npx tsc --noEmit`
   - `npm test`
   - `npm run build`
3. Three.js / Canvas / OG 画像などの視覚的な UI 変更を行った場合は、ブラウザで実際の描画（スクリーンショット）と差分を独立に確認すること。
4. `.env` / `.env.local` のシークレットや API キーをコード・ログ・テストフィクスチャへ混入させないこと。
