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
