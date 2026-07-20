# Solavatar「育つNFT」完成 + 公開デプロイ 計画書（Phase 3）

対象リポジトリ: `D:\Dev\solavatar`（Windows / PowerShell 環境）
作成日: 2026-07-20
実行者: コード実装は **Gemini（Flash系）**、§5 のデプロイ作業は **人間**。前回同様、主要ファイルは**コード全文掲載・改善禁止**。

> 本書が正本。実行者にはこのファイルと §8 の指示文をそのまま渡す。

---

## 1. 現状理解（実行者への文脈共有）

### 1-1. 前提: Phase 2 完了済み

`feature/nft-mint` ブランチに NFT-00〜10 がコミット済み（作業ツリークリーン、**77テスト全pass**、tsc/build green）。実装済みの資産:

| ファイル | 内容 |
|---|---|
| `src/lib/nft/config.ts` | `SOLANA_RPC_URL`（既定 devnet）/ `SOLANA_CLUSTER` / `appBaseUrl()` / `explorerAddressUrl()` |
| `src/lib/nft/metadata.ts` | `buildNftMetadata(report, origin)` — NFT標準JSON（name/symbol/image/attributes） |
| `src/lib/nft/mint.ts` | `mintAvatarNft(provider, address)` — umi + mpl-core `create` で Core Asset ミント（Attributesプラグイン付き、Phantom署名） |
| `src/components/wallet/usePhantom.ts` | `usePhantom()` フック / `getPhantomProvider()` / `PhantomProvider` 型 |
| `src/components/MintButton.tsx` | 接続・ミントUI（`/w/[address]` ページに組込済み。デモページでは非表示） |
| `src/app/api/nft/[address]/route.ts` | メタデータJSON動的生成 |
| `src/app/api/nft/[address]/image/route.tsx` | 512x512 PNG動的生成 |

### 1-2. 本フェーズで解決する2つの課題

1. **ミント済みNFTの属性が古くなる**: メタデータJSONは動的なので常に最新だが、**オンチェーンのAttributesプラグインと名前はミント時点で固定**される。ウォレットが育っても（例: 進化して名前が `SolWarrior-…` → `ArkAngel-…` に変わっても）NFTは追従しない。→ **保有者自身がPhantom署名で更新できる「NFTを更新」ボタン**を追加する（Helius Webhook自動更新はサーバー秘密鍵管理が必要になるため本フェーズでは採らない。§6-9）。
2. **画像が誰にも見えない**: localhostミントではNFTの `uri` が localhost を指し、Phantom/マーケットは画像を取得できない。→ **Vercelデプロイ + `NEXT_PUBLIC_APP_URL` 設定**（§5、人間作業）。さらに更新ボタンは `uri` も再設定するため、**localhost URIでミント済みの既存NFTも更新1回で公開URLに修復される**。

あわせて、現状は同じアバターを何度でも重複ミントできるので、**ミント済み検知**（接続ウォレットの保有アセットから該当NFTを探す）を入れ、ミント済みなら「更新」ボタンに切り替える。

### 1-3. ライブラリAPI（インストール済み実物で検証済み — 推測ではない）

`@metaplex-foundation/mpl-core` **v1.10.0**（`node_modules` の `.d.ts` で以下のシグネチャを確認済み）:

```ts
// 保有アセット一覧（getProgramAccountsベース。DAS不要、公共devnet RPCで動く）
fetchAssetsByOwner(umi, owner: PublicKey | Signer | string, options?): Promise<AssetV1[]>

// 単一アセット取得
fetchAsset(umi, asset: PublicKey | string, options?): Promise<AssetV1>

// 名前/URI更新（asset には fetchAsset の戻り値を渡す）
update(umi, { asset: AssetV1, name?: string, uri?: string }): TransactionBuilder

// プラグイン更新（Attributes の attributeList を丸ごと差し替え）
updatePlugin(umi, { asset: PublicKey, plugin: { type: 'Attributes', attributeList } }): TransactionBuilder
```

- `AssetV1` は `publicKey` / `owner` / `name` / `uri` フィールドを持つ。
- umi の `TransactionBuilder` は `.add(other)` で連結でき、`update(...).add(updatePlugin(...)).sendAndConfirm(umi)` で**1回の署名**にまとめられる。
- ミント済みNFTの update authority は**ミントした本人**（Phase 2 の設計）なので、接続ウォレット＝保有者なら更新署名が通る。
- それでも tsc がエラーを出した場合のみ、`node_modules/@metaplex-foundation/mpl-core/dist/src/instructions/*.d.ts` と `helpers/fetch.d.ts` を読んで実物に合わせる（推測禁止・2回失敗で中断報告）。

### 1-4. 検証コマンド短縮記法

- **CHECK-A**: `npx vitest run` → 全テスト pass、スナップショット更新なし（`vitest -u` 禁止）
- **CHECK-B**: `npx tsc --noEmit` → エラー0
- **CHECK-C**: `npm run build` → 成功
- **AGENTS.md**: コードを書く前に `node_modules/next/dist/docs/` の該当ガイドを読む（本フェーズは新規ルート追加がないため、既存規約の範囲）

---

## 2. 項目0: 安全網

### GROW-00: ブランチ作成とベースライン

```
cd D:\Dev\solavatar
git status --short        # 「?? plan/grow_nft_plan.md」1件のみであること。違ったら中断して報告
git add plan/grow_nft_plan.md
git commit -m "docs: add grow-nft (phase 3) plan"
git switch -c feature/grow-nft
npx vitest run            # 77件全pass を確認
npx tsc --noEmit          # エラー0 を確認
npm run build             # 成功を確認
```

- 完了条件: `git branch --show-current` が `feature/grow-nft`、3コマンド green。満たせなければ中断して報告。

---

## 3. 作業項目リスト（実行順・1項目=1コミット・コミットメッセージは `GROW-xx: <要約>`）

### GROW-01: アセット検索ヘルパー + 純関数テスト
- **新規** `src/lib/nft/assets.ts`（全文）:
```ts
import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { fetchAssetsByOwner, mplCore } from '@metaplex-foundation/mpl-core';
import { SOLANA_RPC_URL } from './config';

export interface OwnedAvatarAsset {
  assetAddress: string;
  name: string;
  uri: string;
}

/**
 * True when `uri` is a Solavatar metadata URI for `address`,
 * regardless of which origin (localhost or deployed URL) minted it.
 */
export function isAvatarAssetUri(uri: string, address: string): boolean {
  return uri.endsWith(`/api/nft/${encodeURIComponent(address)}`);
}

/**
 * Find the connected wallet's already-minted avatar NFT for `address`.
 * Uses mpl-core's GPA-based owner scan (no DAS needed). Client-side only.
 * Returns the first match or null.
 */
export async function findAvatarAsset(
  owner: string,
  address: string,
): Promise<OwnedAvatarAsset | null> {
  const umi = createUmi(SOLANA_RPC_URL).use(mplCore());
  const assets = await fetchAssetsByOwner(umi, owner, {
    skipDerivePlugins: true,
  });
  const hit = assets.find((a) => isAvatarAssetUri(a.uri, address));
  if (!hit) return null;
  return {
    assetAddress: hit.publicKey.toString(),
    name: hit.name,
    uri: hit.uri,
  };
}
```
- **新規** `src/lib/nft/assets.test.ts`（全文。ネットワークに触れない純関数のみテスト）:
```ts
import { describe, expect, test } from 'vitest';
import { isAvatarAssetUri } from './assets';

const ADDR = 'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK';

describe('isAvatarAssetUri', () => {
  test('matches regardless of origin', () => {
    expect(isAvatarAssetUri(`http://localhost:3000/api/nft/${ADDR}`, ADDR)).toBe(true);
    expect(isAvatarAssetUri(`https://solavatar.vercel.app/api/nft/${ADDR}`, ADDR)).toBe(true);
  });

  test('rejects other addresses and unrelated uris', () => {
    expect(isAvatarAssetUri(`https://solavatar.vercel.app/api/nft/${ADDR}`, '5Q544fKrFoe6tsEbD7S8EmxGTJYAKtTVhAW5Q5pge4j1')).toBe(false);
    expect(isAvatarAssetUri('https://example.com/metadata.json', ADDR)).toBe(false);
    expect(isAvatarAssetUri(`https://x.test/api/nft/${ADDR}/image`, ADDR)).toBe(false);
  });
});
```
- **完了条件**: CHECK-A（+2件で79件全pass）、CHECK-B、CHECK-C。
- **依存**: GROW-00

### GROW-02: NFT更新関数（クライアント専用）
- **新規** `src/lib/nft/update.ts`（全文）:
```ts
import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { publicKey, signerIdentity } from '@metaplex-foundation/umi';
import { base58 } from '@metaplex-foundation/umi/serializers';
import {
  fetchAsset,
  mplCore,
  update,
  updatePlugin,
} from '@metaplex-foundation/mpl-core';
import { createSignerFromWalletAdapter } from '@metaplex-foundation/umi-signer-wallet-adapters';
import type { WalletAdapter } from '@solana/wallet-adapter-base';
import type { PhantomProvider } from '@/components/wallet/usePhantom';
import type { NftMetadata } from './metadata';
import { appBaseUrl, SOLANA_RPC_URL } from './config';

export interface UpdateResult {
  signature: string;
  assetAddress: string;
  newName: string;
}

/**
 * Refresh an already-minted avatar NFT to the wallet's current stats:
 * updates on-chain name + uri (heals localhost URIs after deploy) and
 * replaces the Attributes plugin list. One Phantom signature.
 * The connected wallet must be the asset's update authority (= its minter).
 */
export async function updateAvatarNft(
  provider: PhantomProvider,
  address: string,
  assetAddress: string,
): Promise<UpdateResult> {
  const origin = appBaseUrl();
  const metadataUri = `${origin}/api/nft/${encodeURIComponent(address)}`;

  const res = await fetch(metadataUri, { cache: 'no-store' });
  if (!res.ok) throw new Error(`metadata fetch failed: ${res.status}`);
  const meta = (await res.json()) as NftMetadata;

  const umi = createUmi(SOLANA_RPC_URL).use(mplCore());
  umi.use(
    signerIdentity(
      createSignerFromWalletAdapter(provider as unknown as WalletAdapter),
    ),
  );

  const asset = await fetchAsset(umi, publicKey(assetAddress));

  const builder = update(umi, {
    asset,
    name: meta.name,
    uri: metadataUri,
  }).add(
    updatePlugin(umi, {
      asset: asset.publicKey,
      plugin: {
        type: 'Attributes',
        attributeList: meta.attributes.map((a) => ({
          key: String(a.trait_type),
          value: String(a.value),
        })),
      },
    }),
  );

  const result = await builder.sendAndConfirm(umi);

  return {
    signature: base58.deserialize(result.signature)[0],
    assetAddress,
    newName: meta.name,
  };
}
```
- **完了条件**: CHECK-B、CHECK-C。
- **依存**: GROW-01

### GROW-03: MintButton をミント/更新の2モード対応に全面改訂
- **変更** `src/components/MintButton.tsx` — **ファイル全体を以下で置き換える**:
```tsx
'use client';

import { useEffect, useState } from 'react';
import { usePhantom, getPhantomProvider } from './wallet/usePhantom';
import { mintAvatarNft } from '@/lib/nft/mint';
import { updateAvatarNft } from '@/lib/nft/update';
import { findAvatarAsset, type OwnedAvatarAsset } from '@/lib/nft/assets';
import { explorerAddressUrl, SOLANA_CLUSTER } from '@/lib/nft/config';
import { shortAddress } from '@/lib/labels';

interface Props {
  /** The wallet address whose avatar is shown on this page. */
  address: string;
  /** Demo pages cannot mint. */
  demoMode: boolean;
}

type Busy = 'idle' | 'checking' | 'minting' | 'updating';

export function MintButton({ address, demoMode }: Props) {
  const { installed, connectedAddress, connecting, connect, disconnect } = usePhantom();
  const [busy, setBusy] = useState<Busy>('idle');
  // undefined = not checked yet, null = none minted, object = minted
  const [owned, setOwned] = useState<OwnedAvatarAsset | null | undefined>(undefined);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isOwner = connectedAddress !== null && connectedAddress === address;

  // When the owner connects, look up whether this avatar is already minted.
  useEffect(() => {
    if (!isOwner || connectedAddress === null) {
      setOwned(undefined);
      return;
    }
    let cancelled = false;
    setBusy('checking');
    findAvatarAsset(connectedAddress, address)
      .then((a) => {
        if (!cancelled) setOwned(a);
      })
      .catch(() => {
        if (!cancelled) setOwned(null); // scan failure -> allow minting
      })
      .finally(() => {
        if (!cancelled) setBusy('idle');
      });
    return () => {
      cancelled = true;
    };
  }, [isOwner, connectedAddress, address]);

  if (demoMode) return null;

  const handleMint = async () => {
    const provider = getPhantomProvider();
    if (!provider) return;
    setBusy('minting');
    setError(null);
    setMessage(null);
    try {
      const r = await mintAvatarNft(provider, address);
      setOwned({ assetAddress: r.assetAddress, name: '', uri: '' });
      setMessage(`✅ ミント完了！`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy('idle');
    }
  };

  const handleUpdate = async () => {
    const provider = getPhantomProvider();
    if (!provider || !owned) return;
    setBusy('updating');
    setError(null);
    setMessage(null);
    try {
      const r = await updateAvatarNft(provider, address, owned.assetAddress);
      setMessage(`✅ 更新完了！（${r.newName}）`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy('idle');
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

          {isOwner && busy === 'checking' && (
            <p className="text-xs text-muted">ミント状況を確認中…</p>
          )}

          {isOwner && busy !== 'checking' && owned === null && (
            <button type="button" onClick={handleMint} disabled={busy !== 'idle'} className="pixel-btn px-5 py-2 text-xs self-start">
              {busy === 'minting' ? '⏳ ミント中…（Phantomで承認してください）' : '⚡ このアバターをNFTにミント'}
            </button>
          )}

          {isOwner && busy !== 'checking' && owned != null && (
            <div className="flex flex-col gap-2">
              <p className="text-xs text-muted">
                🎖 このアバターはミント済み{' '}
                <a href={explorerAddressUrl(owned.assetAddress)} target="_blank" rel="noreferrer" className="text-accent underline">
                  Explorerで見る
                </a>
              </p>
              <button type="button" onClick={handleUpdate} disabled={busy !== 'idle'} className="pixel-btn px-5 py-2 text-xs self-start">
                {busy === 'updating' ? '⏳ 更新中…（Phantomで承認してください）' : '🔄 NFTを最新ステータスに更新'}
              </button>
            </div>
          )}

          {message && <p className="text-xs text-accent">{message}</p>}
          {error && <p className="text-xs text-danger break-all">✖ 失敗: {error}</p>}
        </div>
      )}
    </div>
  );
}
```
- `src/app/w/[address]/page.tsx` は**変更不要**（props は既存のまま）。
- **完了条件**: CHECK-A、CHECK-B、CHECK-C。CHECK-D — `npm run dev` で `/w/demo:og` に `MINT AS NFT` が出ない（デモ非表示のまま）こと。
- **依存**: GROW-02

### GROW-04: README 更新
- **変更** `README.md`:
  1. 「しくみ」節のNFTミントの箇条書きを以下で置き換え:
```
- **NFTミント/更新（Devnet）**: Phantomを接続すると、自分のウォレットのアバターを Metaplex Core NFT としてミント可能。ミント済みの場合は「🔄 NFTを最新ステータスに更新」でオンチェーンの名前・Attributes を現在の育成状況に追従できる（署名は保有者のPhantom、サーバーは鍵を持たない）。メタデータ・画像は `/api/nft/[address]` が動的生成
```
  2. 「ロードマップ」を更新: Phase 2 を「完了（ミント+保有者更新）」とし、Phase 3 候補として「Core Collection化 / Helius Webhookによる自動更新 / Mainnet移行」を列挙。
- **完了条件**: CHECK-C。
- **依存**: GROW-03

---

## 4. 実行順トレース（検証済み）

`00`（安全網）→ `01`（検索ヘルパー。純関数テスト付き）→ `02`（更新関数。01と独立だが直列で）→ `03`（UI改訂。01/02 の関数を使用）→ `04`（README）。
前提破壊チェック: GROW-03 が import する `findAvatarAsset`/`updateAvatarNft` は 01/02 で作成 ✓ / page.tsx の props (`address`/`demoMode`) は不変なのでサーバー側変更なし ✓ / mpl-core API は v1.10.0 実物の `.d.ts` で検証済み ✓

---

## 5. デプロイ手順（人間が実施。コード作業完了後）

1. GitHub にリポジトリを push（`feature/grow-nft` を master にマージするかは任意。Vercel はブランチ指定デプロイも可）。
2. https://vercel.com で Import → 環境変数を設定:
   - `HELIUS_API_KEY` = （手元の .env と同じ値）
   - `BIRDEYE_API_KEY` = （任意）
   - `NEXT_PUBLIC_APP_URL` = `https://<プロジェクト名>.vercel.app`（**デプロイ後に確定するURLを設定して再デプロイ**。NEXT_PUBLIC_ はビルド時埋め込みのため設定後の再ビルドが必須）
   - `NEXT_PUBLIC_SOLANA_RPC_URL` / `NEXT_PUBLIC_SOLANA_CLUSTER` は未設定のまま（devnet既定）
3. デプロイ完了後、`https://<URL>/api/nft/demo:og/image` をブラウザで開き画像が表示されることを確認。
4. **ローカルの `.env` にも** `NEXT_PUBLIC_APP_URL=https://<URL>` を追記（以後 localhost からのミント/更新も公開URIを埋め込むようになる）。

## 6. 検証プラン

### 自動検証（Geminiが必ず実行）
1. CHECK-A: **79件全pass**（既存77 + GROW-01の2件）、スナップショット無更新
2. CHECK-B / CHECK-C
3. `npm run dev` → `curl -s http://localhost:3000/w/demo:og` に `MINT AS NFT` が含まれない

### 手動検証（人間がPhantomで実施。デプロイ後の本命確認）
1. デプロイ済みURL `/w/<自分のアドレス>` を開き Phantom 接続 → 「ミント状況を確認中…」→ **ミント済みなら「🔄 更新」ボタン、未ミントなら「⚡ ミント」ボタン**が出る
2. （Phase 2 で localhost ミント済みの場合）「🔄 NFTを最新ステータスに更新」→ Phantom承認 → 成功後、Explorer で `uri` が**公開URLに書き換わっている**ことを確認（localhost URI の修復）
3. しばらく待って Phantom のコレクタブルで**画像・名前が表示される**ことを確認（Phantomのメタデータキャッシュで反映に時間がかかる場合あり）
4. 新規ウォレットで新規ミント → リロード → 「ミント済み」表示に変わること（重複ミント防止）
5. 異常系: 更新署名をキャンセル → エラー表示後に再試行できること

---

## 7. やらないことリスト（実行者への禁止事項）

1. `vitest -u` の実行。
2. 新規パッケージの追加（**本フェーズは追加ゼロ**。既存の umi / mpl-core / web3.js だけで完結する）。
3. Helius Webhook / cron による自動更新の実装（サーバー秘密鍵管理が必要になるため次フェーズ以降の判断。README のロードマップ記載に留める）。
4. Core Collection 化・ロイヤリティ設定（次フェーズ候補）。
5. Mainnet への切替（env 既定値は devnet のまま）。
6. 既存 lib（scoring / skinGenerator / metrics / prices / report 等）と `page.tsx` の変更。今回触ってよいのは §3 に列挙した新規3ファイル + MintButton.tsx + README のみ。
7. 掲載コードの構造的な書き換え（唯一の例外: tsc が落ちた場合の mpl-core API 名の実物合わせ。§1-3 の手順で）。
8. 設定ファイル変更（next.config.ts / tsconfig.json / eslint / vitest 設定）。
9. master へのマージ・push（デプロイ用の push は人間が §5 で判断して行う）。
10. `plan/` 配下の既存文書の編集・削除。

---

## 8. 実行者への指示文（このままコピペして渡す）

```
あなたは D:\Dev\solavatar の実装担当です。
plan/grow_nft_plan.md（本計画書）に従って、NFTの「ミント済み検知」と
「保有者による更新」機能を実装してください。§5（デプロイ）は人間が行うため対象外です。

ルール:
1. まず計画書の §1（現状理解）とリポジトリ直下の AGENTS.md を読むこと。
2. 項目は GROW-00 から記載順に、1項目ずつ実施する。並行作業・先回り禁止。
3. 1項目 = 1コミット。コミットメッセージは「GROW-xx: <変更の要約>」。
   計画にないファイルへの変更をコミットに含めない。
4. 計画書に全文が掲載されているファイルは、その内容をそのまま使う。
   自分の判断でコードを「改善」しない（許されるのは §1-3 記載のAPI名の実物合わせのみ）。
5. 各項目の「完了条件」のコマンドをすべて実行し、期待結果を確認してからコミットする。
   確認せずに完了と報告することを禁止する。
6. 完了条件を満たせない場合: 2回まで原因調査・修正を試み、それでも満たせなければ
   git restore . で作業ツリーを戻し、「どの項目で・何を試し・何が起きたか」を報告して停止する。
7. vitest -u の実行を禁止する。
8. 計画書 §7「やらないことリスト」に該当する変更は、良い改善に見えても行わない。
9. 全項目完了後、git log --oneline のコミット一覧、npx vitest run / npx tsc --noEmit /
   npm run build の結果、§6 の自動検証結果、および §5 と §6 の手動チェックリスト
   （人間が実施する項目）を添えて報告する。
```
