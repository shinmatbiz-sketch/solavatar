# SPEC_SKIN_V2.md — Solavatar スキン生成 v2：オリジナルパーツ DB ＋ 決定論的 2〜3 種合成基盤

- 対象リポジトリ: `d:\Dev\solavatar`
- 作業ブランチ: `feat/overnight-playground`
- 方針: **案 B（自社オリジナル 64×64 スキンパーツ DB ＋ 決定論的 2〜3 種合成基盤を先行構築）**
- 外部スクレイピング・第三者スキン無断取得: **一切禁止**（スターター 12 種は 100% 自社オリジナル `license: "original-solavatar"` としてローカルスクリプトで生成）
- 追加 npm 依存パッケージ: **ゼロ**（PNG エンコード／デコードは Node 標準 `node:zlib` ＋純 TS CRC32 で実装）

---

## 1. 解決する課題（v1 現行スキン生成のボトルネック）

1. **前面（`front`）以外の 5 面が単色ベタ塗り＋一様ノイズのみ** → 3D 回転時に横・背面がのっぺりした箱に見える。
2. **陰影（色相シフト影・頭頂ハイライト・顎下/脇/内股 AO）の欠如** → 立体感がなく砂嵐ノイズがチープに見える。
3. **顔・髪・衣装テンプレートが実質 1 種固定＆クラス未反映** → 全アドレスが似た顔・横縞ボディになる（`skinGenerator.ts` L99 の `element === 'Cyborg'` は `CLASSES` との取り違えで死んだ分岐）。
4. **64×64 四肢オーバーレイ 4 部位（左右 Sleeve / 左右 Pants）が未描画＋3D 未実装** → オーバーレイ領域の 7 割以上が空で立体装飾が乏しい。

---

## 2. 権利クリア・オリジナルスターターカタログ v1（12 種）

### 2.1 生成スクリプト (`scripts/generate-starter-skins.mjs` / `npm run skins:seed`)
- `data/skins/v1/*.png` に **100% 自社オリジナルの高品質 64×64 RGBA PNG 12 種**を生成する（完全決定論・外部ネットワーク通信ゼロ）。
- **品質要件（全 12 種共通）**:
  - **全 6 面描画**: 頭・胴・右腕・左腕・右脚・左脚の `front` / `back` / `left` / `right` / `top` / `bottom` すべてにディテール（背面のマント・フード・ジェットパック・バックストラップ・後頭部の髪流れ・袖側面・ブーツ側面）を描き込む。
  - **色相シフト陰影＋AO**: 影側は青紫方向・ハイライト側は黄方向へ色相シフトさせ、頭頂ハイライトおよび顎下・脇・内股・襟元のアンビエントオクルージョンを統一光源（上前方）で付与する。
  - **多様な顔・髪・衣装**: 前髪段差・アシンメトリ髪型・2×2 瞳ハイライト・多彩な表情、5 クラス（`Warrior` / `Mage` / `Hacker` / `Ranger` / `Cyborg`）× 5 属性（`Cyber` / `Void` / `Inferno` / `Solana` / `Glitch`）＋ `Angel` に根差した衣装と非対称ディテール（片腕サイバー義手・肩当て・バックル・スカーフ等）。
  - **全 6 部位オーバーレイ完備**: `Hat/Hair (32,0)`、`Jacket (16,32)`、`Right Sleeve (40,32)`、`Left Sleeve (48,48)`、`Right Pants (0,32)`、`Left Pants (0,48)` の全 6 部位をすべて描き込む。
  - **Alex (3px 腕) 混在実証**: 12 種のうち **2 種**を Alex 3px 腕フォーマット（腕右端 2 列が `alpha === 0`）で生成し、Ingest パイプラインの自動判定および 4px 互換正規化を実証する。
- **スターター 12 種ラインナップ案**:
  1. `cyber-blade` (Warrior / Cyber / classic / neon)
  2. `neon-netrunner` (Hacker / Cyber / slim-Alex / neon)
  3. `void-archmage` (Mage / Void / classic / dark)
  4. `shadow-stalker` (Ranger / Void / classic / dark)
  5. `inferno-vanguard` (Warrior / Inferno / classic / vivid)
  6. `solar-pyromancer` (Mage / Inferno / slim-Alex / vivid)
  7. `solana-paladin` (Warrior / Solana / classic / vivid)
  8. `emerald-strider` (Ranger / Solana / classic / vivid)
  9. `glitch-phantom` (Hacker / Glitch / classic / neon)
  10. `overclock-mech` (Cyborg / Glitch / classic / dark)
  11. `chrome-sentinel` (Cyborg / Cyber / classic / muted)
  12. `seraph-guardian` (Warrior / Angel / classic / light — Stage 6 / 神聖系)

### 2.2 Ingest パイプライン (`scripts/ingest-skins.mjs` / `npm run skins:ingest`)
`data/skins/v1/*.png` を読み込み、**冪等に**以下を実行して `data/skins/v1/manifest.json` と `src/lib/skin/catalog/v1.generated.ts` を出力する：
1. **サイズ検証＆Legacy 64×32 自動展開**: 64×64 以外は検証エラー（ただし 64×32 は右腕→左腕・右脚→左脚へ左右反転展開して 64×64 化）。
2. **Steve (4px) / Alex (3px) 自動判定＆4px 互換正規化**:
   - 右腕 `(54..55, 20..31)` および左腕 `(46..47, 52..63)` の 2 列が全透明なら `originalArmModel = 'slim'`、不透明なら `'classic'`。
   - `slim` の場合は front/back 3px の中央列を 1px 複製して 4px へ非破壊リターゲットし、left/back の UV オフセットを 4px 標準座標へ再配置（`normalizedArmModel = 'classic'`）。
3. **肌色基準＆Skin Mask 抽出**:
   - 顔下半分 `(8..15, 11..15)` から目・口・髪を除いた最頻肌色 `baseSkinHex` を抽出。
   - 顔・首元・露出腕/脚領域で色距離 `ΔE` 閾値内のピクセルを 4096bit（512B）ビットマスク `skinMaskBase64` として記録。
4. **メタデータ算出**: `dominantColors[3]`、`luminanceBand`（`dark | mid | light`）、`saturationBand`（`muted | vivid | neon`）、正規化 RGBA の `sha256` と不変 `id`（`sha256` 先頭 16 文字）。
5. **パレットインデックス＋Base64 圧縮**: 各アセットを `palette: string[]`（index 0 = `#00000000`）＋ `indicesBase64`（Uint8 または Uint16LE）＋ `skinMaskBase64` に圧縮し、クライアント／サーバー両対応の `src/lib/skin/catalog/v1.generated.ts` を生成する（`npm run skins:ingest` を 2 回実行して完全バイト一致する冪等性を保証）。

---

## 3. 決定論的 2〜3 種合成エンジン (`src/lib/skin/composer.ts`)

完全クライアントセーフ・副作用なし（`Math.random()` / `Date.now()` / Node API 一切禁止）。

### 3.1 不変カタログ＋Rendezvous Hashing（HRW）選択
- **不変性保証**: カタログは世代固定（`v1`）。スロット `slot ∈ {'head', 'body', 'legs'}` ごとに互換フィルタ済み候補 `asset` へ `score = fnv1a(`${address}|${slot}|${asset.id}`)` を計算し、最高スコアを選択する。
  - 剰余 `% N` を使わないため、将来特定アセット 1 件を論理削除しても非該当アドレスは 100% 不変。
- **2 種 / 3 種モード決定**: `fnv1a(`${address}|mode`) % 100 < 30` で **2 種合成（約 30%）**、それ以外で **3 種合成（約 70%）**。
  - **3 種合成**: `Head (+Hat)` × `Torso + Arms (+Jacket + Sleeves)` × `Legs (+Pants)`
  - **2 種合成**: `Head (+Hat)` × `Torso + Arms + Legs (+全ボディオーバーレイ)`
- **互換フィルタ（テイスト調和）**:
  - `element`（または同一 `saturationBand` / 隣接 `luminanceBand`）を優先スコア加算またはフィルタして、テイスト衝突（極端な明暗・彩度破綻）を防止する。
- **Base レシピのステージ独立性**:
  - `head` / `body` / `legs` のアセット ID 決定は **`address` のみ**で行い `stage` をシードに含めない（Stage 0→6 に進化しても「同一キャラが装備を進化させる」体験を維持）。

### 3.2 5 段階合成パイプライン
1. **輝度差分 `ΔL` 保存の肌色統一リカラー**: `targetSkinHex`（既存 `skinColor` または `Head` 基準肌色）に対し、`Body` / `Legs` の `skinMask` ピクセルのみ HSL/OKLab 色相・彩度を置換しつつ元ピクセルの明度差分 `ΔL` を保持。
2. **属性アクセント 12〜18% パレット調和**: ウォレット属性の `colors.secondary` / `colors.accent` を衣装アクセント帯へ 12〜18% ソフトブレンドし、2〜3 種ソースに統一感を与える。
3. **Base 層穴埋め＋Porter-Duff `source-over` オーバーレイ合成**:
   - Base 矩形（Head `(0,0,32,16)`、Torso `(16,16,24,16)`、Right Arm `(40,16,16,16)`、Left Arm `(32,48,16,16)`、Right Leg `(0,16,16,16)`、Left Leg `(16,48,16,16)`）内の欠損透過ピクセルを `alpha=255`（肌色または主色）で補完し、3D 穴あきをゼロにする。
   - Overlay 矩形は透過を保持して `source-over` で合成。
4. **パーツ境界の馴染ませ**:
   - 顎下・首元（Torso 上端 1px）へ 10% AO シャドウを適用。
   - 腰・ベルト境界（Torso 下端 `y=31` と Leg 上端 `y=20`）の輝度差が大きい場合、Torso 下端主色を Leg 最上段 1px へフェード馴染ませ。
5. **Stage 0〜6 段階解放**:
   - **Stage 0**: Base 6 面陰影のみ（全 Overlay をクリア）。
   - **Stage 1+ (`OVERLAY_UNLOCK.hair = 1`)**: 頭オーバーレイのうち髪／顔まわり領域を解放。
   - **Stage 2+ (`OVERLAY_UNLOCK.limbs = 2`)**: 四肢オーバーレイ 4 部位（Right/Left Sleeves, Right/Left Pants）を解放。
   - **Stage 4+ (`OVERLAY_UNLOCK.jacket = 4`)**: 胴オーバーレイ（Jacket / Armor / Cape）を解放。
   - **Stage 5+ (`OVERLAY_UNLOCK.hat = 5`)**: フル Hat / Headgear（バイザー・角・王冠・フード全面）を解放。
   - **Stage 6 (`ANCIENT_STAGE = 6`)**: 白金（`#ffffff` / `#fbbf24` / `#fef08a`）Angel パレット変換＋胸部金十字オーバーレイ装飾を適用（既存 3D 黄金翼＆頭上ヘイローと完全調和）。

---

## 4. 既存互換性・API・3D・UI 仕様

- **既存メタデータ 100% 互換 (`src/lib/skinGenerator.ts`)**:
  - `generateCharacterData(address, stage)` のメタデータ算出部（`className`, `element`, `personality`, `name`, `stats`, `story`, `skill`, `colors` および既存 RNG 消費順序）を一切変更せず保持。
  - `CharacterData` に任意フィールド `skinRecipe?: SkinRecipe` を追加。
  - `OVERLAY_UNLOCK = { hair: 1, limbs: 2, jacket: 4, hat: 5 } as const` に更新し、`computeFrontView` も Stage 1+ の Head/Hair Overlay 表示と整合させる。
- **64×64 PNG 配信 API (`GET /api/skin/[address]`)**:
  - `?stage=<0..6>` 指定時: `generateCharacterData(decoded, stage)` → `encodePng64x64` で 64×64 PNG 返却、`Cache-Control: public, max-age=31536000, immutable`。
  - `stage` 省略時: `getWalletReport(decoded)` で実ステージ取得 → PNG 返却、`Cache-Control: public, max-age=300`（`ReportError` は該当ステータス 400/503/502 JSON で返却）。
  - 不正アドレス・不正 `stage` パラメータは 400 JSON。
- **Three.js 3D 四肢オーバーレイ (`src/components/arena/VoxelAvatarBuilder.ts`)**:
  - Right Sleeve `(40,32)` / Left Sleeve `(48,48)` / Right Pants `(0,32)` / Left Pants `(0,48)` を `padding = 0.035` で構築し、Stage 2+ で表示。
  - 頭オーバーレイは Stage 1+ (`OVERLAY_UNLOCK.hair`)、ジャケットは Stage 4+ (`OVERLAY_UNLOCK.jacket`) で表示。
  - `overlayMaterial` に `polygonOffset: true, polygonOffsetFactor: -1` を適用して Z-fighting を防止し、全ジオメトリ・マテリアル・テクスチャを確実に `dispose()` する。
- **ステータスシート合成レシピ表示 (`src/components/AvatarDisplay.tsx`, `src/app/w/[address]/page.tsx`)**:
  - `skinRecipe` を受け取り、NEO-CRT 調のコンパクトなレシピ表示（例: `SYNTH v1 (3-PART): Cyber Blade × Void Archmage × Emerald Strider`）をカード内に表示。既存の 2D/3D 切替・ダウンロードボタン・レイアウトは非破壊。

---

## 5. 完了基準（Definition of Done）

- `npm run skins:seed` および `npm run skins:ingest` がエラー 0 で完了し、`npm run skins:ingest` 連続実行で `manifest.json`・`v1.generated.ts` が完全冪等である。
- `npx vitest run`（`pngCodec.test.ts`・`composer.test.ts`・既存全テスト）、`npx tsc --noEmit`、`npx eslint src`、`npm run build` がすべてエラー 0 で通過する。
- `nft/metadata.test.ts`、`battle.test.ts`、`skinGenerator.test.ts` の既存メタデータスナップショットが無変更で通過する。
- ブラウザ実機確認で `/w/demo:{newbie,degen,og,ancient}`（2D＋3D 側面/背面回転＋合成レシピ表示）、`/playground/demo:degen/demo:og`、`/playground/demo:og/demo:ancient`、`GET /api/skin/demo:degen?stage=4`（200 `image/png`）がコンソールエラー・WebGL エラー 0 で動作する。
