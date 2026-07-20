# Mainnet NFTミント失敗の対処計画

実行担当: Gemini（このファイルだけで作業できるよう自己完結で記述）
作成: 2026-07-20 / 作成者: Claude（原因分析済み）

## 症状

メインネット設定でミントすると以下で失敗:

```
Simulation failed. Message: Transaction simulation failed:
Attempt to debit an account but found no record of a prior credit.. Logs: [].
```

## 原因（確定済みの分析）

このエラーはSolanaの定型エラーで、**fee payer（接続中のPhantomウォレット）の残高が、トランザクション送信先クラスタ上で0（＝アカウント未作成）** という意味。コード上の事実:

- RPCは `src/lib/nft/config.ts` の `SOLANA_RPC_URL`（`NEXT_PUBLIC_SOLANA_RPC_URL`、既定はdevnet公共RPC）で決まり、mint/update/assetsの3ファイルすべてが同じ値を使う（クラスタ不整合はコード内には無い）
- ミントは `src/lib/nft/mint.ts` でMetaplex Core `create()` を実行。接続ウォレットがfee payerかつrent（約0.004 SOL）の支払い元
- つまり「mainnet RPCに向けたが、ウォレットにmainnet SOLが1 lamportも無い」状態。devnetでのミント実績はmainnetでは無関係

## Phase 1: 即時対処（コード変更なし）— まずこれだけでミントは通る

1. **ウォレットにmainnet SOLを入金する**（最重要）
   - 必要額: Core assetのrent 約0.004 SOL + 手数料。**0.01 SOLあれば十分**
   - 入金後、https://explorer.solana.com/address/<ウォレットアドレス> で残高を確認
   - ※入金は人間（ウォレット所有者）が行う。AIは実施しないこと
2. **Vercelの環境変数を確認・設定**（Vercelダッシュボード → Settings → Environment Variables）
   - `NEXT_PUBLIC_SOLANA_RPC_URL`: mainnet用RPC。**公共RPC `api.mainnet-beta.solana.com` は sendTransaction が制限されるため不可**。HeliusのmainnetエンドポイントHTTPS URLを設定する
     - 注意: `NEXT_PUBLIC_` はブラウザに露出する。HeliusダッシュボードでそのAPIキーに **Allowed Origins（solavatar.vercel.appのみ）** を設定した専用キーを使うこと。サーバー用 `HELIUS_API_KEY` を使い回さない
   - `NEXT_PUBLIC_SOLANA_CLUSTER`: `mainnet-beta`（explorerリンクとUI表示の整合用）
3. 再デプロイして、ミントを1回実行して確認

## Phase 2: コード改善（再発防止・UX）

### 2-1. プリフライト残高チェック

`src/lib/nft/mint.ts` の `create()` 実行前に残高を確認し、不足時は分かりやすい日本語エラーを投げる:

```ts
const MIN_LAMPORTS = 5_000_000n; // 0.005 SOL
const balance = await umi.rpc.getBalance(umi.identity.publicKey);
if (balance.basisPoints < MIN_LAMPORTS) {
  throw new Error(
    `ウォレットのSOL残高が不足しています（${SOLANA_CLUSTER}）。` +
    `ミントには約0.005 SOL必要です。入金してから再試行してください。`,
  );
}
```

`update.ts` にも同様のチェック（更新は安いので 0.001 SOL 程度でよい）。

### 2-2. エラーメッセージの整形

`src/components/MintButton.tsx` の catch で、生のsimulationエラーを表示せずマッピングする:

- `no record of a prior credit` → 「SOL残高がありません（クラスタ: {SOLANA_CLUSTER}）。ウォレットに入金してください」
- `User rejected` → 「Phantomで承認がキャンセルされました」
- `blockhash` を含む → 「時間切れです。もう一度お試しください」
- その他 → 従来どおりメッセージ表示

### 2-3. mainnet時の注意表示

`MintButton.tsx` のカード内に、`SOLANA_CLUSTER === 'mainnet-beta'` のときだけ表示:
「⚠ メインネットです。ミントには実費（約0.004 SOL + 手数料）がかかります」

### 2-4. .env.example の追記

「--- NFTミント（Devnet） ---」セクションに mainnet 設定例を追記:

```
# mainnetで運用する場合の例:
# NEXT_PUBLIC_SOLANA_RPC_URL=https://mainnet.helius-rpc.com/?api-key=<Origin制限付きキー>
# NEXT_PUBLIC_SOLANA_CLUSTER=mainnet-beta
```

## Phase 3: 検証

1. `npm run lint` / `npm run test` / `npm run build` がすべて成功すること
2. ローカル（env未設定=devnet既定）でデモページと実アドレスページが従来どおり動くこと（回帰確認）
3. 残高0のウォレットで新しい日本語エラー（2-1/2-2）が表示されること
4. mainnet: 入金済みウォレットでミント1回 → 「✅ ミント完了！」→ Explorerリンク（mainnet-beta）でasset確認
5. ミント済み状態の再訪で「🎖 ミント済み」表示と「NFTを最新ステータスに更新」が動くこと

## 注意事項（実行AIへ）

- このリポジトリはNext.js 16（破壊的変更あり）。コードを書く前に `node_modules/next/dist/docs/` の該当ガイドを読むこと（AGENTS.md参照）
- 秘密鍵・シードフレーズを扱う作業は一切ない。入金はウォレット所有者が行う
- `HELIUS_API_KEY`（サーバー用）をクライアント側環境変数に流用しないこと
- コミットメッセージは英語。UI文言は日本語（ひらがな多めのトーンを維持）
