import type { WalletStats } from './types';
import type { CharacterData } from './skinGenerator';
import type { MarketCondition } from './marketBuff';
import { fnv1a, mulberry32 } from './rng';

export type FighterSide = 'p1' | 'p2';

export type BattleStatKey =
  | 'vitality'
  | 'strength'
  | 'wisdom'
  | 'curiosity'
  | 'charm';

export interface BattleFighterInput {
  address: string;
  demoLabel?: string | null;
  stats: WalletStats;
  charData: Pick<
    CharacterData,
    'name' | 'className' | 'element' | 'personality' | 'skill' | 'story' | 'colors'
  > & {
    skinPixels?: number[];
  };
}

export interface FighterDerivedStats {
  /** 300 + stats.vitality * 6 + stats.stage * 45 */
  maxHp: number;
  /** 30 + Math.round(stats.strength * 1.15) + stats.stage * 8 */
  atk: number;
  /** 15 + Math.round(stats.wisdom * 0.9) + stats.stage * 5 */
  def: number;
  /** 20 + stats.curiosity + stats.stage * 4 */
  spd: number;
  /** Math.min(0.45, 0.08 + stats.charm * 0.0018) */
  critRate: number;
  /** 22 + Math.min(28, Math.floor(stats.charm * 0.14)) */
  spGain: number;
}

export interface FighterSnapshot {
  side: FighterSide;
  address: string;
  demoLabel: string | null;
  name: string;
  /** 通常は name。同一アドレス同士（ミラーマッチ）の P2 のみ `${name} [SHADOW]` */
  displayName: string;
  /** ミラーマッチの P2 側フラグ（3D 演出・HUD の区別用） */
  isShadow: boolean;
  className: string;
  element: string;
  personality: string;
  skill: string;
  story: string;
  colors: CharacterData['colors'];
  /** 64x64 RGBA 配列（16384 要素。テストモック省略時は []） */
  skinPixels: number[];
  stats: WalletStats;
  derived: FighterDerivedStats;
  /** 相手属性に対する攻撃倍率（0.90 | 1.0 | 1.10 | 1.15） */
  elementMultiplier: number;
}

export interface BattleTurnEvent {
  /** 1 始まりのアクション通し番号 */
  step: number;
  /** 1..20 のターン番号 */
  turn: number;
  attacker: FighterSide;
  defender: FighterSide;
  actionType: 'attack' | 'skill';
  /** actionType === 'skill' のとき固有スキル名、通常攻撃時は null */
  skillName: string | null;
  damage: number;
  isCrit: boolean;
  isEvaded: boolean;
  elementMultiplier: number;
  /** このアクション完了後の両者 HP / SP */
  p1HpAfter: number;
  p2HpAfter: number;
  p1SpAfter: number;
  p2SpAfter: number;
  /** 実況ティッカーおよびターンログ用の日本語テキスト */
  narration: string;
}

export interface BattleHighlights {
  maxDamage: number;
  maxDamageBy: FighterSide;
  maxDamageTurn: number;
  p1SkillCount: number;
  p2SkillCount: number;
  p1CritCount: number;
  p2CritCount: number;
  p1EvadeCount: number;
  p2EvadeCount: number;
  mvpStat: BattleStatKey;
  mvpStatLabel: string;
}

export interface BattleResult {
  seed: number;
  p1: FighterSnapshot;
  p2: FighterSnapshot;
  isMirrorMatch: boolean;
  winner: FighterSide;
  loser: FighterSide;
  finishReason: 'KO' | 'DECISION';
  /** 例: 'PERFECT K.O.' | '逆転劇' | 'MIRROR MATCH' | '電光石火 K.O.' | 'JUDGE DECISION' | 'VICTORY K.O.' */
  victoryTitle: string;
  totalTurns: number;
  finalHp: { p1: number; p2: number };
  /** 0..100 の小数第1位丸め（例: 42.5） */
  finalHpPct: { p1: number; p2: number };
  events: BattleTurnEvent[];
  highlights: BattleHighlights;
  /** Optional realtime market weather condition from CoinGecko / GeckoTerminal */
  marketCondition?: MarketCondition;
}

export interface BattlePayload {
  p1Address: string;
  p2Address: string;
  result: BattleResult;
}

export const MAX_BATTLE_TURNS = 20;

export function computeDerivedBattleStats(stats: WalletStats): FighterDerivedStats {
  return {
    maxHp: 300 + stats.vitality * 6 + stats.stage * 45,
    atk: 30 + Math.round(stats.strength * 1.15) + stats.stage * 8,
    def: 15 + Math.round(stats.wisdom * 0.9) + stats.stage * 5,
    spd: 20 + stats.curiosity + stats.stage * 4,
    critRate: Math.min(0.45, 0.08 + stats.charm * 0.0018),
    spGain: 22 + Math.min(28, Math.floor(stats.charm * 0.14)),
  };
}

export function getElementMultiplier(
  attackerElement: string,
  defenderElement: string,
): number {
  const isAttackerAngel = attackerElement.startsWith('Angel');
  const isDefenderAngel = defenderElement.startsWith('Angel');

  if (isAttackerAngel && isDefenderAngel) {
    return 1.0;
  }
  if (isAttackerAngel && !isDefenderAngel) {
    return 1.10;
  }
  if (!isAttackerAngel && isDefenderAngel) {
    return 1.0;
  }

  const a = attackerElement.trim();
  const d = defenderElement.trim();

  const beats: Record<string, string> = {
    Cyber: 'Glitch',
    Glitch: 'Void',
    Void: 'Solana',
    Solana: 'Inferno',
    Inferno: 'Cyber',
  };

  if (beats[a] === d) {
    return 1.15;
  }
  if (beats[d] === a) {
    return 0.90;
  }
  return 1.0;
}

const STAT_LABELS: Record<BattleStatKey, string> = {
  strength: 'ちから (ATK)',
  charm: 'みりょく (CHA)',
  vitality: 'たいりょく (HP)',
  wisdom: 'ちえ (DEF)',
  curiosity: 'こうきしん (SPD)',
};

export function resolveDecisionWinner(
  p1: FighterSnapshot,
  p2: FighterSnapshot,
  p1Hp: number,
  p2Hp: number,
  rand: () => number,
): FighterSide {
  const p1Ratio = p1Hp / p1.derived.maxHp;
  const p2Ratio = p2Hp / p2.derived.maxHp;
  if (p1Ratio > p2Ratio) {
    return 'p1';
  } else if (p2Ratio > p1Ratio) {
    return 'p2';
  } else if (p1.stats.total > p2.stats.total) {
    return 'p1';
  } else if (p2.stats.total > p1.stats.total) {
    return 'p2';
  } else {
    return rand() < 0.5 ? 'p1' : 'p2';
  }
}

export function simulateBattle(
  p1Input: BattleFighterInput,
  p2Input: BattleFighterInput,
  marketCondition?: MarketCondition,
): BattleResult {
  const seed = fnv1a(
    `${p1Input.address}|${p2Input.address}|${p1Input.stats.total}|${p2Input.stats.total}`,
  );
  const rand = mulberry32(seed);

  const isMirrorMatch = p1Input.address === p2Input.address;

  const applyMarket = (d: FighterDerivedStats): FighterDerivedStats => {
    if (!marketCondition) return d;
    return {
      ...d,
      atk: Math.max(10, Math.round(d.atk * marketCondition.atkMultiplier)),
      def: Math.max(5, Math.round(d.def * marketCondition.defMultiplier)),
      critRate: Math.min(0.55, d.critRate + marketCondition.critBonus),
    };
  };

  const p1Derived = applyMarket(computeDerivedBattleStats(p1Input.stats));
  const p2Derived = applyMarket(computeDerivedBattleStats(p2Input.stats));

  const p1ElementMultiplier = getElementMultiplier(
    p1Input.charData.element,
    p2Input.charData.element,
  );
  const p2ElementMultiplier = getElementMultiplier(
    p2Input.charData.element,
    p1Input.charData.element,
  );

  const p1: FighterSnapshot = {
    side: 'p1',
    address: p1Input.address,
    demoLabel: p1Input.demoLabel ?? null,
    name: p1Input.charData.name,
    displayName: p1Input.charData.name,
    isShadow: false,
    className: p1Input.charData.className,
    element: p1Input.charData.element,
    personality: p1Input.charData.personality,
    skill: p1Input.charData.skill,
    story: p1Input.charData.story,
    colors: p1Input.charData.colors,
    skinPixels: p1Input.charData.skinPixels ?? [],
    stats: p1Input.stats,
    derived: p1Derived,
    elementMultiplier: p1ElementMultiplier,
  };

  const p2: FighterSnapshot = {
    side: 'p2',
    address: p2Input.address,
    demoLabel: p2Input.demoLabel ?? null,
    name: p2Input.charData.name,
    displayName: isMirrorMatch
      ? `${p2Input.charData.name} [SHADOW]`
      : p2Input.charData.name,
    isShadow: isMirrorMatch,
    className: p2Input.charData.className,
    element: p2Input.charData.element,
    personality: p2Input.charData.personality,
    skill: p2Input.charData.skill,
    story: p2Input.charData.story,
    colors: p2Input.charData.colors,
    skinPixels: p2Input.charData.skinPixels ?? [],
    stats: p2Input.stats,
    derived: p2Derived,
    elementMultiplier: p2ElementMultiplier,
  };

  let p1Hp = p1.derived.maxHp;
  let p2Hp = p2.derived.maxHp;
  let p1Sp = 0;
  let p2Sp = 0;

  const events: BattleTurnEvent[] = [];
  let step = 0;

  for (let turn = 1; turn <= MAX_BATTLE_TURNS; turn++) {
    // Determine order
    let order: FighterSide[];
    if (p1.derived.spd > p2.derived.spd) {
      order = ['p1', 'p2'];
    } else if (p2.derived.spd > p1.derived.spd) {
      order = ['p2', 'p1'];
    } else {
      order = rand() < 0.5 ? ['p1', 'p2'] : ['p2', 'p1'];
    }

    for (const attackerSide of order) {
      if (p1Hp <= 0 || p2Hp <= 0) {
        break;
      }

      const defenderSide: FighterSide = attackerSide === 'p1' ? 'p2' : 'p1';
      const attacker = attackerSide === 'p1' ? p1 : p2;
      const defender = defenderSide === 'p1' ? p1 : p2;

      const attackerSp = attackerSide === 'p1' ? p1Sp : p2Sp;
      const isSkill = attackerSp >= 100;
      const actionType: 'attack' | 'skill' = isSkill ? 'skill' : 'attack';
      const skillName = isSkill ? attacker.skill : null;

      // Evade calculation (with optional realtime market storm bonus)
      const evadeBonus = marketCondition?.evadeBonus ?? 0;
      const baseEvade = Math.min(
        0.28,
        Math.max(
          0.02,
          0.04 +
            (defender.derived.spd - attacker.derived.spd) * 0.0015 +
            evadeBonus,
        ),
      );
      const effectiveEvade = isSkill ? baseEvade * 0.5 : baseEvade;
      const isEvaded = rand() < effectiveEvade;

      let damage = 0;
      let isCrit = false;

      if (!isEvaded) {
        isCrit = rand() < attacker.derived.critRate;
        const critMult = isCrit ? 1.45 : 1.0;
        const variance = 0.9 + rand() * 0.2;
        const effectiveDef = isSkill
          ? defender.derived.def * 0.65
          : defender.derived.def;
        const raw = Math.max(
          10,
          attacker.derived.atk * 1.15 - effectiveDef * 0.55,
        );
        damage = Math.max(
          8,
          Math.round(
            raw *
              (isSkill ? 1.65 : 1.0) *
              attacker.elementMultiplier *
              critMult *
              variance,
          ),
        );
      }

      // Apply damage
      if (defenderSide === 'p1') {
        p1Hp = Math.max(0, p1Hp - damage);
      } else {
        p2Hp = Math.max(0, p2Hp - damage);
      }

      // Update SP
      if (isSkill) {
        if (attackerSide === 'p1') p1Sp = 0;
        else p2Sp = 0;
      } else {
        if (attackerSide === 'p1') {
          p1Sp = Math.min(100, p1Sp + attacker.derived.spGain);
        } else {
          p2Sp = Math.min(100, p2Sp + attacker.derived.spGain);
        }
      }

      if (!isEvaded) {
        if (defenderSide === 'p1') {
          p1Sp = Math.min(
            100,
            p1Sp + Math.round(defender.derived.spGain * 0.45),
          );
        } else {
          p2Sp = Math.min(
            100,
            p2Sp + Math.round(defender.derived.spGain * 0.45),
          );
        }
      }

      // Narration
      let narration = '';
      if (isEvaded) {
        if (isSkill) {
          narration = `${attacker.displayName}の必殺「${skillName}」！ しかし${defender.displayName}は間一髪で回避した！`;
        } else {
          narration = `${attacker.displayName}の攻撃！ しかし${defender.displayName}は素早く身をかわして回避した！`;
        }
      } else if (isSkill) {
        if (isCrit) {
          narration = `${attacker.displayName}の必殺「${skillName}」炸裂！ 会心の一撃で ${defender.displayName} に ${damage} ダメージ！`;
        } else {
          narration = `${attacker.displayName}の必殺「${skillName}」発動！ ${defender.displayName} に ${damage} ダメージ！`;
        }
      } else if (isCrit) {
        narration = `${attacker.displayName}の痛恨のクリティカル攻撃！ ${defender.displayName} に ${damage} ダメージ！`;
      } else {
        narration = `${attacker.displayName}のこうげき！ ${defender.displayName} に ${damage} ダメージ！`;
      }

      step++;
      events.push({
        step,
        turn,
        attacker: attackerSide,
        defender: defenderSide,
        actionType,
        skillName,
        damage,
        isCrit,
        isEvaded,
        elementMultiplier: attacker.elementMultiplier,
        p1HpAfter: p1Hp,
        p2HpAfter: p2Hp,
        p1SpAfter: p1Sp,
        p2SpAfter: p2Sp,
        narration,
      });

      if (p1Hp <= 0 || p2Hp <= 0) {
        break;
      }
    }

    if (p1Hp <= 0 || p2Hp <= 0) {
      break;
    }
  }

  // End outcome
  let finishReason: 'KO' | 'DECISION';
  let winner: FighterSide;
  if (p1Hp <= 0 || p2Hp <= 0) {
    finishReason = 'KO';
    winner = p1Hp > 0 ? 'p1' : 'p2';
  } else {
    finishReason = 'DECISION';
    winner = resolveDecisionWinner(p1, p2, p1Hp, p2Hp, rand);
  }

  const loser: FighterSide = winner === 'p1' ? 'p2' : 'p1';
  const totalTurns = events.length > 0 ? events[events.length - 1].turn : 1;

  // Highlights
  let maxDamage = 0;
  let maxDamageBy: FighterSide = 'p1';
  let maxDamageTurn = 1;
  let p1SkillCount = 0;
  let p2SkillCount = 0;
  let p1CritCount = 0;
  let p2CritCount = 0;
  let p1EvadeCount = 0;
  let p2EvadeCount = 0;

  for (const ev of events) {
    if (ev.damage > maxDamage) {
      maxDamage = ev.damage;
      maxDamageBy = ev.attacker;
      maxDamageTurn = ev.turn;
    }
    if (ev.actionType === 'skill') {
      if (ev.attacker === 'p1') p1SkillCount++;
      else p2SkillCount++;
    }
    if (ev.isCrit) {
      if (ev.attacker === 'p1') p1CritCount++;
      else p2CritCount++;
    }
    if (ev.isEvaded) {
      if (ev.defender === 'p1') p1EvadeCount++;
      else p2EvadeCount++;
    }
  }

  const winnerSnapshot = winner === 'p1' ? p1 : p2;
  const winnerHp = winner === 'p1' ? p1Hp : p2Hp;
  const winnerCrits = winner === 'p1' ? p1CritCount : p2CritCount;
  const winnerEvades = winner === 'p1' ? p1EvadeCount : p2EvadeCount;

  let mvpStat: BattleStatKey;
  if (winnerCrits >= 2) {
    mvpStat = 'charm';
  } else if (winnerEvades >= 2) {
    mvpStat = 'curiosity';
  } else if (finishReason === 'DECISION') {
    mvpStat = 'vitality';
  } else {
    mvpStat = winnerSnapshot.stats.primaryStat;
  }

  const mvpStatLabel = STAT_LABELS[mvpStat] ?? 'ちから (ATK)';

  const highlights: BattleHighlights = {
    maxDamage,
    maxDamageBy,
    maxDamageTurn,
    p1SkillCount,
    p2SkillCount,
    p1CritCount,
    p2CritCount,
    p1EvadeCount,
    p2EvadeCount,
    mvpStat,
    mvpStatLabel,
  };

  // Victory Title
  const winnerMinHpPct = events.reduce((min, ev) => {
    const hpAfter = winner === 'p1' ? ev.p1HpAfter : ev.p2HpAfter;
    const ratio = hpAfter / winnerSnapshot.derived.maxHp;
    return Math.min(min, ratio);
  }, 1.0);

  let victoryTitle: string;
  if (finishReason === 'KO' && winnerHp === winnerSnapshot.derived.maxHp) {
    victoryTitle = 'PERFECT K.O.';
  } else if (isMirrorMatch) {
    victoryTitle = 'MIRROR MATCH';
  } else if (finishReason === 'DECISION') {
    victoryTitle = 'JUDGE DECISION';
  } else if (totalTurns <= 3) {
    victoryTitle = '電光石火 K.O.';
  } else if (winnerMinHpPct <= 0.2) {
    victoryTitle = '逆転劇';
  } else {
    victoryTitle = 'VICTORY K.O.';
  }

  const finalHp = { p1: p1Hp, p2: p2Hp };
  const finalHpPct = {
    p1: Math.round((p1Hp / p1.derived.maxHp) * 1000) / 10,
    p2: Math.round((p2Hp / p2.derived.maxHp) * 1000) / 10,
  };

  return {
    seed,
    p1,
    p2,
    isMirrorMatch,
    winner,
    loser,
    finishReason,
    victoryTitle,
    totalTurns,
    finalHp,
    finalHpPct,
    events,
    highlights,
    ...(marketCondition ? { marketCondition } : {}),
  };
}

const STAT_LABELS_EN: Record<BattleStatKey, string> = {
  strength: 'Strength (ATK)',
  charm: 'Charm (CHA)',
  vitality: 'Vitality (HP)',
  wisdom: 'Wisdom (DEF)',
  curiosity: 'Curiosity (SPD)',
};

const VICTORY_TITLE_EN: Record<string, string> = {
  '電光石火 K.O.': 'LIGHTNING K.O.',
  '逆転劇': 'COMEBACK VICTORY',
};

export function getLocalizedVictoryTitle(
  victoryTitle: string,
  locale: 'ja' | 'en',
): string {
  if (locale !== 'en') return victoryTitle;
  return VICTORY_TITLE_EN[victoryTitle] ?? victoryTitle;
}

export function getLocalizedMvpStatLabel(
  mvpStat: BattleStatKey,
  locale: 'ja' | 'en',
  fallback?: string,
): string {
  if (locale === 'en') return STAT_LABELS_EN[mvpStat] ?? 'Strength (ATK)';
  return STAT_LABELS[mvpStat] ?? fallback ?? 'ちから (ATK)';
}

export function formatBattleNarration(
  ev: Pick<
    BattleTurnEvent,
    'actionType' | 'damage' | 'isCrit' | 'isEvaded' | 'narration' | 'skillName'
  >,
  attackerName: string,
  defenderName: string,
  localizedSkillName: string | null,
  locale: 'ja' | 'en',
): string {
  if (locale !== 'en') return ev.narration;

  const isSkill = ev.actionType === 'skill';
  const skill = localizedSkillName ?? ev.skillName ?? 'Special';

  if (ev.isEvaded) {
    if (isSkill) {
      return `${attackerName} unleashes "${skill}" — but ${defenderName} barely dodges!`;
    }
    return `${attackerName} strikes! ${defenderName} swiftly evades the attack!`;
  }

  if (isSkill) {
    if (ev.isCrit) {
      return `${attackerName}'s "${skill}" lands a CRITICAL hit on ${defenderName} for ${ev.damage} DMG!`;
    }
    return `${attackerName} activates "${skill}", dealing ${ev.damage} DMG to ${defenderName}!`;
  }

  if (ev.isCrit) {
    return `${attackerName} lands a devastating CRITICAL hit on ${defenderName} for ${ev.damage} DMG!`;
  }
  return `${attackerName} attacks ${defenderName} for ${ev.damage} DMG!`;
}
