# Solavatar NFTミント機能 実装計画書（Phantom接続 + Metaplex Core / Devnet）

対象リポジトリ: `D:\Dev\solavatar`（Windows / PowerShell 環境）
作成日: 2026-07-20
実行者: **Gemini（Flash系モデル）を想定**。そのため本計画書は「判断の余地を残さない」ことを最優先し、主要ファイルは**コード全文**を掲載する。掲載コードは原則そのまま使用し、勝手な「改善」をしないこと（§5 やらないこと参照）。

> 本書が正本。実行者にはこのファイルと §7 の指示文をそのまま渡す。

---

## 1. 現状理解（実行者への文脈共有）

### 1-1. アプリ概要

Solanaアドレスを入力すると、オンチェーン活動からピクセルアバター（Minecraft 64x64スキン形式）とステータスカードを生成する読み取り専用 Next.js アプリ。**現在ウォレット接続機能は一切ない**（アドレスは手入力）。本計画で「Phantom接続 → 自分のアバターを Metaplex Core NFT として Devnet にミント」を追加する。README のロードマップ（Phase 2: Metaplex Core + Attributes プラグイン）に沿った実装である。

### 1-2. 技術スタックと重要な既存資産

- Next.js **16.2.10**（App Router）+ React 19.2.4 + TypeScript strict + Tailwind v4。テストは vitest（`npx vitest run` で **75件全pass** が現在のベースライン）。
- **`AGENTS.md`（リポジトリ直下）**: この Next.js は破壊的変更を含むため、**コードを書く前に `node_modules/next/dist/docs/` の該当ガイドを読む**こと。本計画では Route Handlers と `ImageResponse` に触れる前に `01-app/01-getting-started/15-route-handlers.md` と `01-app/03-api-reference/` の ImageResponse 関連を読む。
- 再利用する既存関数（すべて実在を確認済み）:
  - `src/lib/skinGenerator.ts` — `generateCharacterData(address, stage)`（name/element/stats/skinPixels 等を決定論的生成）、`computeFrontView(skinPixels, stage)`（16x32 の `(Color|null)[][]` 正面ビュー）、`ANCIENT_STAGE`
  - `src/lib/report.ts` — `getWalletReport(address)`（metrics/stats/demoLabel。不正アドレスは `ReportError(400)` を throw）
  - `src/lib/address.ts` — `BASE58_ADDRESS` 正規表現
  - `src/components/avatarCanvas.ts` — `elementGradient(element)`（element名→背景グラデ2色。純関数）
  - `src/app/w/[address]/opengraph-image.tsx` — `ImageResponse` でピクセルグリッドを div 羅列描画する**手本パターン**（NFT画像ルートはこの方式を踏襲）
  - `src/lib/labels.ts` — `shortAddress(address)`
- スタイル: `pixel-btn` / `pixel-btn--ghost` / `pixel-frame` / `text-accent` / `text-danger` / `text-muted` 等のクラスが `globals.css` に定義済み。新規UIはこれを使う。
- **スナップショットテスト**が `src/lib/__snapshots__/` に存在する。**`vitest -u` は絶対に実行しない**。スナップショットが落ちたら自分の変更が壊した証拠。

### 1-3. git 状態

- 現在ブランチ: `refactor/round2`（直前のリファクタ RF2-00〜18 が完了・全コミット済み）。
- 作業ツリーに `plan/refactoring_plan_round2.md` の変更と本計画書 `plan/nft_mint_plan.md`（未追跡）が残っている（いずれもドキュメントのみ）。NFT-00 で先にコミットする。
- 本計画のコミットは新ブランチ `feature/nft-mint` で行う。**master へのマージ・push はしない**。

### 1-4. 確定済みの設計判断（ユーザー承認済み・変更禁止）

| 論点 | 決定 |
|---|---|
| ネットワーク | **Devnet**（env で将来 Mainnet に切替可能な作りにする） |
| NFT規格 | **Metaplex Core**（`@metaplex-foundation/mpl-core` の `create`。旧 Token Metadata や非推奨 `@metaplex-foundation/js` は**使わない**） |
| メタデータ/画像 | **アプリのAPIルートが動的生成**（`/api/nft/[address]` = JSON、`/api/nft/[address]/image` = PNG）。外部ストレージ（Arweave/Irys）は使わない |
| ミント可能対象 | **接続中の Phantom アドレス == 表示中の `/w/[address]` のときのみ**。デモアドレスは不可 |
| ウォレット接続 | **Phantom の window provider を直接使う**（`window.phantom.solana`）。`@solana/wallet-adapter-react` は導入しない（SSR絡みの罠が多く、Phantom限定なら不要） |
| 手数料 | ユーザー（接続ウォレット）が支払う。ミントされる asset の所有者・update authority もユーザー |

### 1-5. アーキテクチャ全体図

```
[/w/[address] ページ (Server Component)]
   └─ <MintButton address demoMode>  ('use client')
        ├─ usePhantom() ... window.phantom.solana を検出・connect/disconnect
        ├─ 接続アドレス === 表示アドレス のときだけミント可
        └─ mintAvatarNft()  (src/lib/nft/mint.ts, クライアント専用)
             ├─ fetch(`/api/nft/${address}`) で JSON メタデータ取得（name/attributes）
             ├─ umi(devnet RPC) + mpl-core create() で Core Asset をミント
             │    uri = `${APP_URL}/api/nft/${address}`（JSONを指す）
             │    plugins = Attributes（level/stage/rarity/5ステータスをオンチェーン保存）
             └─ Phantom が署名 → devnet に送信 → signature / asset address を返す

[/api/nft/[address]/route.ts]        → NFT標準メタデータ JSON（動的生成）
[/api/nft/[address]/image/route.tsx] → 512x512 PNG（ImageResponse、正面ビュー描画）
```

メタデータをAPIルートで動的生成するため、ウォレットが育つとNFTの表示属性も追従する（「育つNFT」）。

### 1-6. 検証コマンド短縮記法

- **CHECK-A**: `npx vitest run` → 全テスト pass、スナップショット更新なし
- **CHECK-B**: `npx tsc --noEmit` → エラー0
- **CHECK-C**: `npm run build` → 成功
- **CHECK-D**: `npm run dev` を起動し、指定URLをブラウザまたは `curl` で確認

---

## 2. 項目0: 安全網

### NFT-00: 未コミット分の整理とブランチ作成

```
cd D:\Dev\solavatar
git status --short        # 「M plan/refactoring_plan_round2.md」と「?? plan/nft_mint_plan.md」の2件のみであること。違ったら中断して報告
git add plan/refactoring_plan_round2.md plan/nft_mint_plan.md
git commit -m "docs: finalize refactoring round2 plan; add NFT mint plan"
git switch -c feature/nft-mint
npx vitest run            # 75件全pass を確認
npx tsc --noEmit          # エラー0 を確認
npm run build             # 成功を確認
```

- 完了条件: `git branch --show-current` が `feature/nft-mint`、3コマンドすべて green。
- green でない場合は**何も変更せず中断して報告**。

---

## 3. 作業項目リスト（実行順・1項目=1コミット）

コミットメッセージは `NFT-xx: <要約>`。**依存項目が未完了のまま着手しない。**

---

### NFT-01: 依存パッケージの導入
- **やること**: 以下を実行（本計画では package.json / package-lock.json の変更を**許可**する）:
```
npm install @metaplex-foundation/umi @metaplex-foundation/umi-bundle-defaults @metaplex-foundation/mpl-core @metaplex-foundation/umi-signer-wallet-adapters @solana/wallet-adapter-base @solana/web3.js
```
- 最新安定版をそのまま入れ、**インストールされた各バージョンをコミットメッセージ本文に記録**する。
- peer dependency の競合で失敗した場合のみ `--legacy-peer-deps` を試し、使った場合はその旨も記録。それでも失敗したら中断して報告。
- **完了条件**: `npm install` 成功、CHECK-A（既存75件に影響なし）、CHECK-B、CHECK-C。
- **リスク/戻し方**: ビルドが壊れたら `git restore package.json package-lock.json && npm install`（以降の項目も同様に `git restore .` → コミット済みなら `git revert HEAD`。以降省略）。
- **依存**: NFT-00

### NFT-02: NFT設定モジュールと環境変数
- **新規** `src/lib/nft/config.ts`（下記全文をそのまま作成）:
```ts
/**
 * NFT minting configuration. Values prefixed NEXT_PUBLIC_ are exposed to the
 * browser (minting runs client-side). Never put HELIUS_API_KEY here.
 */

/** Solana RPC endpoint used by the client-side minter. Devnet by default. */
export const SOLANA_RPC_URL =
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL ?? 'https://api.devnet.solana.com';

/** Cluster tag for explorer links ('devnet' | 'mainnet-beta'). */
export const SOLANA_CLUSTER =
  process.env.NEXT_PUBLIC_SOLANA_CLUSTER ?? 'devnet';

/**
 * Public base URL embedded into the NFT's metadata URI.
 * On localhost mints the URI will point at localhost, which succeeds on-chain
 * but wallets/marketplaces cannot fetch it; set this to the deployed URL
 * (e.g. https://solavatar.vercel.app) to make images visible in Phantom.
 */
export function appBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL ??
    (typeof window !== 'undefined' ? window.location.origin : '')
  );
}

export function explorerAddressUrl(address: string): string {
  return `https://explorer.solana.com/address/${address}?cluster=${SOLANA_CLUSTER}`;
}
```
- `.env.example` の末尾に以下を追記:
```
# --- NFTミント（Devnet） ---
# クライアント側ミントで使うRPC（既定: devnet公共RPC）。NEXT_PUBLIC_はブラウザに公開される
NEXT_PUBLIC_SOLANA_RPC_URL=
# explorer リンク用クラスター名（既定: devnet）
NEXT_PUBLIC_SOLANA_CLUSTER=
# NFTメタデータURIに埋め込む公開URL（例: https://solavatar.vercel.app）
# 未設定時は表示中のオリジン。localhostでミントするとPhantomから画像が見えない点に注意
NEXT_PUBLIC_APP_URL=
```
- **完了条件**: CHECK-B、CHECK-C。
- **依存**: NFT-01

### NFT-03: メタデータ生成の純関数 + ユニットテスト
- **新規** `src/lib/nft/metadata.ts`（全文）:
```ts
import { generateCharacterData } from '../skinGenerator';
import { STAGE_LABELS } from '../labels';
import type { WalletReport } from '../report';

export interface NftAttribute {
  trait_type: string;
  value: string | number;
}

export interface NftMetadata {
  name: string;
  symbol: string;
  description: string;
  image: string;
  external_url: string;
  attributes: NftAttribute[];
}

/**
 * Build standard off-chain NFT metadata for a wallet avatar.
 * Deterministic for a given report + origin (image/URLs are origin-relative).
 */
export function buildNftMetadata(report: WalletReport, origin: string): NftMetadata {
  const { address, stats } = report;
  const charData = generateCharacterData(address, stats.stage);
  return {
    name: charData.name,
    symbol: 'SOLAV',
    description:
      `Solavatar — Solanaウォレット ${address} のオンチェーン活動から生まれたピクセルアバター。` +
      `ステージ: ${STAGE_LABELS[stats.stageName]} / レア度: ${stats.rarityLabel}`,
    image: `${origin}/api/nft/${encodeURIComponent(address)}/image`,
    external_url: `${origin}/w/${encodeURIComponent(address)}`,
    attributes: [
      { trait_type: 'Level', value: stats.level },
      { trait_type: 'Stage', value: stats.stageName },
      { trait_type: 'Rarity', value: stats.rarity },
      { trait_type: 'Class', value: charData.className },
      { trait_type: 'Element', value: charData.element },
      { trait_type: 'STR', value: stats.strength },
      { trait_type: 'CHA', value: stats.charm },
      { trait_type: 'VIT', value: stats.vitality },
      { trait_type: 'WIS', value: stats.wisdom },
      { trait_type: 'CUR', value: stats.curiosity },
    ],
  };
}
```
- **新規** `src/lib/nft/metadata.test.ts`（全文）:
```ts
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { getWalletReport } from '../report';
import { buildNftMetadata } from './metadata';

describe('buildNftMetadata', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-19T12:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  test('builds standard metadata for a demo wallet', async () => {
    const report = await getWalletReport('demo:og');
    const meta = buildNftMetadata(report, 'https://example.com');
    expect(meta.name.length).toBeGreaterThan(0);
    expect(meta.symbol).toBe('SOLAV');
    expect(meta.image).toBe('https://example.com/api/nft/demo%3Aog/image');
    expect(meta.external_url).toBe('https://example.com/w/demo%3Aog');
    const traits = meta.attributes.map((a) => a.trait_type);
    for (const t of ['Level', 'Stage', 'Rarity', 'STR', 'CHA', 'VIT', 'WIS', 'CUR']) {
      expect(traits).toContain(t);
    }
    expect(meta).toMatchSnapshot();
  });

  test('is deterministic', async () => {
    const report = await getWalletReport('demo:og');
    expect(buildNftMetadata(report, 'https://example.com')).toEqual(
      buildNftMetadata(report, 'https://example.com'),
    );
  });
});
```
- **完了条件**: CHECK-A（新テスト2件が追加され全pass。初回実行でスナップショット生成→2回目も pass）、CHECK-B。
- **依存**: NFT-02

### NFT-04: メタデータ JSON ルート
- **着手前に** `node_modules/next/dist/docs/01-app/01-getting-started/15-route-handlers.md` を読む（AGENTS.md の指示）。
- **新規** `src/app/api/nft/[address]/route.ts`（全文）:
```ts
import { NextResponse } from 'next/server';
import { buildNftMetadata } from '@/lib/nft/metadata';
import { getWalletReport, ReportError } from '@/lib/report';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ address: string }> },
) {
  const { address } = await params;
  const decoded = decodeURIComponent(address);
  try {
    const report = await getWalletReport(decoded);
    const origin = new URL(req.url).origin;
    return NextResponse.json(buildNftMetadata(report, origin), {
      headers: { 'Cache-Control': 'public, max-age=300' },
    });
  } catch (e) {
    if (e instanceof ReportError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    return NextResponse.json({ error: 'internal error' }, { status: 500 });
  }
}
```
- 注: `params` が Promise なのは既存ページ（`w/[address]/page.tsx`）と同じ Next 16 の規約。既存の `/api/wallet/[address]/route.ts` も参考にしてよい。
- **完了条件**: CHECK-B、CHECK-C、CHECK-D — `curl -s http://localhost:3000/api/nft/demo:og` が `"symbol":"SOLAV"` を含むJSONを返し、`curl -s -o NUL -w "%{http_code}" http://localhost:3000/api/nft/invalid!!` が `400` を返す。
- **依存**: NFT-03

### NFT-05: NFT画像 PNG ルート
- **新規** `src/app/api/nft/[address]/image/route.tsx`（**拡張子 .tsx**。全文）:
```tsx
import { ImageResponse } from 'next/og';
import { elementGradient } from '@/components/avatarCanvas';
import { colorToStyle, computeFrontView, generateCharacterData } from '@/lib/skinGenerator';
import { getWalletReport } from '@/lib/report';

export const contentType = 'image/png';

const SIZE = 512;
/** 16x32 front view, cell 14px -> 224x448, centered in 512x512. */
const CELL = 14;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ address: string }> },
) {
  const { address } = await params;
  const decoded = decodeURIComponent(address);

  let stage = 0;
  try {
    stage = (await getWalletReport(decoded)).stats.stage;
  } catch {
    // invalid/unreachable address -> egg-stage placeholder image
  }
  const charData = generateCharacterData(decoded, stage);
  const view = computeFrontView(charData.skinPixels, stage);
  const [bgFrom, bgTo] = elementGradient(charData.element);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: `linear-gradient(135deg, ${bgFrom}, ${bgTo})`,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {view.map((row, y) => (
            <div key={y} style={{ display: 'flex' }}>
              {row.map((c, x) => (
                <div
                  key={x}
                  style={{
                    width: CELL,
                    height: CELL,
                    background: c ? colorToStyle(c) : 'transparent',
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    ),
    { width: SIZE, height: SIZE },
  );
}
```
- 注: `elementGradient` は `src/components/avatarCanvas.ts` の純関数（canvas API を呼ばないため server で安全に import できる）。`ImageResponse` の div は必ず `display:flex` を持つこと（Satori の制約。既存 `opengraph-image.tsx` 参照）。
- **完了条件**: CHECK-B、CHECK-C、CHECK-D — ブラウザで `http://localhost:3000/api/nft/demo:og/image` を開き 512x512 のアバターPNGが表示される（curl 代替: `curl -s -o img.png -w "%{content_type}" ...` が `image/png`）。
- **依存**: NFT-03

### NFT-06: Phantom プロバイダフック
- **新規** `src/components/wallet/usePhantom.ts`（全文）:
```ts
'use client';

import { useCallback, useEffect, useState } from 'react';

/** Minimal surface of Phantom's injected provider that we rely on. */
export interface PhantomProvider {
  isPhantom?: boolean;
  publicKey: { toBase58(): string } | null;
  connect(opts?: { onlyIfTrusted?: boolean }): Promise<{ publicKey: { toBase58(): string } }>;
  disconnect(): Promise<void>;
  signTransaction(tx: unknown): Promise<unknown>;
  signAllTransactions(txs: unknown[]): Promise<unknown[]>;
  on(event: 'accountChanged' | 'connect' | 'disconnect', cb: (arg?: unknown) => void): void;
  off?(event: string, cb: (arg?: unknown) => void): void;
  removeListener?(event: string, cb: (arg?: unknown) => void): void;
}

export function getPhantomProvider(): PhantomProvider | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { phantom?: { solana?: PhantomProvider } };
  const p = w.phantom?.solana;
  return p?.isPhantom ? p : null;
}

export function usePhantom() {
  const [installed, setInstalled] = useState(false);
  const [connectedAddress, setConnectedAddress] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    const provider = getPhantomProvider();
    if (!provider) return;
    setInstalled(true);
    if (provider.publicKey) setConnectedAddress(provider.publicKey.toBase58());

    const onAccountChanged = (arg?: unknown) => {
      const pk = arg as { toBase58(): string } | null | undefined;
      setConnectedAddress(pk ? pk.toBase58() : null);
    };
    const onDisconnect = () => setConnectedAddress(null);
    provider.on('accountChanged', onAccountChanged);
    provider.on('disconnect', onDisconnect);
    return () => {
      const off = provider.off ?? provider.removeListener;
      off?.call(provider, 'accountChanged', onAccountChanged);
      off?.call(provider, 'disconnect', onDisconnect);
    };
  }, []);

  const connect = useCallback(async () => {
    const provider = getPhantomProvider();
    if (!provider) return;
    setConnecting(true);
    try {
      const res = await provider.connect();
      setConnectedAddress(res.publicKey.toBase58());
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    await getPhantomProvider()?.disconnect();
    setConnectedAddress(null);
  }, []);

  return { installed, connectedAddress, connecting, connect, disconnect };
}
```
- **完了条件**: CHECK-B、CHECK-C（この時点ではUI未接続なので動作確認は NFT-08 で行う）。
- **依存**: NFT-01

### NFT-07: ミント関数（クライアント専用）
- **新規** `src/lib/nft/mint.ts`（全文。**このファイルはクライアントコンポーネントからのみ import する**）:
```ts
import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { generateSigner, signerIdentity } from '@metaplex-foundation/umi';
import { base58 } from '@metaplex-foundation/umi/serializers';
import { create, mplCore } from '@metaplex-foundation/mpl-core';
import { createSignerFromWalletAdapter } from '@metaplex-foundation/umi-signer-wallet-adapters';
import type { WalletAdapter } from '@solana/wallet-adapter-base';
import type { PhantomProvider } from '@/components/wallet/usePhantom';
import type { NftMetadata } from './metadata';
import { appBaseUrl, SOLANA_RPC_URL } from './config';

export interface MintResult {
  signature: string;
  assetAddress: string;
}

/**
 * Mint the avatar of `address` as a Metaplex Core asset on the configured
 * cluster. The connected Phantom wallet pays fees and becomes owner/update
 * authority. Must run in the browser (Phantom signs the transaction).
 */
export async function mintAvatarNft(
  provider: PhantomProvider,
  address: string,
): Promise<MintResult> {
  const origin = appBaseUrl();
  const metadataUri = `${origin}/api/nft/${encodeURIComponent(address)}`;

  // Fetch the same JSON the NFT will point at (single source of truth).
  const res = await fetch(metadataUri, { cache: 'no-store' });
  if (!res.ok) throw new Error(`metadata fetch failed: ${res.status}`);
  const meta = (await res.json()) as NftMetadata;

  // Phantom's provider is structurally compatible with the wallet-adapter
  // signing surface (publicKey + signTransaction/signAllTransactions).
  const umi = createUmi(SOLANA_RPC_URL).use(mplCore());
  umi.use(
    signerIdentity(
      createSignerFromWalletAdapter(provider as unknown as WalletAdapter),
    ),
  );

  const asset = generateSigner(umi);
  const result = await create(umi, {
    asset,
    name: meta.name,
    uri: metadataUri,
    plugins: [
      {
        type: 'Attributes',
        attributeList: meta.attributes.map((a) => ({
          key: String(a.trait_type),
          value: String(a.value),
        })),
      },
    ],
  }).sendAndConfirm(umi);

  return {
    signature: base58.deserialize(result.signature)[0],
    assetAddress: asset.publicKey.toString(),
  };
}
```
- **API名が実物と食い違ってビルドが落ちた場合**（ライブラリ最新版で名称が変わっている可能性）: 推測で書き換えず、`node_modules/@metaplex-foundation/mpl-core/dist/` の型定義（`.d.ts`）と `node_modules/@metaplex-foundation/umi-signer-wallet-adapters/dist/` を確認して正しい名前に合わせる。2回試して解決しなければ中断して報告。
- **完了条件**: CHECK-B、CHECK-C。
- **依存**: NFT-02, NFT-04, NFT-06

### NFT-08: MintButton コンポーネント
- **新規** `src/components/MintButton.tsx`（全文）:
```tsx
'use client';

import { useState } from 'react';
import { usePhantom, getPhantomProvider } from './wallet/usePhantom';
import { mintAvatarNft, type MintResult } from '@/lib/nft/mint';
import { explorerAddressUrl, SOLANA_CLUSTER } from '@/lib/nft/config';
import { shortAddress } from '@/lib/labels';

interface Props {
  /** The wallet address whose avatar is shown on this page. */
  address: string;
  /** Demo pages cannot mint. */
  demoMode: boolean;
}

export function MintButton({ address, demoMode }: Props) {
  const { installed, connectedAddress, connecting, connect, disconnect } = usePhantom();
  const [minting, setMinting] = useState(false);
  const [result, setResult] = useState<MintResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (demoMode) return null;

  const isOwner = connectedAddress !== null && connectedAddress === address;

  const handleMint = async () => {
    const provider = getPhantomProvider();
    if (!provider) return;
    setMinting(true);
    setError(null);
    try {
      setResult(await mintAvatarNft(provider, address));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setMinting(false);
    }
  };

  return (
    <div className="pixel-frame p-5 flex flex-col gap-3">
      <span className="text-[10px] text-muted uppercase tracking-widest">
        MINT AS NFT — Metaplex Core / {SOLANA_CLUSTER}
      </span>

      {!installed && (
        <p className="text-xs text-muted">
          Phantomウォレットが見つかりません。{' '}
          <a href="https://phantom.com/download" target="_blank" rel="noreferrer" className="text-accent hover:underline">
            インストールはこちら
          </a>
        </p>
      )}

      {installed && connectedAddress === null && (
        <button type="button" onClick={() => connect()} disabled={connecting} className="pixel-btn px-5 py-2 text-xs self-start">
          {connecting ? '接続中…' : '👻 Phantomを接続'}
        </button>
      )}

      {installed && connectedAddress !== null && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3 text-xs text-muted">
            <span>接続中: {shortAddress(connectedAddress)}</span>
            <button type="button" onClick={() => disconnect()} className="pixel-btn pixel-btn--ghost px-3 py-1 text-[10px]">
              切断
            </button>
          </div>

          {!isOwner && (
            <p className="text-xs text-amber">
              このアバターの持ち主のウォレットを接続するとミントできます（自分のアバターのみミント可能）。
            </p>
          )}

          {isOwner && result === null && (
            <button type="button" onClick={handleMint} disabled={minting} className="pixel-btn px-5 py-2 text-xs self-start">
              {minting ? '⏳ ミント中…（Phantomで承認してください）' : '⚡ このアバターをNFTにミント'}
            </button>
          )}

          {result && (
            <p className="text-xs text-accent">
              ✅ ミント完了！{' '}
              <a href={explorerAddressUrl(result.assetAddress)} target="_blank" rel="noreferrer" className="underline">
                Explorerで見る
              </a>
            </p>
          )}

          {error && <p className="text-xs text-danger break-all">✖ 失敗: {error}</p>}
        </div>
      )}
    </div>
  );
}
```
- **完了条件**: CHECK-B、CHECK-C。
- **依存**: NFT-06, NFT-07

### NFT-09: ウォレットページへの組み込み
- **変更** `src/app/w/[address]/page.tsx`:
  1. import 群に `import { MintButton } from '@/components/MintButton';` を追加。
  2. `{/* Token holdings */}` セクション（`<TokenList portfolio={portfolio} />` を包む `<div className="fade-in fade-in-delay-3">`）の**直前**に以下を挿入:
```tsx
      {/* NFT mint */}
      <div className="fade-in fade-in-delay-3">
        <MintButton address={decoded} demoMode={demoLabel !== null} />
      </div>
```
- 他の行は一切変更しない（このページは直前のリファクタで整理済み。構造をいじらない）。
- **完了条件**: CHECK-A、CHECK-B、CHECK-C、CHECK-D — `curl -s http://localhost:3000/w/demo:og` に `MINT AS NFT` が**含まれない**（デモは非表示）こと、実アドレスページ（例: `curl -s "http://localhost:3000/w/DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK"`。HELIUS_API_KEY 未設定ならこの確認はスキップし、その旨を報告）で `MINT AS NFT` が含まれること。
- **依存**: NFT-08

### NFT-10: README 更新
- **変更** `README.md`:
  1. 「しくみ」節の箇条書きの最後に追記:
```
- **NFTミント（Devnet）**: Phantomを接続すると、自分のウォレットのアバターを Metaplex Core NFT としてミント可能。メタデータ・画像は `/api/nft/[address]` が動的生成するため、ウォレットが育つとNFTの属性も追従します（手数料は接続ウォレット負担・Devnet）
```
  2. 「セットアップ」節の env 説明に `NEXT_PUBLIC_APP_URL`（Phantomで画像を表示するには公開URLが必要）の1行を追記。
  3. 「ロードマップ」の Phase 2 の記述を現状に合わせて更新（Core NFT化は実装済み → 残りは Helius Webhook による属性自動更新）。
- **完了条件**: CHECK-C（ビルド影響なしの確認のみ）。
- **依存**: NFT-09

---

### 実行順トレース（検証済み）

`00`（安全網）→ `01`（deps）→ `02`（config）→ `03`（metadata純関数+test）→ `04`（JSONルート。03に依存）→ `05`（画像ルート。03に依存）→ `06`（Phantomフック。01のみ依存）→ `07`（mint。02/04/06の成果物を参照）→ `08`（ボタン。06/07を使用）→ `09`（ページ組込）→ `10`（README）。
前提破壊チェック: NFT-07 が fetch する `/api/nft/` は NFT-04 で作成済み ✓ / NFT-05 が import する `elementGradient`・`computeFrontView`・`colorToStyle` は既存 export（リファクタ済み構造で確認済み）✓ / MintButton は client、page.tsx は server のままで境界が正しい ✓

---

## 4. 検証プラン

### 自動検証（実行者が必ず行う）
1. `npx vitest run` — 既存75件 + NFT-03の2件 = **77件全pass**、スナップショット更新なし
2. `npx tsc --noEmit` — エラー0
3. `npm run build` — 成功
4. `npm run dev` 起動後:
   - `curl -s http://localhost:3000/api/nft/demo:og` → `"symbol":"SOLAV"` を含むJSON
   - `curl -s -o NUL -w "%{http_code}" http://localhost:3000/api/nft/invalid!!` → `400`
   - `http://localhost:3000/api/nft/demo:og/image` → PNG が返る（content-type: image/png）
   - `curl -s http://localhost:3000/w/demo:og` → `MINT AS NFT` を含まない

### 手動検証（人間がPhantomで行う。実行者はこのチェックリストを完了報告に添える）
1. Phantom → 設定 → 開発者設定 → **テストネットモードON**（Devnet表示になる）
2. https://faucet.solana.com で自分のアドレスに Devnet SOL を取得（1 SOLで十分）
3. `npm run dev` → `http://localhost:3000/w/<自分のPhantomアドレス>` を開く（HELIUS_API_KEY 設定済みの .env が必要）
4. 「👻 Phantomを接続」→ Phantomの接続承認 → 「⚡ このアバターをNFTにミント」→ Phantomの署名承認
5. 「✅ ミント完了！」の Explorer リンクで Core Asset が確認できる（uri が `/api/nft/<address>` を指す）
6. Phantom のコレクタブルタブに NFT が現れる（**localhost ミントでは画像は表示されない**のが正常。画像まで確認する場合は Vercel デプロイ + `NEXT_PUBLIC_APP_URL` 設定後にミント）
7. 異常系: 署名ダイアログでキャンセル → 「✖ 失敗:」表示後、再度ミント可能なこと / 別ウォレットで接続 → ボタンが出ず案内文になること

---

## 5. やらないことリスト（実行者への禁止事項）

1. **`vitest -u`（スナップショット更新）の実行**。既存スナップショットが落ちたら自分の変更が原因。
2. **本計画に列挙した以外のパッケージ追加**（`@solana/wallet-adapter-react` / `@metaplex-foundation/js` / `mpl-token-metadata` は特に禁止。umi + mpl-core だけで完結する）。
3. **既存libの変更**（scoring / character / skinGenerator / metrics / prices 等。今回は「新規ファイル追加 + page.tsx への1ブロック挿入 + README/.env.example 追記」のみ）。
4. **サーバー側での秘密鍵の取り扱い・カストディアルミント**。署名は必ずユーザーの Phantom が行う。`HELIUS_API_KEY` を `NEXT_PUBLIC_` 変数に入れない。
5. **Mainnet をデフォルトにすること**。デフォルトは Devnet（env で切替可能にするのは良いが、既定値を変えない）。
6. **掲載コードの構造的な書き換え**（変数名の趣味的変更、コンポーネント分割、状態管理ライブラリ導入等）。ライブラリAPI名の実物合わせ（NFT-07の注記）だけが許される修正。
7. **設定ファイルの変更**（next.config.ts / tsconfig.json / eslint.config.mjs / vitest設定新設）。
8. **master へのマージ・リモートへの push**。`feature/nft-mint` で完結し報告のみ。
9. **`plan/` 配下の既存文書の編集・削除**。
10. **ミント料や画像保存先の仕様変更**（Arweave/Irys 追加、mint fee 徴収など。承認済み設計の変更は不可）。

---

## 6. 既知の注意点（実行者が驚かないための事前共有）

- **localhost の URI 問題**: localhost でミントした NFT は on-chain 的には成功するが、Phantom のサーバーは localhost に到達できないため画像・属性が表示されない。これは**仕様**（手動検証6参照）。エラーではないので直そうとしないこと。
- **Devnet 公共 RPC のレート制限**: `api.devnet.solana.com` はまれに 429 を返す。ミントが `429` で失敗したら少し待って再試行すればよい。コードでのリトライ実装は不要。
- **`window` ガード**: `usePhantom.ts` / `mint.ts` はブラウザ専用。サーバーコンポーネント（page.tsx 本体）から直接 import しない。page.tsx が import してよいのは `MintButton`（'use client'）だけ。
- **Next 16 の `params`**: ルートハンドラ/ページとも `params` は `Promise` であり `await` が必要（既存コードすべてがこの形）。
- **Windows環境**: シェルは PowerShell。`curl` は `curl.exe` として利用可能（`-o NUL` は Windows の null デバイス）。

---

## 7. 実行者への指示文（このままコピペして渡す）

```
あなたは D:\Dev\solavatar の実装担当です。
plan/nft_mint_plan.md（本計画書）に従って、Phantom接続 + NFTミント機能を実装してください。

ルール:
1. まず計画書の §1（現状理解）と §6（既知の注意点）、リポジトリ直下の AGENTS.md を読むこと。
   AGENTS.md の指示（コードを書く前に node_modules/next/dist/docs/ の該当ガイドを読む）に従うこと。
2. 項目は NFT-00 から記載順に、1項目ずつ実施する。並行作業・先回り禁止。
3. 1項目 = 1コミット。コミットメッセージは「NFT-xx: <変更の要約>」。
   計画にないファイルへの変更をコミットに含めない。
4. 計画書に全文が掲載されているファイルは、その内容をそのまま使う。
   自分の判断でコードを「改善」しない（許されるのは NFT-07 注記のAPI名の実物合わせのみ）。
5. 各項目の「完了条件」のコマンドをすべて実行し、期待結果を確認してからコミットする。
   確認せずに完了と報告することを禁止する。
6. 完了条件を満たせない場合: 2回まで原因調査・修正を試み、それでも満たせなければ
   git restore . で作業ツリーを戻し、「どの項目で・何を試し・何が起きたか」を報告して停止する。
7. vitest -u の実行を禁止する。既存スナップショットが失敗したらそれは自分の変更が原因。
8. 計画書 §5「やらないことリスト」に該当する変更は、良い改善に見えても行わない。
9. 全項目完了後、git log --oneline のコミット一覧、npx vitest run / npx tsc --noEmit /
   npm run build の結果、§4 の自動検証結果、および §4 の手動検証チェックリスト
   （人間が実施する項目）を添えて報告する。
```
