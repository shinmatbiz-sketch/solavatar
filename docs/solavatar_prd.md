# Solavatar PRD（プロダクト要求仕様書）

> 本書は既存実装 `D:\Dev\solavatar` を**ゼロから完全再現**するための仕様書である。
> 再現に必要な定数・閾値・係数は文章化せず実数値で記載する。
> 対になる実装プロンプトは [`solavatar_vibecoding_prompts.md`](./solavatar_vibecoding_prompts.md)。

- 版数: 1.0
- 作成日: 2026-07-21
- 対象リポジトリ: `solavatar`

---

## 1. 概要とプロダクトゴール

### 1.1 プロダクト定義

Solavatar は、Solana ウォレットアドレスを入力すると、そのアドレスのオンチェーン活動から**決定論的に**ピクセルアバターを生成・育成する Web アプリケーションである。

### 1.2 コアコンセプト

「ウォレットで育つピクセルアバター」。トランザクションを重ねるほどアバターが進化する。同じアドレスからは常に同じアバターが生まれる（決定論性）。

### 1.3 プロダクトゴール

| ゴール | 達成条件 |
|---|---|
| 自己表現 | アドレスの活動履歴が、ステータス・クラス・属性・ストーリーとして可視化される |
| 育成の実感 | 活動量に応じた 7 段階の進化と、100 点ごとの★（リミットブレイク）で成長が見える |
| 拡散 | `/w/[address]` ごとに OGP カードが動的生成され、X（Twitter）等でシェアできる |
| 所有 | 自分のアバターを Metaplex Core NFT としてミントし、成長後は同一 NFT を更新できる |

### 1.4 設計原則

1. **決定論性** — アドレスをシードとし、同一アドレス・同一ステージからは常に同一のアバターが生成される。乱数は外部状態に依存しない。
2. **サーバーは秘密鍵を持たない** — ミント・更新の署名はすべてクライアント側の Phantom が行う。
3. **API キーなしでも動く** — デモモード（`demo:*`）により、キー未設定でも全画面を確認できる。
4. **純関数を分離する** — 指標集計・スコアリング・フォーマット・アバター生成は副作用のない純関数として実装し、ユニットテストで検証する。

---

## 2. ターゲットとユースケース

### 2.1 ターゲットユーザー

- Solana のウォレットを日常的に使うユーザー（DeFi / NFT / ステーキング）
- 自分のオンチェーン履歴を「見える化」して楽しみたい層
- SNS でウォレットの実績をシェアしたい層

### 2.2 主要ユースケース

| ID | ユースケース | フロー |
|---|---|---|
| UC-1 | 自分のアドレスを診断する | トップでアドレス入力 → `/w/[address]` でレポート閲覧 |
| UC-2 | 他人のアドレスを覗く | URL 直打ち、またはシェアされたリンクから閲覧 |
| UC-3 | 結果をシェアする | レポート下部のシェアボタンから X に投稿。OGP カードが展開される |
| UC-4 | アバターを NFT にする | Phantom を接続 → 自分のアドレスのページでミント |
| UC-5 | 成長した NFT を更新する | 活動を重ねた後、ミント済み NFT の名前・属性をオンチェーンで更新 |
| UC-6 | API キーなしで試す | `/w/demo:degen` 等のデモアドレスにアクセス |

---

## 3. 用語定義

| 用語 | 定義 |
|---|---|
| **指標（Metrics）** | オンチェーン履歴から集計した生の数値。トランザクション数、スワップ数、NFT取引数、ステーク数、ウォレット年齢、ユニークプログラム数など |
| **ステータス（Stats）** | 指標から算出した 5 つの能力値（ちから / みりょく / たいりょく / ちえ / こうきしん）と、レベル・ステージ・レア度 |
| **ステージ（Stage）** | 総合スコアに応じた 7 段階の進化段階（0〜6） |
| **★（リミットブレイク）** | 各ステータスが 100 点を超えるごとに 1 個獲得する星。上限なし |
| **レア度（Rarity）** | ★の合計数で決まる 4 段階のランク |
| **デモアドレス** | `demo:` から始まる擬似アドレス。API キーなしで固定のダミーデータを返す |
| **キャラクターデータ** | アドレスとステージから決定論的に生成される、名前・クラス・属性・性格・スキル・ストーリー・配色・スキンピクセルの集合 |

---

## 4. 機能要件

### FR-1: アドレス入力とバリデーション

**FR-1.1** トップページ `/` にアドレス入力フォームを表示する。送信すると `/w/[address]` に遷移する。

**FR-1.2** Solana アドレスの形式検証には以下の正規表現を用いる。Base58 のため `0` `O` `I` `l` を含まない。

```
/^[1-9A-HJ-NP-Za-km-z]{32,44}$/
```

**FR-1.3** 形式が不正な場合、HTTP 400 相当のエラーとして「Solanaアドレスの形式が正しくありません」を表示する。ただしデモアドレス（`demo:` 接頭辞）はこの検証をバイパスする。

**FR-1.4** 開発環境（`NODE_ENV === 'development'`）でのみ、トップページにデモアドレスへのカードリンク一覧を表示する。本番環境では非表示。

---

### FR-2: オンチェーン指標の収集

**FR-2.1 トランザクション履歴の取得**

Helius Enhanced Transactions API を使用する。

- エンドポイント: `https://api.helius.xyz/v0/addresses/{address}/transactions`
- ページあたり 100 件、最大 5 ページ（= 最大 500 件のサンプル）
- ページングは最終要素の `signature` を `before` に渡す
- `next: { revalidate: 300 }`（5分キャッシュ）、タイムアウト 10,000ms
- レスポンスが 100 件未満になった時点で打ち切る

正規化後の型 `TxRecord`:

| フィールド | 型 | 備考 |
|---|---|---|
| `signature` | `string` | |
| `timestamp` | `number` | Unix 秒 |
| `type` | `string` | 未指定時は `'UNKNOWN'` |
| `source` | `string` | 未指定時は `'UNKNOWN'` |
| `fee` | `number` | lamports。未指定時は `0` |
| `programIds` | `string[]` | `instructions[].programId` から抽出、falsy を除外 |

**FR-2.2 総トランザクション数の取得**

Enhanced API のサンプルだけでは総数が分からないため、安価な JSON-RPC `getSignaturesForAddress` で別途カウントする。

- エンドポイント: `https://mainnet.helius-rpc.com/?api-key={key}`（POST, JSON-RPC 2.0）
- ページあたり 1,000 件、最大 25 ページ（= 最大 25,000 件）
- 上限に達した場合 `capped: true` を返し、UI 上は総数の末尾に `+` を付けて下限値であることを示す
- 最後に見たシグネチャの `blockTime` を `oldestBlockTime` として保持する

**FR-2.3 指標の集計（純関数）**

`aggregateMetrics(txs: TxRecord[], now: Date): WalletMetrics`

| 指標 | 算出方法 |
|---|---|
| `txCount` | `txs.length` |
| `swapCount` | `type === 'SWAP'` の件数 |
| `nftTradeCount` | `type.includes('NFT')` の件数 |
| `stakeCount` | `type.includes('STAKE')` の件数 |
| `firstTxTimestamp` | 最小の `timestamp`。0 件なら `null` |
| `walletAgeDays` | `floor((now - firstTxTimestamp * 1000) / 86400000)`。0 件なら `0` |
| `uniquePrograms` | 全 `programIds` のユニーク数 |
| `activeDays` | ISO 文字列の先頭 10 文字（`YYYY-MM-DD`, UTC）のユニーク数 |
| `byType` | `type` ごとの件数マップ |
| `bySource` | `source` ごとの件数マップ |
| `monthly` | `YYYY-MM`（UTC）ごとの件数。月の昇順ソート |

**FR-2.4 サンプルの外挿（純関数）**

`scaleMetrics(sample, totalTxCount, oldestBlockTime, now): WalletMetrics`

サンプル（最大 500 件）を全履歴サイズに引き伸ばす。

- `ratio = totalTxCount / sample.txCount`
- **比例スケールする**: `swapCount`, `nftTradeCount`, `stakeCount`, `byType`, `bySource`（それぞれ `Math.round(n * ratio)`）
- **スケールしない（サンプル下限のまま）**: `uniquePrograms`, `activeDays`, `monthly` — 多様性系の指標は外挿すると意味を失うため
- `oldestBlockTime` がサンプルの `firstTxTimestamp` より古い場合、そちらを採用して `walletAgeDays` を再計算する
- `totalTxCount <= sample.txCount` の場合はスケールせず、`oldestBlockTime` の反映のみ行う

**FR-2.5 月次系列の構築（純関数）**

`buildMonthlySeries(monthly, now, n)` — 疎な月次バケットを、`now` の月で終わる連続 n ヶ月（UTC）に展開し、欠損月を 0 で埋める。UI では n=12 を使用。

---

### FR-3: スコアリング

**FR-3.1 対数スコア**

すべてのステータスは以下の対数関数で算出する。上限を設けない設計により、少額活動は速く伸び、クジラは伸び続ける。

```
logScore(x, k) = Math.round(k * Math.log1p(x))
```

**FR-3.2 ステータスの係数**

| ステータス | 表示名 | 入力指標 | 係数 k |
|---|---|---|---|
| `strength` | ちから | `swapCount` | **14** |
| `charm` | みりょく | `nftTradeCount` | **16** |
| `vitality` | たいりょく | `stakeCount` | **22** |
| `wisdom` | ちえ | `walletAgeDays` | **13** |
| `curiosity` | こうきしん | `uniquePrograms` | **20** |

100 点が旧 4 段階設計における ×1 飽和点に相当する（例: k=14 なら約 1,265 スワップ）。以降は活動量が ×10 になるごとに約 +2.3k。

**FR-3.3 レベル**

```
level = Math.min(999, Math.floor(Math.sqrt(txCount)))
```

**FR-3.4 総合スコア**

```
total = Math.round((strength + charm + vitality + wisdom + curiosity) / 5)
```

現実的な最大値は約 230。

**FR-3.5 進化ステージ**

閾値配列 `[5, 50, 110, 135, 160, 185]` に対し、`total` が各閾値以上であるものの個数がステージ番号となる（0〜6）。

| Stage | `stageName` | 日本語ラベル | 到達 `total` | スキンマスク |
|---|---|---|---|---|
| 0 | `novice` | 初心者 | 0〜4 | EGG |
| 1 | `expert` | 専門家 | 5〜49 | HATCHLING |
| 2 | `master` | 師範 | 50〜109 | ADULT |
| 3 | `hyper` | 超越者 | 110〜134 | HYPER |
| 4 | `legend` | 伝説 | 135〜159 | LEGEND |
| 5 | `mythic` | 神話 | 160〜184 | MYTHIC |
| 6 | `ancient` | 古代神話 | 185〜 | ANCIENT |

Stage 2（adult, total=50）が旧デザインの最終形（×1）に相当し、以降は概ね ×10 の活動量ごとに 1 段階上がる。Stage 6 は約 ×100,000。

**FR-3.6 ★（リミットブレイク）とレア度**

各ステータスについて `Math.floor(値 / 100)` の★を獲得し、5 ステータス分を合計する。

| ★合計 | `rarity` | `rarityLabel` |
|---|---|---|
| 4 以上 | `legend` | レジェンド |
| 2〜3 | `epic` | エピック |
| 1 | `rare` | レア |
| 0 | `common` | コモン |

**FR-3.7 主要ステータス**

5 ステータスのうち最大値のキーを `primaryStat` とする。同値の場合は `strength → charm → vitality → wisdom → curiosity` の順で先勝ち。

---

### FR-4: 決定論的アバター生成

**FR-4.1 乱数**

- ハッシュ: FNV-1a 32bit（初期値 `0x811c9dc5`、乗数 `0x01000193`、`Math.imul` 使用、最後に `>>> 0`）
- PRNG: mulberry32（増分 `0x6d2b79f5`）
- シード: `fnv1a(address)`

同一アドレスからは常に同一の乱数列が得られること。

**FR-4.2 キャラクター属性の決定**

`generateCharacterData(address, stage)` は以下を順に乱数消費して決定する（**呼び出し順が決定論性を左右するため厳守**）。

1. `className` ← `['Warrior', 'Mage', 'Hacker', 'Ranger', 'Cyborg']`
2. `element` ← `['Cyber', 'Void', 'Inferno', 'Solana', 'Glitch']`
3. `personality` ← `['Brave', 'Calm', 'Sneaky', 'Glitched', 'Divine']`
4. `stats.hp` / `atk` / `def` / `spd` ← 各 `Math.floor(rand() * 40) + 60`（60〜99）
5. 肌色 ← `['#ffdbac', '#f1c27d', '#e0ac69', '#c68642', '#cbd5e1']`
6. 髪色 ← `['#090d16', '#2d1b09', '#f39c12', '#7f8c8d', '#d35400', '#2ecc71', '#9b59b6', '#ffffff']`
7. 瞳色 ← `[palette.secondary, palette.accent, '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#ec4899']`

**FR-4.3 名前の規則**

- 通常: `Sol{className}-{address.slice(0,3)}{address.slice(-3)}`
- Stage 6: `ArkAngel-{address.slice(0,3)}{address.slice(-3)}`

**FR-4.4 Stage 6（古代神話）の特例**

Stage 6 では乱数結果を上書きし、以下を固定する。

| 項目 | 値 |
|---|---|
| `element` | `'Angel (古代神話)'` |
| `personality` | `'Divine (神聖)'` |
| `stats` 全項目 | `99` |
| `skill` | `'ジャスティス・ゴールド・ヘイロー'` |
| `story` | `'オンチェーンの究極進化。神聖なる光の加護を受け、全ネットワークを照らす超越守護者。'` |
| 配色 | primary `#ffffff` / secondary `#fbbf24` / accent `#fef08a` |
| 肌色 | `#ffdbac` |
| 髪色 | `#ffffff` |
| 瞳色 | `#fbbf24` |
| 装飾 | 天使の翼、金色ドット |

**FR-4.5 属性ごとの配色テーブル**

| element | primary | secondary | accent |
|---|---|---|---|
| Cyber | `#1e293b` | `#06b6d4` | `#22c55e` |
| Void | `#1e1b4b` | `#8b5cf6` | `#ec4899` |
| Inferno | `#450a0a` | `#ea580c` | `#eab308` |
| Solana | `#064e3b` | `#14f195` | `#9945ff` |
| Glitch | `#111111` | `#f43f5e` | `#ffffff` |

**FR-4.6 スキル・ストーリーのマッピング**

`className × element` の 5×5 = 25 通りについて、必殺技名（`SKILLS`）と背景ストーリー（`STORIES`）を静的テーブルで定義する。未定義の組み合わせは `'謎の呪文'` / `'謎に包まれたブロックチェーンの住人。'` にフォールバックする。

**FR-4.7 スキンピクセル**

標準 Minecraft スキン形式（64×64、RGBA フラット配列 = 16,384 要素）を生成する。頭・胴・腕・脚のボックスを描画し、ステージに応じて帽子レイヤー・ジャケットレイヤー・翼を追加する。

**FR-4.8 モンスタードット絵**

OGP カードおよび 404 画面用に、別系統のモンスター型ドット絵 SVG を生成する（`character.ts`）。

---

### FR-5: レポート画面 `/w/[address]`

**FR-5.1 レンダリング方式**

Server Component として実装する。`getWalletReport` と `getTokenPortfolio` を `Promise.all` で並行取得する。

**FR-5.2 エラー処理の要件**

エラー時は**例外を throw せず** `ErrorScreen` をレンダリングして返す。本番ビルドでは Server Component の例外メッセージがクライアント到達前に秘匿されるため、throw するとメッセージが失われる。

**FR-5.3 レイアウト（Bento Grid）**

```
lg 以上: grid-cols-[340px_1fr]
├─ 左カラム（sticky, top = nav高 + 1.5rem）
│   ├─ AvatarDisplay（Canvas アニメーション）
│   └─ MintButton
└─ 右カラム
    ├─ Chronicle Card
    │   ├─ ヘッダー: Lv / 名前 / 属性バッジ / レア度バッジ
    │   ├─ ステータスバー ×5 ＋ レーダーチャート
    │   ├─ SPECIAL SKILL
    │   ├─ BIOGRAPHY & DESTINY
    │   └─ フッター: CLASS / SEED HASH
    └─ md 以上: grid-cols-2
        ├─ かつどうきろく（12ヶ月棒グラフ）
        ├─ かつどうのなかみ（種別 Top5 バー）
        └─ TokenList（2カラムぶち抜き）
```

**FR-5.4 ステータスバーの表示順とラベル**

診断画面では RPG 的な英字ラベルを併記する。

| 順 | key | 英字 | 日本語表記 | バー色 |
|---|---|---|---|---|
| 1 | `vitality` | HP | たいりょく (vitality) | secondary |
| 2 | `strength` | ATK | きんりょく (strength) | accent |
| 3 | `charm` | CHA | みりょく (charm) | accent |
| 4 | `wisdom` | DEF | かしこさ (wisdom) | ink (`#eef1ff`) |
| 5 | `curiosity` | SPD | こうきしん (curiosity) | secondary |

バー幅は `Math.min(100, 値)` パーセント。値が 100 を超える分は★で表現する。★は `'★'.repeat(Math.floor(値 / 100))` を accent 色で値の左に表示し、`title` 属性に `{n}★ (100ポイント毎)` を設定する。

> **注意**: レーダーチャート用ラベル（`STAT_AXES`）は「ちから / みりょく / たいりょく / ちえ / こうきしん」であり、上表の診断画面ラベルとは意図的に異なる。

**FR-5.5 活動種別の日本語ラベル**

| type | ラベル | type | ラベル |
|---|---|---|---|
| `SWAP` | スワップ | `TOKEN_MINT` | トークン発行 |
| `TRANSFER` | 送金 | `COMPRESSED_NFT_MINT` | 圧縮NFTミント |
| `NFT_SALE` | NFT売買 | `NFT_CANCEL_LISTING` | NFT出品取消 |
| `NFT_MINT` | NFTミント | `BURN` | バーン |
| `NFT_LISTING` | NFT出品 | `CREATE` | アカウント作成 |
| `NFT_BID` | NFT入札 | `UNKNOWN` | その他 |
| `STAKE_DELEGATE` | ステーキング | | |

未定義の type は生の値をそのまま表示する。件数上位 5 種のみ表示し、バー幅は最大件数に対する比率。

**FR-5.6 デモバッジ**

デモアドレスの場合、画面右上に「デモ: {label}」のアンバー色バッジを表示する。

---

### FR-6: トークンポートフォリオ

**FR-6.1 残高取得**

Helius DAS API `getAssetsByOwner` を使用する。

```json
{
  "ownerAddress": "<address>",
  "page": 1,
  "limit": 200,
  "options": {
    "showFungible": true,
    "showNativeBalance": true,
    "showZeroBalance": false
  }
}
```

キャッシュ `revalidate: 120`。

**FR-6.2 正規化**

- ネイティブ SOL は `mint: 'native'`、`amount = lamports / 1e9`、シンボル `SOL`、名前 `Solana` として先頭に追加する（lamports > 0 の場合のみ）
- `interface` が `FungibleToken` または `FungibleAsset` のもののみ採用する
- `balance <= 0` は除外する
- `amount = balance / 10 ** decimals`
- USD 評価額の降順でソートする（`valueUsd` が `null` のものは `-1` として最後尾）

**FR-6.3 表示件数と 4h 変動の取得**

- 表示上限: **12 件**
- 価格情報がある銘柄について 4 時間の価格変動率を付与する
- **Birdeye 経路（`BIRDEYE_API_KEY` あり）**: `POST https://public-api.birdeye.so/defi/price_volume/multi` に最大 50 mint を 1 リクエストでまとめて送る（`type: '4h'`, ヘッダ `X-API-KEY`, `x-chain: solana`）
- **GeckoTerminal 経路（フォールバック）**: レート制限が厳しいため**逐次実行**し、**上位 4 銘柄のみ**に限定する
- DAS の `'native'` は価格 API 向けに wSOL mint `So11111111111111111111111111111111111111112` へ読み替える

**FR-6.4 GeckoTerminal のプール選定**

デフォルトの並び順は、捏造された流動性を持つ新規詐欺プールや、対象 mint が quote 側にあるプール（OHLCV が別トークンを追ってしまう）を上位に出すことがある。以下の順で順位付けする。

1. プール作成から **3 日以上**経過しているものを優先（該当ゼロなら全候補を使う）
2. 信頼できる対向トークン（USDC `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` / USDT `Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB` / wSOL）を持つものを優先
3. 24h 出来高の降順

選定時に対象 mint が base 側か quote 側かを記録し、OHLCV 取得時の `token` パラメータに渡す。

**FR-6.5 4h 変動率の算出**

時間足 OHLCV を 6 本取得し（`aggregate=1&limit=6`）、タイムスタンプ降順にソートしたうえで、最新の終値と 4 本前の終値から算出する。

```
change4hPct = ((latest.close - base.close) / base.close) * 100
```

5 本未満、非有限値、`base <= 0` の場合は `null` を返す。

**FR-6.6 キャッシュ戦略**

| 対象 | TTL | 実装 |
|---|---|---|
| プール選定結果 | 24 時間 | モジュールスコープ Map |
| 4h 変動率 | 10 分 | モジュールスコープ Map（**`null` はキャッシュしない** — レート制限由来の失敗は次回再試行させる） |
| USD/JPY レート | 1 時間 | `next: { revalidate: 3600 }` |

**FR-6.7 為替**

`https://api.frankfurter.app/latest?from=USD&to=JPY`（ECB ベース、無料・キー不要）。失敗時は `null` を返し、表示は USD にフォールバックする。

**FR-6.8 表示フォーマット**

数量 `formatAmount(n)`:

| 条件 | 書式 |
|---|---|
| n ≥ 1,000,000 | compact 記法、小数 2 桁まで |
| n ≥ 1,000 | 小数なし、桁区切り |
| n ≥ 1 | 小数 4 桁まで |
| n < 1 | 有効数字 4 桁 |

金額 `formatValue(valueUsd, usdJpy)`:

- `valueUsd` が `null` → `'—'`
- `usdJpy` が `null` → USD 表示（1 未満は有効数字 3 桁、それ以外は小数 2 桁固定）
- それ以外 → `¥` 表示。1 未満は有効数字 3 桁、1,000 以上は小数なし、100 以上は小数 1 桁、それ未満は小数 2 桁

**FR-6.9 エラー時の挙動**

トークン取得の失敗はページ全体のエラーにしない。`{ holdings: [], usdJpy: null, error: メッセージ }` を返し、TokenList 内でエラー表示する。

---

### FR-7: OGP とシェア

**FR-7.1** `/w/[address]/opengraph-image.tsx` で、モンスター型ドット絵を用いた OGP カードを動的生成する。

**FR-7.2** ページタイトルは `Solavatar — {短縮アドレス} のアバター`、説明文は `{短縮アドレス} のオンチェーン活動から生まれたピクセルアバター`。

**FR-7.3** アドレス短縮は 12 文字を超える場合のみ `{先頭4}…{末尾4}` とする。

**FR-7.4** シェア文言:

```
ぼくのSolanaウォレットは Lv.{level} [{rarityLabel}] {stageLabel} だった！ #Solavatar
```

---

### FR-8: NFT ミントと更新

**FR-8.1 前提**

- 規格: **Metaplex Core**（`@metaplex-foundation/mpl-core`）
- SDK: Umi（`@metaplex-foundation/umi` + `umi-bundle-defaults`）
- ウォレット: Phantom。署名はすべてクライアント側。**サーバーは秘密鍵を保持しない**
- 既定クラスタ: devnet

**FR-8.2 メタデータ生成 `/api/nft/[address]`**

`buildNftMetadata(report, origin)` が返す JSON:

```json
{
  "name": "<charData.name>",
  "symbol": "SOLAV",
  "description": "Solavatar — Solanaウォレット <address> のオンチェーン活動から生まれたピクセルアバター。ステージ: <日本語ステージ名> / レア度: <レア度ラベル>",
  "image": "<origin>/api/nft/<address>/image",
  "external_url": "<origin>/w/<address>",
  "attributes": [
    { "trait_type": "Level",   "value": "<number>" },
    { "trait_type": "Stage",   "value": "<stageName>" },
    { "trait_type": "Rarity",  "value": "<rarity>" },
    { "trait_type": "Class",   "value": "<className>" },
    { "trait_type": "Element", "value": "<element>" },
    { "trait_type": "STR",     "value": "<number>" },
    { "trait_type": "CHA",     "value": "<number>" },
    { "trait_type": "VIT",     "value": "<number>" },
    { "trait_type": "WIS",     "value": "<number>" },
    { "trait_type": "CUR",     "value": "<number>" }
  ]
}
```

`Cache-Control: public, max-age=300`。アドレスは `encodeURIComponent` で URL エンコードする。

**FR-8.3 ミント処理**

1. `{origin}/api/nft/{address}` を `cache: 'no-store'` で取得する（**NFT が指すのと同じ JSON を単一の情報源とする**）
2. Umi を構築し、Phantom プロバイダを `createSignerFromWalletAdapter` でアイデンティティに設定する
3. **プリフライト残高チェック**: 残高が **5,000,000 lamports（0.005 SOL）未満**なら送信前にエラーを投げる
4. `generateSigner` で新規アセットを作り、`create` で `name` / `uri` / Attributes プラグインを設定して `sendAndConfirm`
5. 署名を base58 デシリアライズして返す

**FR-8.4 更新処理**

1. メタデータを再取得する
2. **プリフライト残高チェック**: **1,000,000 lamports（0.001 SOL）未満**ならエラー
3. `fetchAsset` で現アセットを取得
4. `update`（`name` と `uri`）＋ `updatePlugin`（Attributes 差し替え）を 1 トランザクションにまとめて署名 1 回で完了させる
5. `uri` も更新することで、localhost でミントした NFT をデプロイ後に修復できる

接続ウォレットがアセットの update authority（= ミントした本人）である必要がある。

**FR-8.5 ミント済み判定**

`fetchAssetsByOwner`（GPA ベースのオーナースキャン、DAS 不要）で接続ウォレットの保有アセットを走査し、`uri` が `/api/nft/{encodeURIComponent(address)}` で終わるものを探す。オリジン（localhost / 本番 URL）に依存せず判定できること。スキャンに失敗した場合はミント可能状態として扱う。

**FR-8.6 UI 状態遷移**

| 状態 | 表示 |
|---|---|
| デモページ | コンポーネント自体を描画しない |
| 未接続 | 「🔑 右上の「CONNECT」からウォレットを挿すと、ミント状態を確認できます」 |
| 接続済み・所有者でない | 「このアバターの持ち主のウォレットを接続するとミントできます（自分のアバターのみミント可能）。」 |
| 所有者・判定中 | 「ミント状況を確認中…」 |
| 所有者・未ミント | 「⚡ このアバターをNFTにミント」ボタン |
| 所有者・ミント済み | Explorer リンク ＋「🔄 NFTを最新ステータスに更新」ボタン |
| 処理中 | 「⏳ ミント中…（Phantomで承認してください）」等、ボタンを disabled |
| mainnet-beta | 「⚠ メインネットです。ミントには実費（約0.004 SOL + 手数料）がかかります。」の警告を常時表示 |

**FR-8.7 エラーメッセージの翻訳**

生のチェーンエラーをユーザー向けに変換する。

| 生メッセージの部分一致 | 表示 |
|---|---|
| `no record of a prior credit` | `SOL残高がありません（クラスタ: {cluster}）。ウォレットに入金してください。` |
| `User rejected` | `Phantomで承認がキャンセルされました。` |
| `blockhash` | `時間切れです。もう一度お試しください。` |
| その他 | 生メッセージをそのまま表示 |

**FR-8.8 Explorer リンク**

```
https://explorer.solana.com/address/{address}?cluster={SOLANA_CLUSTER}
```

---

### FR-9: デモモード

**FR-9.1** `demo:` 接頭辞のアドレスは API キーなしで固定データを返す。

**FR-9.2 デモプロファイル**

履歴生成型（`DEMO_PROFILES`）— 重み付き抽選でトランザクション履歴を合成する:

| アドレス | ラベル | txCount | ageDays |
|---|---|---|---|
| `demo:newbie` | はじめたばかりのウォレット | 18 | 21 |
| `demo:degen` | DeFi・NFTを駆け回るデゲン | 420 | 400 |
| `demo:og` | 2021年からの古参ホルダー | 160 | 1700 |

指標直接指定型（`DEMO_METRIC_PROFILES`）— 数億件の履歴配列は実体化できないため指標を直接与える:

| アドレス | ラベル | txCount | 到達ステージ |
|---|---|---|---|
| `demo:ancient` | いにしえより在りし超クジラ | 250,000,000 | Stage 6（total ≈ 226） |

**FR-9.3 履歴合成の決定論性**

- 固定の「現在」アンカー: `2026-07-01T00:00:00Z`
- シード: `[...address].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)`
- 各トランザクションの時刻: `ANCHOR - floor(rand()^1.6 * ageDays * 86400)` — 指数 1.6 により現在寄りに密になる
- 最古のトランザクションはプロファイルの `ageDays` にピン留めしてウォレット年齢を安定させる
- 結果は timestamp の降順にソートする

**FR-9.4 デモ用トークン残高と為替**

デモアドレスごとに固定の保有トークンを返す。USD/JPY は固定値 **155.2** を用いる。

---

### FR-10: エラー処理と 404

**FR-10.1 エラーの種類とステータス**

| 状況 | HTTP | メッセージ |
|---|---|---|
| アドレス形式不正 | 400 | Solanaアドレスの形式が正しくありません |
| `HELIUS_API_KEY` 未設定 | 503 | HELIUS_API_KEY が未設定です。デモモード（demo:degen など）をお試しください。 |
| オンチェーン取得失敗 | 502 | オンチェーンデータの取得に失敗しました: {詳細} |
| その他 | 500 | 不明なエラーが発生しました |

**FR-10.2** 404 ページとエラー画面は共通の `ErrorScreen`（ピクセルフレーム意匠、モンスタードット絵入り）を用いる。

**FR-10.3** `error.tsx`（ルートセグメント）と `global-error.tsx` を配置する。

---

## 5. 非機能要件

### NFR-1: セキュリティ

- **NFR-1.1** `HELIUS_API_KEY` および `BIRDEYE_API_KEY` はサーバー専用。`NEXT_PUBLIC_` を付けてはならない
- **NFR-1.2** サーバーは秘密鍵・シードフレーズを一切保持しない。すべての署名は Phantom による
- **NFR-1.3** ミント・更新のトランザクション構築はクライアント側で行う

### NFR-2: パフォーマンスとレート制限

- **NFR-2.1** 全 fetch にタイムアウト 10,000ms（`AbortSignal.timeout`）を設定する
- **NFR-2.2** Helius Enhanced Transactions は 5 分キャッシュ、DAS は 2 分キャッシュ
- **NFR-2.3** GeckoTerminal はレート制限が厳しいため、並列バーストを避け逐次実行し、上位 4 銘柄に限定する
- **NFR-2.4** 外部 API の失敗は原則 `null` を返して機能縮退させ、ページ全体を落とさない（Helius のトランザクション履歴のみ例外で 502 とする）

### NFR-3: 決定論性

- **NFR-3.1** 同一アドレス・同一ステージからは常に同一のアバター（名前・クラス・属性・配色・スキンピクセル）が生成されること
- **NFR-3.2** デモページは実行時刻に依存せず安定した結果を返すこと
- **NFR-3.3** スナップショットテストで決定論性を担保すること

### NFR-4: 保守性

- **NFR-4.1** ビジネスロジックは副作用のない純関数として `src/lib/` に置き、UI から分離する
- **NFR-4.2** ファイルが肥大化した場合はサブモジュール（`lib/skin/`, `lib/nft/`）に分割する
- **NFR-4.3** TypeScript strict モード。`tsc --noEmit` がエラーなしで通ること

### NFR-5: アクセシビリティと表示

- **NFR-5.1** レスポンシブ対応。lg 未満では単一カラム、モバイルではボトムナビゲーションを表示する
- **NFR-5.2** UI コピーは日本語（ひらがな寄りのゲーム調）

---

## 6. データモデル

```ts
/** Helius Enhanced Transactions API から正規化したトランザクション */
export interface TxRecord {
  signature: string;
  timestamp: number;        // Unix 秒
  type: string;             // "SWAP" | "NFT_SALE" | "TRANSFER" | "STAKE_DELEGATE" ...
  source: string;           // "JUPITER" | "MAGIC_EDEN" | "SYSTEM_PROGRAM" ...
  fee: number;              // lamports
  programIds: string[];
}

export interface WalletMetrics {
  txCount: number;
  swapCount: number;
  nftTradeCount: number;
  stakeCount: number;
  firstTxTimestamp: number | null;
  walletAgeDays: number;
  uniquePrograms: number;
  activeDays: number;                            // UTC 日単位のユニーク数
  byType: Record<string, number>;
  bySource: Record<string, number>;
  monthly: { month: string; count: number }[];   // "YYYY-MM" 昇順
}

export type StageName =
  | 'novice' | 'expert' | 'master' | 'hyper' | 'legend' | 'mythic' | 'ancient';
export type Stage = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type Rarity = 'common' | 'rare' | 'epic' | 'legend';

/** 上限なしの生対数スコア。100 ≒ 旧4段階設計の ×1 飽和点、+100 ごとに★1個 */
export interface WalletStats {
  level: number;
  strength: number;    // ちから — DeFi/スワップ
  charm: number;       // みりょく — NFT
  vitality: number;    // たいりょく — ステーキング
  wisdom: number;      // ちえ — ウォレット年齢
  curiosity: number;   // こうきしん — プログラム多様性
  total: number;       // 5ステータスの平均（現実的最大 ≈ 230）
  stage: Stage;
  stageName: StageName;
  rarity: Rarity;
  rarityLabel: string;
  primaryStat: 'strength' | 'charm' | 'vitality' | 'wisdom' | 'curiosity';
}

export interface WalletReport {
  address: string;
  demoLabel: string | null;
  metrics: WalletMetrics;
  stats: WalletStats;
  /** シグネチャのページ上限に達した場合 true（txCount は下限値） */
  txCountIsLowerBound: boolean;
}

export interface TokenHolding {
  mint: string;                  // SOL 本体は 'native'
  symbol: string;
  name: string;
  amount: number;                // UI 数量（balance / 10^decimals）
  priceUsd: number | null;
  valueUsd: number | null;
  logo: string | null;
  change4hPct: number | null;    // 直近4時間の変動率（%）
}

export interface TokenPortfolio {
  holdings: TokenHolding[];
  usdJpy: number | null;
  error: string | null;
}

export interface CharacterData {
  address: string;
  name: string;
  className: string;
  element: string;
  personality: string;
  stats: { hp: number; atk: number; def: number; spd: number };
  skill: string;
  story: string;
  colors: {
    primary: string; secondary: string; accent: string;
    hair: string; skin: string; eye: string;
  };
  skinPixels: number[];          // 64 * 64 * 4 = 16384
}
```

---

## 7. 外部 API 仕様

| API | 用途 | 認証 | エンドポイント | キャッシュ |
|---|---|---|---|---|
| Helius Enhanced Transactions | トランザクション履歴 | `api-key` クエリ | `GET https://api.helius.xyz/v0/addresses/{addr}/transactions` | 300s |
| Helius JSON-RPC | シグネチャ数カウント | `api-key` クエリ | `POST https://mainnet.helius-rpc.com/` → `getSignaturesForAddress` | なし |
| Helius DAS | トークン残高 | `api-key` クエリ | `POST https://mainnet.helius-rpc.com/` → `getAssetsByOwner` | 120s |
| Birdeye | 4h 変動（一括） | `X-API-KEY` ヘッダ | `POST https://public-api.birdeye.so/defi/price_volume/multi` | 300s |
| GeckoTerminal | 4h 変動（フォールバック） | 不要 | `GET /networks/solana/tokens/{mint}/pools`<br>`GET /networks/solana/pools/{pool}/ohlcv/hour` | 3600s / 300s |
| Frankfurter | USD/JPY 為替 | 不要 | `GET https://api.frankfurter.app/latest?from=USD&to=JPY` | 3600s |
| Solana RPC | ミント・更新・アセット走査 | 不要（公開 RPC） | `NEXT_PUBLIC_SOLANA_RPC_URL`（既定 devnet） | — |

**フォールバック方針**: Birdeye キーがあれば Birdeye、なければ GeckoTerminal。いずれも失敗した場合は `change4hPct: null` として変動率を非表示にする。

---

## 8. 画面仕様とデザインシステム

### 8.1 デザインコンセプト: NEO-CRT ARCADE

レトロなアーケード筐体を現代的に再解釈した意匠。CRT 走査線、ピクセルフレーム、ドット星空背景を全画面に敷く。

### 8.2 カラートークン（CSS 変数）

```css
:root {
  --bg:         #0b0e1d;   /* ベース背景 */
  --surface:    #141830;   /* パネル */
  --surface-2:  #1b2140;   /* ネストパネル */
  --line:       #2b3157;   /* 境界線 */
  --ink:        #eef1ff;   /* 本文 */
  --muted:      #98a1cb;   /* 補助テキスト */
  --accent:     #62e6a8;   /* アクセント（緑） */
  --accent-dim: #2f7a5c;   /* アクセント暗 */
  --amber:      #ffc46b;   /* 注意・デモバッジ */
  --danger:     #ff7d92;   /* エラー */
  --nav-h:        72px;
  --bottom-nav-h: 60px;
}
```

### 8.3 タイポグラフィ

```css
--font-pixel:  "DotGothic16", "MS Gothic", monospace;   /* 本文 */
--font-arcade: "Press Start 2P", "DotGothic16", "MS Gothic", monospace;  /* 見出し・ラベル */
```

### 8.4 背景

3 段階の密度で 1px のドットを敷き詰めたピクセル星空。

```css
background-image:
  radial-gradient(rgba(238, 241, 255, 0.14) 1px, transparent 1.5px),
  radial-gradient(rgba(98, 230, 168, 0.10) 1px, transparent 1.5px),
  radial-gradient(rgba(238, 241, 255, 0.06) 1px, transparent 1.5px);
background-size:     260px 260px, 380px 380px, 150px 150px;
background-position: 0 0, 90px 130px, 50px 70px;
```

### 8.5 CRT オーバーレイ

`body::before` に `position: fixed; inset: 0; pointer-events: none; z-index: 50` で走査線とビネットを重ねる。ナビゲーションを含む UI 全体が「CRT の内側」に見えるよう、常に最前面に置く。

```css
background:
  repeating-linear-gradient(0deg,
    rgba(0,0,0,0.14) 0px, rgba(0,0,0,0.14) 1px,
    transparent 1px, transparent 3px),
  radial-gradient(ellipse at center, transparent 55%, rgba(4,6,16,0.55) 100%);
```

### 8.6 z-index マップ

| z-index | 対象 |
|---|---|
| 50 | CRT 走査線オーバーレイ（`pointer-events: none`） |
| 40 | Navbar / BottomNav / ウォレットドロップダウン / 将来のモーダル |
| 0+ | ページコンテンツ |

### 8.7 主要コンポーネントクラス

| クラス | 用途 |
|---|---|
| `.pixel-frame` | 3px 境界＋多重ボックスシャドウのごついピクセル枠、`image-rendering: pixelated` |
| `.pixel-frame--accent` | アクセント色の枠＋グロー |
| `.pixel-glass-card` | 半透明ガラス調のカード（Bento Grid の基本単位） |
| `.pet-screen` | アバター表示領域。緑の LCD 風グロー |
| `.pixel-btn` | ピクセル調ボタン |
| `.stat-bar-track` / `.stat-bar-fill` | ステータスバー |
| `.rarity-badge--{rarity}` | レア度バッジ |
| `.pet-idle` | 1.6s の `steps(2, end)` による上下 4px の待機アニメーション |
| `.blink` | カーソル点滅 |
| `.fade-in` / `.fade-in-delay-{1,2,3}` | 段階的フェードイン |

### 8.8 ページ一覧

| パス | 種別 | 内容 |
|---|---|---|
| `/` | Server Component | トップ。アドレス入力フォーム。開発時のみデモカード一覧 |
| `/w/[address]` | Server Component | 診断レポート（Bento Grid） |
| `/w/[address]/opengraph-image` | 動的画像 | OGP カード |
| `/avatar` | — | アバタージェネレータ |
| `/api/wallet/[address]` | Route Handler | レポート JSON |
| `/api/nft/[address]` | Route Handler | NFT メタデータ JSON |
| `/api/nft/[address]/image` | Route Handler | NFT 画像 |

### 8.9 ナビゲーション

- PC: ヘッダー `Navbar`（高さ 72px）にロゴ、リンク、ウォレット接続ボタン
- モバイル: `BottomNav`（高さ 60px）
- プレイグラウンドへのリンクは開発中のため**マスク処理**（クリック不可＋「SOON」バッジ）

---

## 9. 環境変数

| 変数名 | 必須/任意 | 既定値 | 説明 |
|---|---|---|---|
| `HELIUS_API_KEY` | 実アドレス診断時**必須** | — | Helius API キー（https://dev.helius.xyz/ で無料取得）。**サーバー専用** |
| `BIRDEYE_API_KEY` | 任意 | — | 設定すると 4h 変動を 1 リクエストで一括取得。未設定時は GeckoTerminal にフォールバック。**サーバー専用** |
| `NEXT_PUBLIC_APP_URL` | 任意 | `window.location.origin` | 公開 URL。NFT メタデータ URI に埋め込まれる。localhost のままミントすると Phantom から画像が見えないため、デプロイ後は必ず設定する |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | 任意 | `https://api.devnet.solana.com` | クライアント側のミント用 RPC |
| `NEXT_PUBLIC_SOLANA_CLUSTER` | 任意 | `devnet` | Explorer リンクと警告表示に使うクラスタ名（`devnet` / `mainnet-beta`） |

---

## 10. 受け入れ基準

### 10.1 コマンドによる検証

以下がすべてエラーなしで完了すること。

```bash
npx vitest run        # ユニットテスト
npx tsc --noEmit      # 型チェック
npx eslint src        # 静的解析
npm run build         # 本番ビルド
```

### 10.2 機能受け入れ基準

| ID | 基準 |
|---|---|
| AC-1 | `HELIUS_API_KEY` 未設定でも `/w/demo:newbie` `/w/demo:degen` `/w/demo:og` `/w/demo:ancient` の 4 ページが正常表示される |
| AC-2 | `/w/demo:ancient` が Stage 6（古代神話）に到達し、天使の翼と金色装飾が描画される |
| AC-3 | 同一アドレスを 2 回読み込むと、名前・クラス・属性・配色・スキンピクセルが完全に一致する |
| AC-4 | 不正な形式のアドレスで 400 相当のエラー画面が表示され、メッセージが本番ビルドでも欠落しない |
| AC-5 | ステータスが 100 を超えると★が表示され、★合計に応じてレア度バッジが変化する |
| AC-6 | トークン一覧が評価額降順で最大 12 件表示され、4h 変動率が付与される（取得失敗時は空欄） |
| AC-7 | 外部価格 API が全滅してもページはエラーにならず、変動率のみ非表示になる |
| AC-8 | Phantom 接続後、自分のアドレスのページでのみミントボタンが出る。他人のページでは案内文が出る |
| AC-9 | 残高不足時、トランザクション送信前に日本語のエラーが返る |
| AC-10 | ミント済み判定が、localhost でミントした NFT でも本番オリジンで正しく動作する |
| AC-11 | 更新後、オンチェーンの name と Attributes が現在のステータスに一致する |
| AC-12 | `/w/[address]` の OGP 画像が生成され、X のカードプレビューに表示される |

### 10.3 テスト方針

| 対象 | 手法 |
|---|---|
| `metrics.ts` / `scoring.ts` / `format.ts` / `prices.ts`（純関数部） | 通常のユニットテスト。境界値（ステージ閾値、★の境界 99/100/101）を重点的に |
| `skinGenerator.ts` / `character.ts` / `report.ts` / `portfolio.ts` | スナップショットテストで決定論性を担保 |
| `helius.ts` / `tokens.ts` | `fetch` をモックし、正規化ロジックを検証 |
| `nft/metadata.ts` / `nft/assets.ts` | 純関数として検証（URI 判定、メタデータ構築） |

---

## 11. スコープ外

以下は本 PRD の対象外とする。

- **プレイグラウンド機能** — 開発中。ナビゲーションのリンクは無効化し「SOON」バッジを表示するのみ
- ユーザー登録・ログイン・永続化されたアカウント
- アバターの手動カスタマイズ（生成は完全に決定論的で、ユーザーの介入余地はない）
- 複数ウォレットの比較・ランキング
- Solana 以外のチェーン対応
- NFT の二次流通・マーケットプレイス機能
- 多言語切替 UI（README のみ日英併記、アプリ本体は日本語）
