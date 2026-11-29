# night-log.md

- [Init]
  - done: SPEC.md・AGENTS.md・既存コードを読み込み、型契約とファイル所有権を含む tasks.md を作成した。
  - broken: なし
  - next: backend-builder が T1〜T4（バトルエンジン・テスト・API・OGP）、frontend-builder が T5〜T9（Three.js 3D アリーナ・画面・導線統合）を並列実装する。

- [Final]
  - done: バックエンド（決定論的バトルエンジン・27+単体テスト・API・Satori OGP）とフロントエンド（Three.js 3D アリーナ・2D フォールバック・ロビー・リザルト比較・既存導線統合）の全実装、自動検証（vitest 110 tests / tsc / eslint / next build）、ブラウザ実機 E2E 8 画面検証、Reviewer 最終 APPROVE、および MORNING.md 作成・コミットを完了した。
  - broken: 致命的な不具合なし（HELIUS_API_KEY 未設定時は実アドレス対戦のみ仕様通り 503 表示。既存 src/app/layout.tsx の ESLint font 警告 2 件・未コミット src/app/page.tsx・未追跡 docs/ は保護のため未変更保持）。
  - next: MORNING.md を確認のうえ `cd d:\Dev\solavatar && npm run dev` で `/playground` を起動し、v2 候補（トーナメント／属性エフェクト強化・Web Audio 効果音／オンチェーン対戦履歴・リーダーボード）の優先順位を判断する。

- [Add-on: /w/[address] 2D/3D Toggle]
  - done: ステータスシート（`/w/[address]` の `AvatarDisplay`）へ 2D / 3D 表示切替トグル・Three.js 単体ビューアー（`AvatarViewer3D.tsx`・ドラッグ 360° 回転・Stage 6 黄金翼＆ヘイロー・WebGL フォールバック）・3D 時 128×128 PNG ダウンロード（`downloadAvatarPng`）を実装し、自動検証（vitest 110 tests / tsc / eslint / build）・ブラウザ実機 E2E 5 画面検証・Reviewer APPROVE を完了した。
  - broken: 致命的な不具合なし（保護対象の `src/app/page.tsx`・`docs/**`、および既存 `src/app/layout.tsx` の ESLint font 警告 2 件は未変更保持）。
  - next: `MORNING.md` を参照し、`/playground` および `/w/demo:degen`・`/w/demo:ancient` の 2D / 3D 切替を確認する。

- [Phase 2: Skin DB v1 & 2/3-Part Deterministic Synthesis]
  - done: 自社オリジナル 64×64 PNG カタログ 12 種（`scripts/generate-starter-skins.mjs`・`scripts/ingest-skins.mjs`・Alex 3px→4px 正規化・冪等ビルド）、追加 npm 依存ゼロの純 TS PNG コーデック、HRW 決定論的 2〜3 種合成エンジン（`src/lib/skin/composer.ts`・Stage 0〜6 段階解放・Base レシピ不変性・既存メタデータ 100% 維持）、`GET /api/skin/[address]` PNG API、3D 四肢オーバーレイ 4 部位（`polygonOffset` 付き）、およびステータスシート `SYNTH v1` レシピ表示を実装し、自動検証（vitest 16 files / 127 tests / tsc / eslint / build / ingest 冪等性）・実機 E2E 5 画面検証・Reviewer APPROVE を完了した。
  - broken: 致命的な不具合なし（保護対象の `src/app/page.tsx`・`docs/**`、および既存 `src/app/layout.tsx` の ESLint font 警告 2 件は未変更保持）。
  - next: `npm run dev` で `/w/demo:{newbie,degen,og,ancient}`（3D 回転・四肢オーバーレイ・レシピ表示）や `GET /api/skin/demo:degen?stage=4` を確認し、今後は `data/skins/v2/` としてオリジナル／CC0 パーツ素材を追加投入してカタログを拡張する。

- [Phase 3: Daylight Cyber-Pop Arcade (2D/3D Brightening)]
  - done: 案 1（アバター＆ステージ集中ブライト化）として、スターター 12 種の明朗パレット＆アニメ調キラキラ瞳・笑顔/ウインク・ストリート衣装刷新（平均輝度 62.8→181.9・黒潰れ 0%）、`composer.ts` の最低明度フロア（L>=68）＆彩度リフト＆Stage 6 シャンパンゴールド光輝化、3D 昼光 `HemisphereLight`＋パステル空グラデ背景＋サイバーホワイト台座＋クリックジャンプ演出、2D キャンディポップ配色＋水玉＋まばたき＆星パーティクル、および CRT 走査線/ビネット軽減を実装し、自動検証（vitest 16 files / 128 tests / tsc / eslint / build / ingest 冪等性）・実機 E2E 5 画面検証・Reviewer APPROVE を完了した。
  - broken: 致命的な不具合なし（保護対象の `src/app/page.tsx`・`docs/**`・`src/lib/skin/data.ts`、および既存 `src/app/layout.tsx` の ESLint font 警告 2 件は未変更保持）。
  - next: `cd d:\Dev\solavatar && npm run dev` で `/w/demo:{newbie,degen,ancient}` の 2D キャンディポップ＆3D クリックジャンプ、および `/playground/demo:degen/demo:og` の昼光 3D アリーナを確認する。

- [Phase 4: v2-1 Elemental 3D Skill VFX & Web Audio 8-bit SE]
  - done: 追加 npm 依存・外部音声ファイルゼロで Web Audio API 純 TS 8-bit SE エンジン（`soundEngine.ts`・デフォルト OFF `🔇 SE: OFF` トグル・遅延 `AudioContext` 生成・SSR 安全・5 単体テスト）と Three.js 6 属性固有 3D 必殺演出（`elementalVfx.ts`：Cyber/Void/Inferno/Solana/Glitch/Angel＋NEO-CRT 調 `⚡ SPECIAL SKILL` カットインバナー・完全 `dispose()`）を実装し、自動検証（vitest 17 files / 133 tests / tsc / eslint / build）・ブラウザ実機 E2E 5 画面検証・Reviewer APPROVE を完了した。
  - broken: 致命的な不具合なし（保護対象の `src/app/page.tsx`・`docs/**`・`src/lib/battle.ts`、および既存 `src/app/layout.tsx` の ESLint font 警告 2 件は未変更保持）。
  - next: `cd d:\Dev\solavatar && npm run dev` で `/playground/demo:degen/demo:og` を開き、`🔊 SE: ON` 切替と 6 属性 3D 必殺演出＆カットインバナーを体験する（次候補: v2 ② トーナメント・ブラケットモード / ③ リプレイカード画像DL）。
