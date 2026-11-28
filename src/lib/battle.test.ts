import { describe, expect, it } from 'vitest';
import {
  computeDerivedBattleStats,
  getElementMultiplier,
  simulateBattle,
  resolveDecisionWinner,
  MAX_BATTLE_TURNS,
  type BattleFighterInput,
} from './battle';
import { getWalletReport } from './report';
import { generateCharacterData } from './skinGenerator';

function makeMockFighter(
  overrides: Partial<BattleFighterInput> = {},
): BattleFighterInput {
  return {
    address: 'So11111111111111111111111111111111111111112',
    demoLabel: null,
    stats: {
      level: 20,
      strength: 80,
      charm: 50,
      vitality: 70,
      wisdom: 60,
      curiosity: 50,
      total: 62,
      stage: 2,
      stageName: 'master',
      rarity: 'rare',
      rarityLabel: 'レア',
      primaryStat: 'strength',
    },
    charData: {
      name: 'SolWarrior-So1112',
      className: 'Warrior',
      element: 'Cyber',
      personality: 'Brave',
      skill: 'レーザー・グリッド・スラッシュ',
      story: 'デジタルグリッドの守護者。',
      colors: {
        primary: '#1e293b',
        secondary: '#06b6d4',
        accent: '#22c55e',
        hair: '#090d16',
        skin: '#ffdbac',
        eye: '#06b6d4',
      },
      skinPixels: [],
    },
    ...overrides,
  };
}

describe('battle engine — derived stats', () => {
  it('correctly calculates derived stats according to formulas', () => {
    const stats = {
      level: 10,
      strength: 100,
      charm: 50,
      vitality: 100,
      wisdom: 100,
      curiosity: 80,
      total: 86,
      stage: 3 as const,
      stageName: 'hyper' as const,
      rarity: 'epic' as const,
      rarityLabel: 'エピック',
      primaryStat: 'strength' as const,
    };

    const derived = computeDerivedBattleStats(stats);

    // maxHp: 300 + 100 * 6 + 3 * 45 = 300 + 600 + 135 = 1035
    expect(derived.maxHp).toBe(1035);
    // atk: 30 + Math.round(100 * 1.15) + 3 * 8 = 30 + 115 + 24 = 169
    expect(derived.atk).toBe(169);
    // def: 15 + Math.round(100 * 0.9) + 3 * 5 = 15 + 90 + 15 = 120
    expect(derived.def).toBe(120);
    // spd: 20 + 80 + 3 * 4 = 112
    expect(derived.spd).toBe(112);
    // critRate: Math.min(0.45, 0.08 + 50 * 0.0018) = 0.08 + 0.09 = 0.17
    expect(derived.critRate).toBeCloseTo(0.17, 4);
    // spGain: 22 + Math.min(28, Math.floor(50 * 0.14)) = 22 + Math.min(28, 7) = 29
    expect(derived.spGain).toBe(29);
  });

  it('enforces boundary caps on critRate (0.45) and spGain (50)', () => {
    const lowStats = {
      level: 1,
      strength: 0,
      charm: 0,
      vitality: 0,
      wisdom: 0,
      curiosity: 0,
      total: 0,
      stage: 0 as const,
      stageName: 'novice' as const,
      rarity: 'common' as const,
      rarityLabel: 'コモン',
      primaryStat: 'strength' as const,
    };
    const lowDerived = computeDerivedBattleStats(lowStats);
    expect(lowDerived.critRate).toBe(0.08);
    expect(lowDerived.spGain).toBe(22);

    const highStats = {
      level: 999,
      strength: 1000,
      charm: 1000,
      vitality: 1000,
      wisdom: 1000,
      curiosity: 1000,
      total: 1000,
      stage: 6 as const,
      stageName: 'ancient' as const,
      rarity: 'legend' as const,
      rarityLabel: 'レジェンド',
      primaryStat: 'charm' as const,
    };
    const highDerived = computeDerivedBattleStats(highStats);
    expect(highDerived.critRate).toBe(0.45);
    expect(highDerived.spGain).toBe(50);
  });
});

describe('battle engine — element multipliers', () => {
  it('correctly calculates 5-cycle advantage (1.15) and disadvantage (0.90)', () => {
    // Cyber > Glitch > Void > Solana > Inferno > Cyber
    expect(getElementMultiplier('Cyber', 'Glitch')).toBe(1.15);
    expect(getElementMultiplier('Glitch', 'Cyber')).toBe(0.9);

    expect(getElementMultiplier('Glitch', 'Void')).toBe(1.15);
    expect(getElementMultiplier('Void', 'Glitch')).toBe(0.9);

    expect(getElementMultiplier('Void', 'Solana')).toBe(1.15);
    expect(getElementMultiplier('Solana', 'Void')).toBe(0.9);

    expect(getElementMultiplier('Solana', 'Inferno')).toBe(1.15);
    expect(getElementMultiplier('Inferno', 'Solana')).toBe(0.9);

    expect(getElementMultiplier('Inferno', 'Cyber')).toBe(1.15);
    expect(getElementMultiplier('Cyber', 'Inferno')).toBe(0.9);
  });

  it('returns 1.0 for same elements or non-cycle relationships', () => {
    expect(getElementMultiplier('Cyber', 'Cyber')).toBe(1.0);
    expect(getElementMultiplier('Void', 'Void')).toBe(1.0);
    expect(getElementMultiplier('Cyber', 'Solana')).toBe(1.0);
    expect(getElementMultiplier('Solana', 'Cyber')).toBe(1.0);
    expect(getElementMultiplier('Glitch', 'Inferno')).toBe(1.0);
  });

  it('handles Angel element rules (1.10 vs non-Angel, 1.0 vs Angel, 1.0 defending)', () => {
    const angel = 'Angel (古代神話)';
    // Attacking non-Angel: 1.10
    expect(getElementMultiplier(angel, 'Cyber')).toBe(1.1);
    expect(getElementMultiplier(angel, 'Inferno')).toBe(1.1);
    expect(getElementMultiplier(angel, 'Void')).toBe(1.1);
    expect(getElementMultiplier(angel, 'Solana')).toBe(1.1);
    expect(getElementMultiplier(angel, 'Glitch')).toBe(1.1);

    // Attacking another Angel: 1.0
    expect(getElementMultiplier(angel, angel)).toBe(1.0);

    // Defending against non-Angel (no disadvantage): 1.0
    expect(getElementMultiplier('Cyber', angel)).toBe(1.0);
    expect(getElementMultiplier('Glitch', angel)).toBe(1.0);
    expect(getElementMultiplier('Void', angel)).toBe(1.0);
    expect(getElementMultiplier('Inferno', angel)).toBe(1.0);
    expect(getElementMultiplier('Solana', angel)).toBe(1.0);
  });
});

describe('battle engine — determinism & reproducibility', () => {
  it('guarantees 100% identical BattleResult across multiple runs with identical inputs', () => {
    const p1 = makeMockFighter({
      address: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
      charData: {
        name: 'SolFighter1',
        className: 'Warrior',
        element: 'Cyber',
        personality: 'Brave',
        skill: 'レーザー・グリッド・スラッシュ',
        story: 'Story 1',
        colors: {
          primary: '#1e293b',
          secondary: '#06b6d4',
          accent: '#22c55e',
          hair: '#090d16',
          skin: '#ffdbac',
          eye: '#06b6d4',
        },
      },
    });

    const p2 = makeMockFighter({
      address: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
      charData: {
        name: 'SolFighter2',
        className: 'Mage',
        element: 'Void',
        personality: 'Calm',
        skill: 'オブリビオン・ディメンション',
        story: 'Story 2',
        colors: {
          primary: '#1e1b4b',
          secondary: '#8b5cf6',
          accent: '#ec4899',
          hair: '#2d1b09',
          skin: '#f1c27d',
          eye: '#8b5cf6',
        },
      },
    });

    const run1 = simulateBattle(p1, p2);
    const run2 = simulateBattle(p1, p2);
    const run3 = simulateBattle(p1, p2);

    expect(run1).toStrictEqual(run2);
    expect(run2).toStrictEqual(run3);
  });

  it('produces different seed and battle when address or stats change', () => {
    const p1A = makeMockFighter({ address: 'AddressAAAAA111111111111111111111111111111' });
    const p1B = makeMockFighter({ address: 'AddressBBBBB222222222222222222222222222222' });
    const p2 = makeMockFighter({ address: 'AddressCCCCC333333333333333333333333333333' });

    const resultA = simulateBattle(p1A, p2);
    const resultB = simulateBattle(p1B, p2);

    expect(resultA.seed).not.toBe(resultB.seed);
  });

  it('changes seed and fighter sides when argument order is swapped (simulateBattle(p1, p2) vs simulateBattle(p2, p1))', () => {
    const p1 = makeMockFighter({
      address: 'AddrAlpha111111111111111111111111111111111',
      stats: {
        level: 15,
        strength: 70,
        charm: 30,
        vitality: 60,
        wisdom: 50,
        curiosity: 40,
        total: 50,
        stage: 1,
        stageName: 'expert',
        rarity: 'common',
        rarityLabel: 'コモン',
        primaryStat: 'strength',
      },
    });
    const p2 = makeMockFighter({
      address: 'AddrBeta22222222222222222222222222222222222',
      stats: {
        level: 25,
        strength: 90,
        charm: 60,
        vitality: 80,
        wisdom: 70,
        curiosity: 60,
        total: 72,
        stage: 2,
        stageName: 'master',
        rarity: 'rare',
        rarityLabel: 'レア',
        primaryStat: 'strength',
      },
    });

    const resNormal = simulateBattle(p1, p2);
    const resSwapped = simulateBattle(p2, p1);

    expect(resNormal.seed).not.toBe(resSwapped.seed);
    expect(resNormal.p1.address).toBe(p1.address);
    expect(resNormal.p2.address).toBe(p2.address);
    expect(resSwapped.p1.address).toBe(p2.address);
    expect(resSwapped.p2.address).toBe(p1.address);
  });
});

describe('battle engine — special mechanics', () => {
  it('triggers SP skill when SP reaches 100, records skillName, and resets SP', () => {
    const p1 = makeMockFighter({
      address: 'AddrSPTester1',
      stats: {
        level: 50,
        strength: 50,
        charm: 200, // very high charm -> high SP gain (50 per action)
        vitality: 500, // high HP so match lasts several turns
        wisdom: 80,
        curiosity: 60,
        total: 178,
        stage: 4,
        stageName: 'legend',
        rarity: 'epic',
        rarityLabel: 'エピック',
        primaryStat: 'vitality',
      },
    });
    const p2 = makeMockFighter({
      address: 'AddrSPTester2',
      stats: {
        level: 50,
        strength: 50,
        charm: 200,
        vitality: 500,
        wisdom: 80,
        curiosity: 60,
        total: 178,
        stage: 4,
        stageName: 'legend',
        rarity: 'epic',
        rarityLabel: 'エピック',
        primaryStat: 'vitality',
      },
    });

    const result = simulateBattle(p1, p2);
    const skillEvents = result.events.filter((e) => e.actionType === 'skill');

    expect(skillEvents.length).toBeGreaterThan(0);
    const firstSkill = skillEvents[0];
    expect(firstSkill.skillName).toBeTruthy();
    expect(firstSkill.actionType).toBe('skill');

    // After skill is used, that fighter's SP after is 0
    if (firstSkill.attacker === 'p1') {
      expect(firstSkill.p1SpAfter).toBe(0);
    } else {
      expect(firstSkill.p2SpAfter).toBe(0);
    }
  });

  it('correctly handles evasion (damage === 0, isCrit === false)', () => {
    const p1 = makeMockFighter({
      address: 'AddrSlowAttacker',
      stats: {
        level: 30,
        strength: 60,
        charm: 30,
        vitality: 400,
        wisdom: 40,
        curiosity: 0, // Very slow
        total: 106,
        stage: 2,
        stageName: 'master',
        rarity: 'rare',
        rarityLabel: 'レア',
        primaryStat: 'vitality',
      },
    });
    const p2 = makeMockFighter({
      address: 'AddrFastDodger',
      stats: {
        level: 30,
        strength: 60,
        charm: 30,
        vitality: 400,
        wisdom: 40,
        curiosity: 300, // Very fast -> maximum evasion
        total: 166,
        stage: 4,
        stageName: 'legend',
        rarity: 'epic',
        rarityLabel: 'エピック',
        primaryStat: 'curiosity',
      },
    });

    const result = simulateBattle(p1, p2);
    const evadedEvents = result.events.filter((e) => e.isEvaded);

    expect(evadedEvents.length).toBeGreaterThan(0);
    for (const ev of evadedEvents) {
      expect(ev.damage).toBe(0);
      expect(ev.isCrit).toBe(false);
      expect(ev.narration).toContain('回避');
    }
  });

  it('triggers critical hits and tracks crit counts in highlights with high charm fighters', () => {
    const p1 = makeMockFighter({
      address: 'CritTester1',
      stats: {
        level: 50,
        strength: 40,
        charm: 300, // Capped at 0.45 critRate
        vitality: 600, // Large HP to observe multiple turns
        wisdom: 50,
        curiosity: 50,
        total: 188,
        stage: 3,
        stageName: 'hyper',
        rarity: 'epic',
        rarityLabel: 'エピック',
        primaryStat: 'charm',
      },
    });
    const p2 = makeMockFighter({
      address: 'CritTester2',
      stats: {
        level: 50,
        strength: 40,
        charm: 300,
        vitality: 600,
        wisdom: 50,
        curiosity: 50,
        total: 188,
        stage: 3,
        stageName: 'hyper',
        rarity: 'epic',
        rarityLabel: 'エピック',
        primaryStat: 'charm',
      },
    });

    const result = simulateBattle(p1, p2);
    const critEvents = result.events.filter((e) => e.isCrit);

    expect(critEvents.length).toBeGreaterThan(0);
    expect(result.highlights.p1CritCount + result.highlights.p2CritCount).toBe(
      critEvents.length,
    );
    for (const ev of critEvents) {
      expect(ev.damage).toBeGreaterThan(0);
      expect(ev.narration).toMatch(/会心|クリティカル/);
    }
  });

  it('correctly configures mirror match for identical addresses', () => {
    const fighter = makeMockFighter({
      address: 'MirrorMatchAddress111111111111111111111111',
      charData: {
        name: 'SolClone',
        className: 'Hacker',
        element: 'Glitch',
        personality: 'Glitched',
        skill: 'スタック・オーバーフロー・バグ',
        story: 'Mirror match story',
        colors: {
          primary: '#111111',
          secondary: '#f43f5e',
          accent: '#ffffff',
          hair: '#ffffff',
          skin: '#cbd5e1',
          eye: '#f43f5e',
        },
      },
    });

    const result = simulateBattle(fighter, fighter);

    expect(result.isMirrorMatch).toBe(true);
    expect(result.p1.isShadow).toBe(false);
    expect(result.p1.displayName).toBe('SolClone');
    expect(result.p2.isShadow).toBe(true);
    expect(result.p2.displayName).toBe('SolClone [SHADOW]');
    expect(result.victoryTitle).toBe('MIRROR MATCH');
  });

  it('enforces 20-turn maximum and triggers DECISION finish reason with HP% winner', () => {
    // Ultra high HP, ultra high DEF, 0 strength => minimal damage (8 per attack), lasts 20 turns
    const p1 = makeMockFighter({
      address: 'Tank1',
      stats: {
        level: 50,
        strength: 0,
        charm: 0,
        vitality: 1000, // 300 + 6000 + 270 = 6570 HP
        wisdom: 500, // High DEF
        curiosity: 50,
        total: 310,
        stage: 6,
        stageName: 'ancient',
        rarity: 'legend',
        rarityLabel: 'レジェンド',
        primaryStat: 'vitality',
      },
    });
    const p2 = makeMockFighter({
      address: 'Tank2',
      stats: {
        level: 50,
        strength: 0,
        charm: 0,
        vitality: 800, // 300 + 4800 + 270 = 5370 HP
        wisdom: 500,
        curiosity: 50,
        total: 270,
        stage: 6,
        stageName: 'ancient',
        rarity: 'legend',
        rarityLabel: 'レジェンド',
        primaryStat: 'vitality',
      },
    });

    const result = simulateBattle(p1, p2);

    expect(result.totalTurns).toBe(MAX_BATTLE_TURNS);
    expect(result.finishReason).toBe('DECISION');
    expect(result.victoryTitle).toBe('JUDGE DECISION');
    expect(result.finalHp.p1).toBeGreaterThan(0);
    expect(result.finalHp.p2).toBeGreaterThan(0);
    // P1 had much higher HP and therefore higher remaining HP percentage
    expect(result.winner).toBe('p1');
    expect(result.loser).toBe('p2');
  });
});

describe('battle engine — 20-turn decision tie-breakers', () => {
  it('breaks tie by higher stats.total when remaining HP% is identical', () => {
    const p1Fighter = makeMockFighter({
      address: 'TieP1',
      stats: {
        level: 20,
        strength: 50,
        charm: 50,
        vitality: 50,
        wisdom: 50,
        curiosity: 50,
        total: 150, // higher total
        stage: 2,
        stageName: 'master',
        rarity: 'rare',
        rarityLabel: 'レア',
        primaryStat: 'strength',
      },
    });
    const p2Fighter = makeMockFighter({
      address: 'TieP2',
      stats: {
        level: 20,
        strength: 50,
        charm: 50,
        vitality: 50,
        wisdom: 50,
        curiosity: 50,
        total: 100, // lower total
        stage: 2,
        stageName: 'master',
        rarity: 'rare',
        rarityLabel: 'レア',
        primaryStat: 'strength',
      },
    });

    const res = simulateBattle(p1Fighter, p2Fighter);
    const p1 = res.p1;
    const p2 = res.p2;
    const dummyRand = () => 0.8;

    // Both have identical remaining HP: 300 / maxHp
    const winner1 = resolveDecisionWinner(p1, p2, 300, 300, dummyRand);
    expect(winner1).toBe('p1');

    // In reverse (p2 has higher total)
    const winner2 = resolveDecisionWinner(p2, p1, 300, 300, dummyRand);
    expect(winner2).toBe('p2');
  });

  it('breaks tie deterministically with seed rand when both HP% and stats.total are identical', () => {
    const fighter = makeMockFighter({
      address: 'IdenticalStats',
      stats: {
        level: 20,
        strength: 50,
        charm: 50,
        vitality: 50,
        wisdom: 50,
        curiosity: 50,
        total: 100,
        stage: 2,
        stageName: 'master',
        rarity: 'rare',
        rarityLabel: 'レア',
        primaryStat: 'strength',
      },
    });

    const res = simulateBattle(fighter, fighter);
    const p1 = res.p1;
    const p2 = res.p2;

    // When rand < 0.5 -> p1
    expect(resolveDecisionWinner(p1, p2, 300, 300, () => 0.2)).toBe('p1');
    // When rand >= 0.5 -> p2
    expect(resolveDecisionWinner(p1, p2, 300, 300, () => 0.7)).toBe('p2');
  });
});

describe('battle engine — demo profile matchups', () => {
  const demos = ['demo:newbie', 'demo:degen', 'demo:og', 'demo:ancient'];

  for (const p1Key of demos) {
    for (const p2Key of demos) {
      it(`successfully simulates ${p1Key} vs ${p2Key}`, async () => {
        const [r1, r2] = await Promise.all([
          getWalletReport(p1Key),
          getWalletReport(p2Key),
        ]);
        const c1 = generateCharacterData(r1.address, r1.stats.stage);
        const c2 = generateCharacterData(r2.address, r2.stats.stage);

        const result = simulateBattle(
          {
            address: r1.address,
            demoLabel: r1.demoLabel,
            stats: r1.stats,
            charData: c1,
          },
          {
            address: r2.address,
            demoLabel: r2.demoLabel,
            stats: r2.stats,
            charData: c2,
          },
        );

        expect(['p1', 'p2']).toContain(result.winner);
        expect(['p1', 'p2']).toContain(result.loser);
        expect(result.winner).not.toBe(result.loser);
        expect(['KO', 'DECISION']).toContain(result.finishReason);
        expect(result.totalTurns).toBeGreaterThanOrEqual(1);
        expect(result.totalTurns).toBeLessThanOrEqual(MAX_BATTLE_TURNS);
        expect(result.events.length).toBeGreaterThan(0);
        expect(result.highlights.mvpStat).toBeTruthy();
        expect(result.highlights.mvpStatLabel).toBeTruthy();
      });
    }
  }
});
