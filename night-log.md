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
