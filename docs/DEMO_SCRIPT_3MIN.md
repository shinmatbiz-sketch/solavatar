# Solavatar (`/companion`) — 3分デモ動画収録台本（Consumer Apps トラック用）

締切：**2026-12-15 23:59 UTC**（推奨録画長：**2分20秒〜2分45秒**、3分厳守）

---

## タイムテーブル台本（英語読み上げ例＋操作ガイド）

### 0:00 – 0:25｜イントロ：Solavatar と新機能「Token Check」
* **画面**：`http://localhost:3000/w/demo:degen`（または `/companion`）を見せ、アバターから「Token Check」へシームレスにつながる構成を紹介。
* **話す内容（例）**：
  > "Hi judges, this is **Solavatar** — a friendly Solana companion that turns your wallet history into an evolving 2D and 3D pixel avatar.
  > Built from December 1st for the CoinGecko Consumer Apps track, we added **Solavatar Token Check**, a plain-English pre-swap safety companion designed so someone brand-new to crypto can check any Solana token without help."

### 0:25 – 1:10｜初心者向けトークン安全チェック（`/companion`）
* **画面**：上部ナビから **TOKEN CHECK (`/companion`)** へ移動し、今日の Solana 市場ムードバナー、`SOL` や `JUP` の1タップ診断、`Looks Healthy`（🟢 Green Signal）、4つの日常語チェックカード、24時間スパークラインを見せる。
* **話す内容（例）**：
  > "First, the top banner reads CoinGecko's live Solana market pulse and greets the user with a simple weather mood.
  > Clicking any preset or trending token — like SOL or JUP — queries CoinGecko's Onchain API and Solana Mainnet RPC in the background, and translates liquidity depth, pool age, 24-hour buy-sell balance, and Mint or Freeze permissions into a clear Green, Yellow, or Red signal in plain English."

### 1:10 – 1:50｜現地通貨計算機 & 話題トークンの注意チェック
* **画面**：通貨ボタンを `JPY`（または `EUR`）に切り替え、「How much do I get?」に金額（例：`10000` JPY）を入力して受取枚数・プール影響度を見せる。次に Trending トークンの1つをクリックし、もし新しめのトークンで 🟡 Caution や 🔴 High Risk が出ればそれを映す。
* **話す内容（例）**：
  > "Beginners don't think in token decimals. With one tap, they can switch between USD, JPY, and EUR, type how much they plan to spend, and immediately see estimated tokens received plus whether their trade size is safe for the pool's liquidity."

### 1:50 – 2:30｜既存アバター機能との統合（Status Sheet & 3D Arena）
* **画面**：`/w/demo:degen` に戻り、Holdings テーブル各行の `Check` ボタンから `/companion` へ飛べる連携を見せ、最後に `/playground` の 3D VS Arena を数秒動かして締めくくる。
* **話す内容（例）**：
  > "Token Check also connects directly to every token inside a user's Solavatar Status Sheet, and users can jump into our deterministic 3D VS Arena anytime.
  > All CoinGecko API keys remain strictly server-side, and our safety logic and data normalizers are verified with Vitest unit tests. Thank you!"
