import { describe, expect, test } from 'vitest';
import { normalizeDasAssets } from './tokens';

const fungibleItem = {
  interface: 'FungibleToken',
  id: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
  content: {
    metadata: { name: 'Jupiter', symbol: 'JUP' },
    links: { image: 'https://example.com/jup.png' },
  },
  token_info: {
    symbol: 'JUP',
    balance: 1_500_000,
    decimals: 6,
    price_info: { price_per_token: 0.8, total_price: 1.2, currency: 'USDC' },
  },
};

const nftItem = {
  interface: 'V1_NFT',
  id: 'nft111',
  content: { metadata: { name: 'Some NFT', symbol: 'NFT' } },
};

describe('normalizeDasAssets', () => {
  test('maps fungible tokens with price info', () => {
    const holdings = normalizeDasAssets([fungibleItem], null);
    expect(holdings).toHaveLength(1);
    expect(holdings[0]).toMatchObject({
      mint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
      symbol: 'JUP',
      name: 'Jupiter',
      amount: 1.5,
      priceUsd: 0.8,
      valueUsd: 1.2,
    });
  });

  test('includes native SOL from nativeBalance, sorted by value desc', () => {
    const holdings = normalizeDasAssets([fungibleItem], {
      lamports: 2_000_000_000,
      price_per_sol: 150,
      total_price: 300,
    });
    expect(holdings[0]).toMatchObject({
      mint: 'native',
      symbol: 'SOL',
      amount: 2,
      valueUsd: 300,
    });
    expect(holdings[1].symbol).toBe('JUP');
  });

  test('skips non-fungible assets and zero balances', () => {
    const zero = {
      ...fungibleItem,
      id: 'zero',
      token_info: { ...fungibleItem.token_info, balance: 0 },
    };
    const holdings = normalizeDasAssets([nftItem, zero], null);
    expect(holdings).toHaveLength(0);
  });

  test('tolerates tokens without price info', () => {
    const noPrice = {
      ...fungibleItem,
      id: 'nopricemint',
      token_info: { symbol: 'XYZ', balance: 500, decimals: 2 },
    };
    const [h] = normalizeDasAssets([noPrice], null);
    expect(h.amount).toBe(5);
    expect(h.priceUsd).toBeNull();
    expect(h.valueUsd).toBeNull();
  });
});
