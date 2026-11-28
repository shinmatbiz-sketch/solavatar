# SPEC.md — Solavatar プレイグラウンド：3D VS アリーナ

- 対象リポジトリ: `d:\Dev\solavatar`
- 作業ブランチ: `feat/overnight-playground`
- 前提スタック: Next.js 16 (App Router) / React 19 / TypeScript 5 / Tailwind CSS v4 / Three.js (`three`, `@types/three`) / Vitest
- デザインシステム: 既存「NEO-CRT ARCADE」（ダーク基調 `#0b0e1d` + CRT 走査線 + Bento Grid + ドット絵 + ネオンアクセント `#62e6a8` / `#ffc46b` / `#ff7d92`）＋ Three.js 3D ステージ

---

## 1. ターゲットユーザー（1種類）

**Solana ウォレットを持つ個人ユーザー（DeFi / NFT 利用者）**
- 自分のウォレットの実績から生まれたアバターを、友達や有名アドレスと戦わせて強さや個性を比べ、結果 URL と OGP カードを X（Twitter）でシェアして楽しみたい人。
- **初見・API キーなしでも即体験可能**: `HELIUS_API_KEY` 未設定のローカル環境やアドレス未所持の訪問者でも、既存 4 種のデモキャラ（`demo:newbie` / `demo:degen` / `demo:og` / `demo:ancient`）で全機能を 100% 体験できる。

---

## 2. メインフロー（1本）

1. ヘッダー／ボトムナビの **「プレイグラウンド」**（または `/w/[address]` の **「⚔️ このアバターで対戦」**）から `/playground` を開く。
2. **P1（左）** と **P2（右）** に Solana アドレスを入力、または接続中の Phantom アドレス／デモキャラ／おすすめカードプリセットから 2 体を選ぶ。
3. **「⚔️ FIGHT!」** を押すと共有可能な正規 URL `/playground/[p1]/[p2]` へ遷移する。
4. サーバーで 2 体の既存 `WalletReport` と `CharacterData` を取得し、純関数の決定論的バトルエンジンで全ターンを計算する。
5. 画面上部の **Three.js 3D アリーナ** で、既存 64×64 スキン（`skinPixels`）を貼った 3D ボクセルアバター 2 体がターン制オートバトルを演出付きで再生する。
6. 決着後、**勝敗リザルト・5 ステータス直接比較・全ターンログ**が表示され、**「X でシェア」／「対戦 URL をコピー」／「リマッチ」／「別の相手と戦う」** が完結する。共有 URL を第三者が開くと**まったく同じバトル結果**が再現される。

---

## 3. 画面構成（4画面）

### 画面 1: アリーナ・セレクト (`/playground`)
- **役割**: 対戦する 2 体のアバターを選び、マッチアップを確定するロビー画面。
- **主要 UI**:
  - **P1 / P2 入力パネル（左右 2 カラム、モバイル縦積み）**:
    - Solana アドレス入力欄（既存 Base58 バリデーション＋`demo:*` 許可）。
    - Phantom 接続中は「🎮 自分のウォレットをセット」ワンクリックボタン表示。
    - クエリパラメータ `?p1=...&p2=...` による初期値プリセット対応（`/w/[address]` やリザルト画面からの遷移用）。
  - **選択中ファイター・プレビュー**: 選択確定済みのデモキャラはドット絵・クラス・属性・Lv・総合スコアを即表示。
  - **クイックピック＆おすすめカード**:
    - 4 種のデモキャラ（`demo:newbie` / `demo:degen` / `demo:og` / `demo:ancient`）を P1 / P2 にワンクリック設定できるチップ。
    - 迷わず 1 クリックで対戦へ飛べるおすすめカード 3 選（例: `demo:degen vs demo:og` 好カード、`demo:newbie vs demo:degen` 下剋上挑戦、`demo:og vs demo:ancient` 超クジラ討伐）。
  - **アクション**: 左右入れ替え（⇄）、ランダム対戦、メイン CTA **「⚔️ INSERT COIN — FIGHT!」**。

### 画面 2: 3D VS アリーナ・バトル (`/playground/[p1]/[p2]` — 再生状態)
- **役割**: Three.js によるリッチな 3D 表現で、決定論的オートバトルをアーケード格闘ゲーム風に演出するメイン画面。
- **Three.js 3D 表現仕様（外部 3D モデル不使用・プロシージャル生成）**:
  - **3D ボクセルアバター**: 既存 `generateCharacterData(address, stage)` の 64×64 RGBA `skinPixels` を `NearestFilter` の `CanvasTexture` に焼き込み、Minecraft 準拠の UV マッピングで **頭・胴・右腕・左腕・右脚・左脚** の 6 パーツ（＋`stage` に応じた帽子／ジャケットのオーバーレイ層）を関節付き 3D グループとして構築。
  - **進化演出**: Stage 6（`ancient`）は黄金の翼＋頭上ヘイローの 3D メッシュを追加。レア度に応じた足元ネオンオーラリングを表示。
  - **NEO-CRT ARCADE 3D ステージ**: `#0b0e1d` 空間にネオングリッド床、発光オクタゴン／リング、P1/P2 属性カラーのリムライト、浮遊ピクセルパーティクル。
  - **バトルアニメーション**: アイドル呼吸モーション、攻撃側のステップイン突進＋腕振り、ヒット時の被弾フラッシュ＋ノックバック＋ダメージパーティクル飛散、クリティカル／必殺スキル発動時の属性カラー衝撃波＆カメラシェイク＆一時ズーム。
  - **カメラ操作**: `VS固定` / `ダイナミック` / `360°オービット` のモード切替＋ドラッグで視点回転。
  - **安全フォールバック**: WebGL 初期化失敗時または `prefers-reduced-motion` 有効時は、既存 2D ピクセルアバター描画による軽量ステージに自動フォールバックし、バトル進行・操作が壊れないこと。
- **アーケード HUD & コントロール**:
  - 上部: P1 / P2 キャラ名・Lv・レア度バッジ・属性・**HP ゲージ**（赤減衰アニメーション）・**SP（必殺）ゲージ**・現在ターン表示。
  - 下部: 再生／一時停止、速度切替（`1x` / `2x`）、`SKIP（即結果へ）`、`REPLAY`、カメラ切替、現在ターンの実況ティッカー。

### 画面 3: リザルト＆ステータス直接比較 (`/playground/[p1]/[p2]` — 決着後セクション＋OGP)
- **役割**: 勝敗理由が一目で分かり、SNS に共有したくなる結果・分析画面。
- **主要 UI**:
  - **勝敗バナー**: `WINNER` / `K.O.` 表示、勝者名・残り HP・決着ターン数・称号（例: `PERFECT K.O.` / `逆転劇` / `MIRROR MATCH`）。3D シーン上では勝者がジャンプ祝福ポーズ、敗者がノックダウン姿勢を取る。
  - **5 ステータス直接対決表**: `vitality (HP)` / `strength (ATK)` / `wisdom (DEF)` / `curiosity (SPD)` / `charm (CHA)` を中央 VS 軸で左右比較バー表示（数値・★リミットブレイク数・優位側ハイライト・属性相性倍率）。
  - **ハイライト＆全ターンログ**: 最大ダメージ、必殺スキル発動回数、MVP ステータスを表示。全ターンログは折りたたみ／展開切替可能。
  - **シェア＆次アクション**:
    - **X でシェア**（勝者・決着ターン・`#Solavatar` 入り定型文＋共有 URL）。
    - **対戦 URL をコピー**（コピー完了フィードバック付き）。
    - **リプレイ** / **勝者で別の相手と戦う**（`/playground?p1=<winner>`） / **各アバターのステータスシートを見る**（`/w/[p1]`, `/w/[p2]`）。
  - **動的 OGP 画像 (`/playground/[p1]/[p2]/opengraph-image.tsx`)**: Satori 準拠（英数字表記）で P1/P2 ピクセルアバター、`VS`、`WINNER` バッジ、決着ターン、総合スコアを描画した 1200×630 PNG を動的生成。

### 画面 4: エラー処理＆既存アプリ導線統合
- **エラー・空状態画面**:
  - 不正アドレス形式（400）や `HELIUS_API_KEY` 未設定時の実アドレス入力（503）では、既存 `ErrorScreen` と同等の NEO-CRT 枠で原因を明示し、**「アリーナ選択へ戻る」** と **「デモ対戦を今すぐ試す（demo:degen vs demo:og）」** ボタンを表示。
- **既存画面とのシームレス接続**:
  - `src/components/Navbar.tsx`: 「プレイグラウンド」の `SOON` バッジと無効化を解除し `/playground` へのアクティブ対応リンクに変更。
  - `src/components/BottomNav.tsx`: モバイル下部ナビの「プレイグラウンド」の `disabled: true` を解除し `/playground` に接続。
  - `src/app/w/[address]/page.tsx`: 既存ステータスシートに **「⚔️ このアバターで対戦する」** ボタンを追加（`/playground?p1=${encodeURIComponent(decoded)}` へ遷移）。

---

## 4. 決定論的バトル仕様 (`src/lib/battle.ts`)

純関数 `simulateBattle(p1Input, p2Input): BattleResult` として実装し、副作用なし・同一入力で 100% 同一出力を保証する。

- **シード**: `fnv1a(`${p1.address}|${p2.address}|${p1.stats.total}|${p2.stats.total}`)` を `mulberry32` に渡す。
- **ステータス換算（既存 `WalletStats` との対応）**:
  - `maxHp = 300 + stats.vitality * 6 + stats.stage * 45`
  - `atk = 30 + Math.round(stats.strength * 1.15) + stats.stage * 8`
  - `def = 15 + Math.round(stats.wisdom * 0.9) + stats.stage * 5`
  - `spd = 20 + stats.curiosity + stats.stage * 4`
  - `critRate = Math.min(0.45, 0.08 + stats.charm * 0.0018)`
  - `spGain = 22 + Math.min(28, Math.floor(stats.charm * 0.14))`
- **属性相性**:
  - 循環: `Cyber > Glitch > Void > Solana > Inferno > Cyber`（有利 `×1.15` / 不利 `×0.90`）
  - `Angel (古代神話)`（Stage 6）は不利なし、他属性に対して `×1.10`（Angel 同士は `×1.0`）。
- **ターン進行（最大 20 ターンで必決着）**:
  - 各ターン、`spd` が高い側（同値は乱数）が先攻し、双方が順に攻撃（先攻で相手 HP が 0 になれば即終了）。
  - SP が `100` に達していれば固有必殺スキル `charData.skill` を自動発動（威力 `×1.65`・ガード貫通一部あり・SP リセット）。
  - 乱数揺らぎ `0.90〜1.10`、回避判定（速度差ベースで上限 20%）、クリティカル判定（`×1.45`）。
  - 同一アドレス同士の場合は **MIRROR MATCH** として成立させ、P2 に `[SHADOW]` 接尾辞と区別用オーラを付与する。
  - 20 ターン経過時点で双方生存の場合、**残 HP 割合（%）が高い側**が判定勝ち（完全同率なら総合スコア→シード順で引き分けなし）。
- **API エンドポイント**: `GET /api/battle?p1=<addr>&p2=<addr>` で同じ `BattlePayload` JSON を取得可能（不正入力は 400、API キー未設定の実アドレスは 503 を返す）。

---

## 5. スコープ外（v1 では作らないもの）

- リアルタイム PvP 通信（WebSocket / マッチングサーバー）
- 勝敗履歴のデータベース保存、ユーザーアカウント、ランキング／リーダーボード
- オンチェーンでの賭け（SOL ベット）や、バトル結果の NFT ミント・書き込み
- 手動コマンド選択（v1 は URL 再現性を優先した完全決定論的オートバトル）
- BGM / 効果音アセットの追加・音声再生機能
- 外部 3D モデルファイル（`.glb` / `.gltf`）の読み込み（すべて Three.js プロシージャル＋既存 64×64 スキン）
- 既存 `/w/[address]`、`/avatar`、NFT ミント／更新機能の仕様変更や削除

---

## 6. 完了基準（Definition of Done）

- `three` / `@types/three` 導入後、`npx vitest run`（新規 `battle.test.ts` を含む全テスト）、`npx tsc --noEmit`、`npx eslint src`、`npm run build` がすべてエラー 0 で通過する。
- ブラウザ実機確認で `/playground`、`/playground/demo:degen/demo:og`、`/playground/demo:og/demo:ancient`、不正アドレスエラー画面、および `/w/demo:degen` からの遷移導線すべてが正常動作し、Three.js 3D アバターが描画・アニメーションし、コンソールエラー・WebGL エラーが出ない。
- 同一対戦 URL をリロード・別タブで開いても、ターン経過・ダメージ・勝者が 100% 一致する。
