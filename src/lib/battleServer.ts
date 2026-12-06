import { getWalletReport } from './report';
import { generateCharacterData } from './skinGenerator';
import { simulateBattle, type BattlePayload } from './battle';
import { getMarketPulseSafe } from './coingecko';
import { deriveMarketCondition } from './marketBuff';

export async function getBattlePayload(
  p1Address: string,
  p2Address: string,
): Promise<BattlePayload> {
  const [p1Report, p2Report, pulse] = await Promise.all([
    getWalletReport(p1Address),
    getWalletReport(p2Address),
    getMarketPulseSafe(),
  ]);

  const marketCondition = deriveMarketCondition(pulse);

  const p1CharData = generateCharacterData(
    p1Report.address,
    p1Report.stats.stage,
  );
  const p2CharData = generateCharacterData(
    p2Report.address,
    p2Report.stats.stage,
  );

  const result = simulateBattle(
    {
      address: p1Report.address,
      demoLabel: p1Report.demoLabel,
      stats: p1Report.stats,
      charData: p1CharData,
    },
    {
      address: p2Report.address,
      demoLabel: p2Report.demoLabel,
      stats: p2Report.stats,
      charData: p2CharData,
    },
    marketCondition,
  );

  return {
    p1Address,
    p2Address,
    result,
  };
}
