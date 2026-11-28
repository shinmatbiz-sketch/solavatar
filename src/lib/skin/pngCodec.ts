import { deflateSync, inflateSync } from 'node:zlib';

export interface DecodedPng {
  width: number;
  height: number;
  rgba: Uint8Array;
}

const PNG_SIGNATURE = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);

// CRC32 table
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    if (c & 1) {
      c = 0xedb88320 ^ (c >>> 1);
    } else {
      c = c >>> 1;
    }
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf: Uint8Array, start = 0, length = buf.length - start): number {
  let c = 0xffffffff;
  const end = start + length;
  for (let i = start; i < end; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function paethPredictor(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function writeUint32BE(buf: Uint8Array, offset: number, value: number): void {
  buf[offset] = (value >>> 24) & 0xff;
  buf[offset + 1] = (value >>> 16) & 0xff;
  buf[offset + 2] = (value >>> 8) & 0xff;
  buf[offset + 3] = value & 0xff;
}

function readUint32BE(buf: Uint8Array, offset: number): number {
  return (
    ((buf[offset] << 24) |
      (buf[offset + 1] << 16) |
      (buf[offset + 2] << 8) |
      buf[offset + 3]) >>>
    0
  );
}

function makeChunk(typeStr: string, data: Uint8Array): Uint8Array {
  const len = data.length;
  const chunk = new Uint8Array(4 + 4 + len + 4);
  writeUint32BE(chunk, 0, len);
  for (let i = 0; i < 4; i++) {
    chunk[4 + i] = typeStr.charCodeAt(i);
  }
  chunk.set(data, 8);
  // CRC covers chunk type and chunk data
  const crcVal = crc32(chunk, 4, 4 + len);
  writeUint32BE(chunk, 8 + len, crcVal);
  return chunk;
}

/**
 * Encodes raw RGBA bytes into a standard 8-bit PNG file.
 */
export function encodePngRgba(
  width: number,
  height: number,
  rgba: Uint8Array | number[],
): Uint8Array {
  if (width <= 0 || height <= 0) {
    throw new Error(`Invalid dimensions: ${width}x${height}`);
  }
  const rawBytes = rgba instanceof Uint8Array ? rgba : new Uint8Array(rgba);
  const expectedLen = width * height * 4;
  if (rawBytes.length !== expectedLen) {
    throw new Error(
      `RGBA buffer length ${rawBytes.length} does not match ${width}x${height}*4 = ${expectedLen}`,
    );
  }

  // 1. IHDR
  const ihdrData = new Uint8Array(13);
  writeUint32BE(ihdrData, 0, width);
  writeUint32BE(ihdrData, 4, height);
  ihdrData[8] = 8; // bit depth: 8
  ihdrData[9] = 6; // color type: 6 (RGBA)
  ihdrData[10] = 0; // compression method: 0 (deflate)
  ihdrData[11] = 0; // filter method: 0
  ihdrData[12] = 0; // interlace: 0 (none)
  const ihdrChunk = makeChunk('IHDR', ihdrData);

  // 2. Scanlines with filter byte 0 (None)
  const rowSize = width * 4;
  const scanlines = new Uint8Array(height * (1 + rowSize));
  for (let y = 0; y < height; y++) {
    const scanlineOffset = y * (1 + rowSize);
    scanlines[scanlineOffset] = 0; // Filter: None
    const srcOffset = y * rowSize;
    scanlines.set(
      rawBytes.subarray(srcOffset, srcOffset + rowSize),
      scanlineOffset + 1,
    );
  }

  // 3. Compress IDAT
  const compressedData = deflateSync(scanlines);
  const idatChunk = makeChunk('IDAT', compressedData);

  // 4. IEND
  const iendChunk = makeChunk('IEND', new Uint8Array(0));

  // Assemble file
  const totalLength =
    PNG_SIGNATURE.length +
    ihdrChunk.length +
    idatChunk.length +
    iendChunk.length;
  const png = new Uint8Array(totalLength);
  let offset = 0;

  png.set(PNG_SIGNATURE, offset);
  offset += PNG_SIGNATURE.length;

  png.set(ihdrChunk, offset);
  offset += ihdrChunk.length;

  png.set(idatChunk, offset);
  offset += idatChunk.length;

  png.set(iendChunk, offset);

  return png;
}

/**
 * Decodes 8-bit RGBA or RGB PNG into raw RGBA bytes. Supports PNG filter types 0..4.
 */
export function decodePngRgba(pngBytes: Uint8Array): DecodedPng {
  if (pngBytes.length < 8) {
    throw new Error('PNG data too short');
  }

  // Verify signature
  for (let i = 0; i < 8; i++) {
    if (pngBytes[i] !== PNG_SIGNATURE[i]) {
      throw new Error('Invalid PNG signature');
    }
  }

  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idatParts: Uint8Array[] = [];

  let offset = 8;
  while (offset + 8 <= pngBytes.length) {
    const chunkLen = readUint32BE(pngBytes, offset);
    const chunkType = String.fromCharCode(
      pngBytes[offset + 4],
      pngBytes[offset + 5],
      pngBytes[offset + 6],
      pngBytes[offset + 7],
    );
    const dataStart = offset + 8;
    const dataEnd = dataStart + chunkLen;
    if (dataEnd + 4 > pngBytes.length) {
      throw new Error(`Corrupted PNG: chunk ${chunkType} exceeds buffer`);
    }

    // Verify CRC
    const expectedCrc = readUint32BE(pngBytes, dataEnd);
    const actualCrc = crc32(pngBytes, offset + 4, 4 + chunkLen);
    if (expectedCrc !== actualCrc) {
      throw new Error(`CRC mismatch in chunk ${chunkType}`);
    }

    if (chunkType === 'IHDR') {
      width = readUint32BE(pngBytes, dataStart);
      height = readUint32BE(pngBytes, dataStart + 4);
      bitDepth = pngBytes[dataStart + 8];
      colorType = pngBytes[dataStart + 9];

      if (bitDepth !== 8) {
        throw new Error(`Unsupported PNG bit depth: ${bitDepth}`);
      }
      if (colorType !== 6 && colorType !== 2) {
        throw new Error(`Unsupported PNG color type: ${colorType} (only RGB/RGBA supported)`);
      }
    } else if (chunkType === 'IDAT') {
      idatParts.push(pngBytes.subarray(dataStart, dataEnd));
    } else if (chunkType === 'IEND') {
      break;
    }

    offset = dataEnd + 4; // Skip data + CRC
  }

  if (width === 0 || height === 0) {
    throw new Error('Missing or invalid IHDR chunk in PNG');
  }

  // Concatenate IDAT
  const totalIdatLen = idatParts.reduce((sum, p) => sum + p.length, 0);
  const allIdat = new Uint8Array(totalIdatLen);
  let idatOffset = 0;
  for (const part of idatParts) {
    allIdat.set(part, idatOffset);
    idatOffset += part.length;
  }

  const decompressed = inflateSync(allIdat);
  const channels = colorType === 6 ? 4 : 3;
  const bpp = channels;
  const rowBytes = width * bpp;
  const expectedDecompressed = height * (1 + rowSizeCalculated(width, channels));

  function rowSizeCalculated(w: number, c: number): number {
    return w * c;
  }

  if (decompressed.length !== expectedDecompressed) {
    throw new Error(
      `Decompressed IDAT size ${decompressed.length} does not match expected ${expectedDecompressed}`,
    );
  }

  const rgba = new Uint8Array(width * height * 4);
  let priorRow = new Uint8Array(rowBytes);
  const currentRow = new Uint8Array(rowBytes);

  let decOffset = 0;
  for (let y = 0; y < height; y++) {
    const filter = decompressed[decOffset++];
    for (let x = 0; x < rowBytes; x++) {
      const raw = decompressed[decOffset++];
      const left = x >= bpp ? currentRow[x - bpp] : 0;
      const up = priorRow[x];
      const upLeft = x >= bpp ? priorRow[x - bpp] : 0;

      let val = 0;
      switch (filter) {
        case 0: // None
          val = raw;
          break;
        case 1: // Sub
          val = (raw + left) & 0xff;
          break;
        case 2: // Up
          val = (raw + up) & 0xff;
          break;
        case 3: // Average
          val = (raw + Math.floor((left + up) / 2)) & 0xff;
          break;
        case 4: // Paeth
          val = (raw + paethPredictor(left, up, upLeft)) & 0xff;
          break;
        default:
          throw new Error(`Unknown PNG filter type: ${filter}`);
      }
      currentRow[x] = val;
    }

    // Convert currentRow to RGBA
    const outRowOffset = y * width * 4;
    if (channels === 4) {
      rgba.set(currentRow, outRowOffset);
    } else {
      // RGB -> RGBA
      for (let px = 0; px < width; px++) {
        const srcI = px * 3;
        const dstI = outRowOffset + px * 4;
        rgba[dstI] = currentRow[srcI];
        rgba[dstI + 1] = currentRow[srcI + 1];
        rgba[dstI + 2] = currentRow[srcI + 2];
        rgba[dstI + 3] = 255;
      }
    }

    priorRow = new Uint8Array(currentRow);
  }

  return { width, height, rgba };
}
