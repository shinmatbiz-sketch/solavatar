import type { Rarity, Stage, StageName, WalletMetrics, WalletStats } from './types';

/**
 * Raw log score: small activity moves fast, whales keep climbing.
 * 100 lands at the original ×1 saturation point (e.g. ~1,265 swaps for k=14);
 * each ×10 of activity past that adds ~2.3k more.
 */
function logScore(x: number, k: number): number {
  return Math.round(k * Math.log1p(x));
}

const STAGE_NAMES: StageName[] = [
  'novice',
  'expert',
  'master',
  'hyper',
  'legend',
  'mythic',
  'ancient',
];

/**
 * Total-score thresholds to reach stage index+1.
 * Anchors: adult(50) = the original final form (×1); each later stage needs
 * roughly ×10 more activity, ancient(210) ≈ ×100,000.
 */
export const STAGE_THRESHOLDS = [5, 50, 110, 135, 160, 185] as const;

export function stageFromTotal(total: number): Stage {
  let stage = 0;
  for (const t of STAGE_THRESHOLDS) {
    if (total >= t) stage++;
  }
  return stage as Stage;
}

export function computeStats(m: WalletMetrics): WalletStats {
  const strength = logScore(m.swapCount, 14);
  const charm = logScore(m.nftTradeCount, 16);
  const vitality = logScore(m.stakeCount, 22);
  const wisdom = logScore(m.walletAgeDays, 13);
  const curiosity = logScore(m.uniquePrograms, 20);
  const total = Math.round(
    (strength + charm + vitality + wisdom + curiosity) / 5,
  );
  const stage = stageFromTotal(total);

  // 100 points per star (limit break) for each stat. Sum the stars.
  const totalStars =
    Math.floor(strength / 100) +
    Math.floor(charm / 100) +
    Math.floor(vitality / 100) +
    Math.floor(wisdom / 100) +
    Math.floor(curiosity / 100);

  const RARITY_STEPS: { min: number; rarity: Rarity; label: string }[] = [
    { min: 4, rarity: 'legend', label: 'レジェンド' },
    { min: 2, rarity: 'epic', label: 'エピック' },
    { min: 1, rarity: 'rare', label: 'レア' },
    { min: 0, rarity: 'common', label: 'コモン' },
  ];
  const step =
    RARITY_STEPS.find((s) => totalStars >= s.min) ?? RARITY_STEPS[RARITY_STEPS.length - 1];
  const rarity = step.rarity;
  const rarityLabel = step.label;


  // Find the highest score among the 5 main stats
  const statMap: Record<'strength' | 'charm' | 'vitality' | 'wisdom' | 'curiosity', number> = {
    strength,
    charm,
    vitality,
    wisdom,
    curiosity,
  };

  let primaryStat: 'strength' | 'charm' | 'vitality' | 'wisdom' | 'curiosity' = 'strength';
  let maxVal = -1;
  for (const [key, val] of Object.entries(statMap)) {
    if (val > maxVal) {
      maxVal = val;
      primaryStat = key as 'strength' | 'charm' | 'vitality' | 'wisdom' | 'curiosity';
    }
  }

  return {
    level: Math.min(999, Math.floor(Math.sqrt(m.txCount))),
    strength,
    charm,
    vitality,
    wisdom,
    curiosity,
    total,
    stage,
    stageName: STAGE_NAMES[stage],
    rarity,
    rarityLabel,
    primaryStat,
  };
}
