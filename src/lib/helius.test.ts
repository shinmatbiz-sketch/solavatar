import { describe, expect, test } from 'vitest';
import { normalizeHeliusTx } from './helius';

describe('normalizeHeliusTx', () => {
  test('maps a Helius enhanced tx into a TxRecord', () => {
    const raw = {
      signature: 'sig1',
      timestamp: 1752800000,
      type: 'SWAP',
      source: 'JUPITER',
      fee: 5000,
      instructions: [
        { programId: 'JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4' },
        { programId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA' },
      ],
    };
    expect(normalizeHeliusTx(raw)).toEqual({
      signature: 'sig1',
      timestamp: 1752800000,
      type: 'SWAP',
      source: 'JUPITER',
      fee: 5000,
      programIds: [
        'JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4',
        'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
      ],
    });
  });

  test('tolerates missing optional fields', () => {
    const rec = normalizeHeliusTx({ signature: 's', timestamp: 1 });
    expect(rec.type).toBe('UNKNOWN');
    expect(rec.source).toBe('UNKNOWN');
    expect(rec.fee).toBe(0);
    expect(rec.programIds).toEqual([]);
  });
});
