import { describe, expect, it } from 'vitest';
import { encodePngRgba, decodePngRgba } from './pngCodec';

describe('pngCodec — 64x64 and 64x32 RGBA roundtrip', () => {
  it('encodes and decodes 64x64 RGBA pixels with exact byte equality', () => {
    const width = 64;
    const height = 64;
    const rgba = new Uint8Array(width * height * 4);

    for (let i = 0; i < rgba.length; i++) {
      rgba[i] = (i * 37 + 13) & 0xff;
    }

    const pngBytes = encodePngRgba(width, height, rgba);
    expect(pngBytes.length).toBeGreaterThan(0);
    // Check PNG signature
    expect(Array.from(pngBytes.subarray(0, 8))).toEqual([
      137, 80, 78, 71, 13, 10, 26, 10,
    ]);

    const decoded = decodePngRgba(pngBytes);
    expect(decoded.width).toBe(width);
    expect(decoded.height).toBe(height);
    expect(decoded.rgba).toEqual(rgba);
  });

  it('encodes and decodes 64x32 RGBA pixels (legacy skin size)', () => {
    const width = 64;
    const height = 32;
    const rgba = new Uint8Array(width * height * 4);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        rgba[idx] = x * 4;
        rgba[idx + 1] = y * 8;
        rgba[idx + 2] = (x + y) * 2;
        rgba[idx + 3] = (x + y) % 2 === 0 ? 255 : 0; // with transparency
      }
    }

    const png = encodePngRgba(width, height, rgba);
    const decoded = decodePngRgba(png);

    expect(decoded.width).toBe(width);
    expect(decoded.height).toBe(height);
    expect(decoded.rgba).toEqual(rgba);
  });

  it('throws an error on invalid PNG signature', () => {
    const invalidBytes = new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(() => decodePngRgba(invalidBytes)).toThrow('Invalid PNG signature');
  });

  it('throws an error on truncated data', () => {
    const width = 8;
    const height = 8;
    const rgba = new Uint8Array(width * height * 4);
    const validPng = encodePngRgba(width, height, rgba);
    const truncated = validPng.subarray(0, 20);

    expect(() => decodePngRgba(truncated)).toThrow();
  });

  it('throws an error when buffer length does not match dimensions * 4', () => {
    const rgba = new Uint8Array(10);
    expect(() => encodePngRgba(64, 64, rgba)).toThrow('does not match');
  });

  it('throws an error on invalid dimensions', () => {
    const rgba = new Uint8Array(0);
    expect(() => encodePngRgba(0, 64, rgba)).toThrow('Invalid dimensions');
  });
});
