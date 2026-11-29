# MORNING.md — Solavatar プレイグラウンド：3D VS アリーナ 完了レポート

作業ブランチ: `feat/overnight-playground`（対象リポジトリ: `d:\Dev\solavatar`）

---

## 1. 動くものと起動コマンド

### ローカル起動コマンド
```bash
cd d:\Dev\solavatar && npm run dev
```
起動後、ブラウザで以下にアクセスしてください：
- **アリーナ・セレクト（ロビー）**: `http://localhost:3000/playground`
- **3D VS アリーナ対戦（おすすめ好カード）**: `http://localhost:3000/playground/demo:degen/demo:og`
- **Stage 6 古代神話ボス戦（黄金翼＋ヘイロー）**: `http://localhost:3000/playground/demo:og/demo:ancient`
- **ミラーマッチ（P2 `[SHADOW]` 演出）**: `http://localhost:3000/playground/demo:degen/demo:degen`
- **400 エラー画面＆復帰導線**: `http://localhost:3000/playground/invalid-addr/demo:og`
- **既存ステータスシートからの対戦導線**: `http://localhost:3000/w/demo:degen`（「⚔️ このアバターで対戦する」ボタン）
- **バトル JSON API**: `GET http://localhost:3000/api/battle?p1=demo:degen&p2=demo:og`
- **動的 OGP 画像（1200×630 PNG / Satori 英数字準拠）**: `http://localhost:3000/playground/demo:degen/demo:og/opengraph-image`

> `HELIUS_API_KEY` 未設定の環境でも、4 種のデモキャラ（`demo:newbie` / `demo:degen` / `demo:og` / `demo:ancient`）で全機能を 100% 体験できます。

### 実装済み機能一覧
- **決定論的バトルエンジン (`src/lib/battle.ts`, `src/lib/battleServer.ts`, `src/app/api/battle/route.ts`)**
  - `fnv1a` + `mulberry32` による完全決定論的シミュレーション（`Math.random()` / `Date.now()` 不使用）。同一 URL のリロード・共有で 100% 同一結果を再現。
  - 5 属性循環（`Cyber > Glitch > Void > Solana > Inferno > Cyber`：有利 `×1.15` / 不利 `×0.90`）＋ Stage 6 `Angel (古代神話)`（不利なし・対非 Angel `×1.10`）。
  - SP 100 到達による固有必殺スキル自動発動（`×1.65`・ガード貫通）、回避・クリティカル、ミラーマッチ（P2 `[SHADOW]`）、最大 20 ターン残 HP 割合判定決着。
- **Three.js プロシージャル 3D アリーナ (`src/components/arena/**`)**
  - 既存 64×64 Minecraft スキン（`skinPixels`）を `NearestFilter` の `CanvasTexture` に焼き込んだ関節付き 3D ボクセルアバター（頭・胴・両腕・両脚＋進化段階別オーバーレイ＋Stage 6 黄金翼＆ヘイロー＋レア度オーラリング）。
  - NEO-CRT ARCADE 3D ステージ（ネオングリッド床・発光オクタゴン・属性リムライト・浮遊パーティクル）、攻撃突進・被弾フラッシュ＆ノックバック・必殺衝撃波＆カメラシェイク・勝者祝福／敗者ノックダウン。
  - カメラ 3 モード切替（`VS固定` / `ダイナミック` / `360°オービット`＋ドラッグ回転）、再生／一時停止／`1x`・`2x`／`SKIP`／`REPLAY`、WebGL 非対応または `prefers-reduced-motion` 時の 2D ピクセルステージ自動フォールバック、アンマウント時の WebGL リソース完全 `dispose()`。
- **リザルト＆既存アプリ導線統合**
  - 勝敗バナー、5 ステータス中央 VS 軸直接比較表（★リミットブレイク数・属性相性倍率）、ハイライト、折りたたみ式全ターンログ、X シェア（`#Solavatar`）／URL コピー／リマッチ導線。
  - `Navbar`・`BottomNav` の「プレイグラウンド」有効化、`/w/[address]` への「⚔️ このアバターで対戦する」ボタン追加。
- **ステータスシート (`/w/[address]`) の 2D / 3D 表示切替 (`AvatarDisplay.tsx`, `AvatarViewer3D.tsx`, `avatarCanvas.ts`, `VoxelAvatarBuilder.ts`)**
  - `AvatarDisplay` 上部に `role="group"` / `aria-pressed` 対応の `2D` / `3D` 切替トグルとモード連動バッジ（`2D 128x128` / `3D VOXEL`）を追加（既定 `2D`）。
  - `3D` 選択時は `AvatarViewer3D` により Three.js 3D ボクセルアバター（ネオン円形台座・属性リムライト・微細パーティクル・Stage 6 黄金翼＆ヘイロー・レア度オーラリング）を表示し、マウス／タッチドラッグによる 360° 水平回転＆チルトに対応（`prefers-reduced-motion` 時は自動回転停止、WebGL 非対応時は安全フォールバック）。
  - 3D 表示中でも `downloadAvatarPng` によりオフスクリーン 128×128 Canvas から `💾 Avatar (128x128)` の PNG ダウンロードが可能。
- **Phase 2: オリジナルパーツ DB ＋ 決定論的 2〜3 種スキン合成基盤 (`SPEC_SKIN_V2.md`)**
  - **オリジナル 64×64 PNG カタログ 12 種 (`data/skins/v1/`, `scripts/generate-starter-skins.mjs`, `scripts/ingest-skins.mjs`)**: `npm run skins:seed` / `npm run skins:ingest` により全 6 面色相シフト陰影＋頭頂ハイライト＋顎下/脇/内股 AO＋全 6 部位オーバーレイを描き込んだ 100% 自社オリジナル 12 種（うち Alex 3px 腕 2 種を含む）を生成・4px 正規化・パレット圧縮し、100% 冪等に `manifest.json` と `src/lib/skin/catalog/v1.generated.ts` を構築（追加 npm 依存パッケージゼロ）。
  - **HRW 決定論的 2〜3 種合成エンジン (`src/lib/skin/composer.ts`, `src/lib/skinGenerator.ts`)**: 不変カタログ v1＋Rendezvous Hashing（HRW）で 2 種（約 30%）／3 種（約 70%）パーツを決定論選択。`ΔL` 保存の肌色統一リカラー、属性アクセント 15% パレット調和、Base 層穴埋め（`alpha=255`）、顎下 AO＆腰境界馴染ませ、Stage 0〜6 段階解放（Base レシピは全ステージで不変、Stage 1+ 頭オーバーレイ・Stage 2+ 四肢オーバーレイ・Stage 4+ ジャケット・Stage 5+ フル Hat・Stage 6 白金 Angel パレット＋胸部金十字）を実装。既存メタデータ＆RNG 消費順序を 100% 維持。
  - **64×64 PNG 配信 API (`GET /api/skin/[address]`)**: Node 標準 `node:zlib`＋純 TS CRC32（`src/lib/skin/pngCodec.ts`）で合成済み 64×64 PNG を配信（`?stage=<0..6>` 明示時は `Cache-Control: public, max-age=31536000, immutable`、省略時は `getWalletReport` 経由＋`max-age=300`、不正アドレス／不正 stage は 400）。例: `http://localhost:3000/api/skin/demo:degen?stage=4`。
  - **3D 四肢オーバーレイ＆ステータスシートレシピ表示 (`VoxelAvatarBuilder.ts`, `AvatarDisplay.tsx`, `src/app/w/[address]/page.tsx`)**: 3D アバターに四肢オーバーレイ 4 部位（Right/Left Sleeve & Right/Left Pants, `padding=0.035`）と `polygonOffset` による Z-fighting 防止を追加し、ステータスシートに NEO-CRT 調の `SYNTH v1` 合成レシピ表示を統合。
- **Phase 3: Daylight Cyber-Pop Arcade — 2D / 3D アバター＆ステージ集中ブライト化（案 1）**
  - **スターター 12 種の明朗パレット＆表情刷新 (`scripts/generate-starter-skins.mjs`, `data/skins/v1/`, `src/lib/skin/composer.ts`)**: 黒ベタを追放し、全 12 種の総合平均輝度を **62.8 → 181.9**（黒潰れ $L<35$ 比率 **0.0%**）へ刷新。アニメ調キラキラ瞳・笑顔／ウインク／頬チーク・ポップなストリート衣装や小物を描き込み、`composer.ts` に最低明度フロア（$L \ge 68$）・彩度 +12% リフト・Stage 6 シャンパンゴールド（`#fde68a`）光輝化を追加（既存メタデータ・バトル決定論スナップショット完全非破壊）。
  - **3D 昼光ライティング＆ポップステージ＆クリックジャンプ (`AvatarViewer3D.tsx`, `ArenaScene3D.tsx`, `VoxelAvatarBuilder.ts`)**: 昼光 `HemisphereLight`＋暖色キー＋スカイフィル＋`toneMappingExposure = 1.35`・パステル空グラデーション背景（`bgTexture.dispose()` 含む全リソース解放完備）・艶やかなサイバーホワイト台座／明るいアリーナ床・クリック／タップで跳ねて星スパークルが弾けるジャンプリアクション（`prefers-reduced-motion` 配慮）を実装。
  - **2D キャンディポップ演出＆CRT 暗幕軽減 (`avatarCanvas.ts`, `ArenaFallback2D.tsx`, `AvatarDisplay.tsx`, `ArenaSelectClient.tsx`, `globals.css`)**: 明るいキャンディ属性グラデ＋水玉ドット＋まばたき＆弾むバウンス＆星パーティクル（`downloadAvatarPng` は開眼固定）、CRT 走査線（`0.14→0.06`）＆ビネット暗幕（`0.55→0.10`）の大幅軽減、および `text-ink` 視認性修正を実施。
- **Phase 4: v2 第 1 弾 — 属性別 3D 必殺演出（6 種）＋ Web Audio 8-bit SE (`src/components/arena/**`)**
  - **Web Audio 8-bit プロシージャル SE (`soundEngine.ts`, `soundEngine.test.ts`, `ArenaHud.tsx`, `ArenaBattleClient.tsx`)**: 外部音声ファイル・追加 npm 依存ゼロ。初期状態は安全にデフォルト OFF（`🔇 SE: OFF` / `aria-pressed` 対応）、ユーザーが ON にした時点で初めて `AudioContext` を遅延生成・`resume()` する Autoplay 安全設計（SSR 完全 no-op、アンマウント時 `AudioContext.close()`）。攻撃／打撃／会心／回避／6 属性固有必殺ジングル／勝利ファンファーレを実装。
  - **6 属性固有 3D 必殺 VFX ＆ カットインバナー (`elementalVfx.ts`, `ArenaScene3D.tsx`, `ArenaFallback2D.tsx`)**: `cyber`（ツインシアンレーザー＋回転ワイヤーフレーム格子ケージ＋破片）、`void`（重力コア球＋逆回転マゼンタ二重降着円盤＋爆発）、`inferno`（二重紅蓮火柱＋炎リング＋火の粉）、`solana`（ミント＆パープル電撃ボルト＋帯電床リング）、`glitch`（RGB クロスカット面＋分裂ボクセル片）、`angel`（白金の光の裁き柱＋3 重拡大黄金ヘイロー＋黄金羽根）を Three.js プロシージャル描画で実装（全 geometry / material 追跡・終了時＆アンマウント時 100% `dispose()`）。3D・2D フォールバック双方に NEO-CRT 調 `⚡ SPECIAL SKILL` カットインバナーを表示。

### 検証・テスト通過実測値
| 検証項目 | 実測結果 |
| --- | --- |
| `npm run skins:ingest` | **12 skins 正常生成・再実行差分ゼロ（100% 冪等）** |
| `npx vitest run` | **17 files / 133 tests PASS**（`soundEngine.test.ts` 5 テスト・`pngCodec.test.ts`・`composer.test.ts`・`battle.test.ts`・`nft/metadata.test.ts`・`skinGenerator.test.ts` 全通過） |
| `npx tsc --noEmit` | **エラー 0 件** |
| `npx eslint src` | **エラー 0 件**（既存 `src/app/layout.tsx` 由来の font 警告 2 件のみ） |
| `npm run build` | **PASS**（全 13 ルート静的／動的ビルド成功、`/api/skin/[address]` 含む） |
| ブラウザ実機 E2E（計 28 画面＋API） | **全項目 PASS**（コンソールエラー 0 / WebGL エラー 0 / 意図的 400 以外の 4xx・5xx 0） |
| リロード決定論性テスト | **100% 一致**（`demo:degen vs demo:og` は `TURN 5/20` で `SolCyborg-dem:og` が K.O. 勝利） |

---

## 2. 全画面スクリーンショット（Tester 実機撮影・全 28 枚）

1. **ロビー画面 (`/playground`)**: デモ選択・おすすめカード 3 選・SWAP・RANDOM
   - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-01-playground-lobby.png`
2. **3D アリーナ対戦中 (`/playground/demo:degen/demo:og`)**: Three.js 3D ボクセルアバター＆アーケード HUD
   - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-02-battle-in-progress.png`
3. **決着リザルト＆比較 (`/playground/demo:degen/demo:og`)**: `TURN 5/20` K.O. 勝利（`SolCyborg-dem:og`）・5 ステータス直接比較・ハイライト
   - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-03-battle-result.png`
4. **Stage 6 古代神話演出 (`/playground/demo:og/demo:ancient`)**: 黄金の翼＋頭上ヘイロー
   - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-04-stage6-ancient.png`
5. **ミラーマッチ (`/playground/demo:degen/demo:degen`)**: P2 `[SHADOW]` 識別・被弾フラッシュ＆パーティクル
   - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-05-mirror-match.png`
6. **400 エラー画面 (`/playground/invalid-addr/demo:og`)**: エラー表示とロビー／デモ対戦復帰導線
   - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-06-error-400.png`
7. **ステータスシート導線 (`/w/demo:degen`)**: 「⚔️ このアバターで対戦する」CTA ボタン
   - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-07-wallet-battle-cta.png`
8. **モバイル表示（390px 幅）**: レスポンシブ表示と BottomNav「プレイグラウンド」リンク
   - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-08-mobile-390px.png`
9. **ステータスシート 初期 2D 表示 (`/w/demo:degen`)**: 2D アニメーション＆`2D / 3D` 切替トグル
   - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-09-w-degen-2d.png`
10. **ステータスシート 3D 切替＆ドラッグ回転 (`/w/demo:degen`)**: Three.js 3D ボクセルアバター単体ビューアー
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-10-w-degen-3d.png`
11. **ステータスシート Stage 6 古代神話 3D 表示 (`/w/demo:ancient`)**: 黄金翼＋頭上ヘイロー＆外枠グロウ
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-11-w-ancient-3d.png`
12. **ステータスシート 3D モバイル表示（390px 幅）**: 2D/3D トグル・3D アバター・ダウンロードボタンのレスポンシブ確認
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-12-w-mobile-390px.png`
13. **3D アリーナ回帰確認 (`/playground/demo:degen/demo:og`)**: 2D/3D 切替追加後の既存 3D アリーナ非破壊確認
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-13-playground-regression.png`
14. **Phase 2: 合成スキン＋レシピ表示 (`/w/demo:newbie`)**: `SYNTH v1` 合成レシピ＆3D 表示
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-14-w-newbie-synth.png`
15. **Phase 2: 3D 四肢オーバーレイ＆側面/背面回転 (`/w/demo:degen`)**: 袖・ズボン 4 部位オーバーレイ＆6 面陰影
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-15-w-degen-3d-limbs.png`
16. **Phase 2: カタログ合成 3D アバター (`/w/demo:og`)**: 2〜3 種合成＆レシピ表示
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-16-w-og-synth.png`
17. **Phase 2: Stage 6 古代神話＋四肢オーバーレイ (`/w/demo:ancient`)**: 白金 Angel パレット＋金十字＋黄金翼＆ヘイロー
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-17-w-ancient-wings-limbs.png`
18. **Phase 2: 3D アリーナ合成スキン対戦 (`/playground/demo:degen/demo:og`)**: V2 合成スキンでの決着リザルト非破壊確認
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-18-playground-p2-battle.png`
19. **Phase 3: 2D キャンディポップ＆まばたき (`/w/demo:newbie`)**: 明るい属性グラデ・水玉・リズムバウンス＆まばたき
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-19-w-newbie-daylight-2d.png`
20. **Phase 3: 3D 昼光＆パステル空・白台座 (`/w/demo:newbie`)**: 昼光 `HemisphereLight`＋パステル空グラデ背景＋サイバーホワイト台座
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-20-w-newbie-daylight-3d.png`
21. **Phase 3: 3D クリックジャンプ＆星スパークル (`/w/demo:degen`)**: クリック/タップで跳ね上がるリアクション＆360° 回転
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-21-w-degen-click-jump.png`
22. **Phase 3: Stage 6 昼光黄金翼＆ヘイロー (`/w/demo:ancient`)**: シャンパンゴールド光輝化＆明るい昼光演出
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-22-w-ancient-daylight-wings.png`
23. **Phase 3: 昼光 3D バトルアリーナ (`/playground/demo:degen/demo:og`)**: 明るいサイバーライト床・ネオングリッド＆開放的 3D アリーナ
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-23-playground-daylight-arena.png`
24. **Phase 4: 8-bit SE トグル有効化 (`/playground/demo:degen/demo:og`)**: HUD コントロールバーの `🔊 SE: ON` トグル表示
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-24-arena-se-toggle.png`
25. **Phase 4: 必殺スキル カットインバナー (`/playground/demo:degen/demo:og`)**: NEO-CRT 調 `⚡ SPECIAL SKILL` カットインバナー表示
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-25-arena-cutin-banner.png`
26. **Phase 4: 3D 属性必殺 VFX (`/playground/demo:degen/demo:og`)**: Void 重力コア球＋逆回転マゼンタ二重降着円盤＆爆発パーティクル
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-26-arena-elemental-vfx.png`
27. **Phase 4: Stage 6 古代神話バトル画面 (`/playground/demo:og/demo:ancient`)**: Turn 1 回避時点の対戦画面（※Angel 必殺 3D VFX・ジングル実装はコードおよび単体テストにて検証済み）
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-27-arena-ancient-skill.png`
28. **Phase 4: ステータスシート 3D 回帰確認 (`/w/demo:degen`)**: 2D/3D 切替・クリックジャンプ・ダウンロードの非破壊確認
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-28-wallet-regression-p4.png`

---

## 3. 未解決・注意事項（What is still broken / caveats）

- **致命的なブロッカーは 0 件**のため、`blockers.md` は作成していません。
- **`HELIUS_API_KEY` 未設定時の実アドレス対戦（仕様通り 503）**: `.env.local` に `HELIUS_API_KEY` が設定されていない環境では、デモアドレス以外の実 Solana アドレス対戦は仕様通り HTTP 503 およびエラー画面（デモ対戦への誘導ボタン付き）が表示されます。実アドレス対戦を行う場合は `.env.local` に `HELIUS_API_KEY` を設定してください。
- **既存保護ファイルの未コミット保持**: 作業前から存在していた `src/app/page.tsx` の未コミット変更、および未追跡の `docs/solavatar_prd.md`・`docs/solavatar_vibecoding_prompts.md` は保護ルールに従い一切変更せず未コミットのまま保持しています。
- **既存 ESLint 警告（2 件）**: `src/app/layout.tsx` 由来の既存フォント読み込み警告（`@next/next/no-page-custom-font` 等）が 2 件残っていますが、新規追加・変更ファイル由来のエラー／警告は 0 件です。

---

## 4. 次に作るべき v2 の 3 つ（The 3 things to build next）

1. **属性別 3D 必殺スキル演出＆Web Audio チップチューン SE（ミュート切替付き）**
   - 5 属性＋古代神話ごとに固有の 3D 技エフェクト（Cyber レーザー格子、Void ブラックホール、Inferno 火柱、Solana 緑閃電撃、Glitch ノイズスラッシュ、Angel 光の裁き）と、外部音声ファイル不要の Web Audio API 合成 8-bit 効果音（デフォルト OFF / ワンクリック ON）を追加し、観戦の爽快感を一段引き上げる。
2. **4 人〜8 人トーナメント・ブラケットモード（URL 共有対応）**
   - コミュニティや友達同士の Solana アドレスを 4〜8 件まとめて入力し、完全決定論的シードで準決勝〜決勝まで連続再生できるミニ大会モード（`/playground/tournament?addrs=...`）。イベントや X 企画でそのまま使えるバイラル導線になる。
3. **バトル結果のビジュアル・リプレイカード＆オンチェーン対戦バッジ（任意オプトイン）**
   - X シェア用 OGP に加えて 1:1 / 9:16 のハイライト戦績カード画像ダウンロード機能を提供し、さらにユーザーが希望する場合のみ勝敗実績をアバターの称号や cNFT バッジとして刻める任意オプトイン拡張へつなげる。
