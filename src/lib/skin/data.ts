/**
 * Static lookup tables for the Minecraft skin generator.
 * Pure data (no randomness), split out of skinGenerator.ts.
 */

/**
 * Top evolution stage (古代神話) — unlocks the Angel look.
 * Defined here (a leaf module) so skin/parts.ts can use it without an
 * import cycle back through skinGenerator.ts; re-exported from there.
 */
export const ANCIENT_STAGE = 6;

export const CLASSES = ['Warrior', 'Mage', 'Hacker', 'Ranger', 'Cyborg'];
export const ELEMENTS = ['Cyber', 'Void', 'Inferno', 'Solana', 'Glitch'];
export const PERSONALITIES = ['Brave', 'Calm', 'Sneaky', 'Glitched', 'Divine'];

export const ELEMENTS_INFO: Record<
  string,
  {
    primary: string;
    secondary: string;
    accent: string;
    bgGrad: string;
  }
> = {
  Cyber: {
    primary: '#1e293b', // Dark Slate
    secondary: '#06b6d4', // Cyan
    accent: '#22c55e', // Green
    bgGrad: 'linear-gradient(135deg, #0f172a, #0891b2)',
  },
  Void: {
    primary: '#1e1b4b', // Dark Indigo
    secondary: '#8b5cf6', // Purple
    accent: '#ec4899', // Pink
    bgGrad: 'linear-gradient(135deg, #1e1b4b, #6d28d9)',
  },
  Inferno: {
    primary: '#450a0a', // Deep Red
    secondary: '#ea580c', // Orange
    accent: '#eab308', // Gold
    bgGrad: 'linear-gradient(135deg, #450a0a, #c2410c)',
  },
  Solana: {
    primary: '#064e3b', // Deep Emerald
    secondary: '#14f195', // Solana Green
    accent: '#9945ff', // Solana Purple
    bgGrad: 'linear-gradient(135deg, #022c22, #14f195)',
  },
  Glitch: {
    primary: '#111111', // Almost Black
    secondary: '#f43f5e', // Rose
    accent: '#ffffff', // White
    bgGrad: 'linear-gradient(135deg, #000000, #4c0519)',
  },
};

export const STORIES: Record<string, Record<string, string>> = {
  Warrior: {
    Cyber: 'デジタルグリッドの守護者。レーザーブレードを操り、ファイアウォールを守る電脳戦士。',
    Void: '奈落の魔導と武芸を融合させ、暗黒の次元から侵入する影 of the Void の剣士。',
    Inferno: '灼熱の溶岩から鍛えられた大剣を背負い、戦場を焦土に変える紅蓮の猛将。',
    Solana: 'Solanaの高速ブロックチェーンを監視し、トランザクションの不正を許さない緑閃の騎士。',
    Glitch: 'バグとコード破壊を好む崩壊した剣士。予測不可能な軌道で時空をも切り裂く。',
  },
  Mage: {
    Cyber: 'ネットワーク上のあらゆる暗号を操り、数式によって天災を呼び起こす電子魔導士。',
    Void: '深淵の空隙から虚無のエネルギーをチャージし、存在そのものを消し去る術式を使う黒魔導士。',
    Inferno: '恒星の炉から直接火焔魔法を引き出し、すべてを灰燼に帰す太陽の賢者。',
    Solana: 'ブロックチェーンの活力そのものを魔法に変換し、癒やしと祝福をもたらすSolanaの神官。',
    Glitch: '詠唱中に呪文が壊れた結果、空間に破壊的なノイズと奇跡を召喚するカオス魔導士。',
  },
  Hacker: {
    Cyber: '世界中のあらゆるメインフレームに侵入し、データを書き換える伝説のクラッカー。',
    Void: 'ダークウェブの最深部、暗黒ネットワークに潜み、情報の影取引を行う謎の潜伏者。',
    Inferno: 'サーバーをオーバーヒートさせ、物理的に標的を融解させるファイアハッカー。',
    Solana: 'DeFiプロトコルを監査し、一瞬にして数百万ドルのスマートコントラクトを検証するセキュリティハッカー。',
    Glitch: '自らのコードすらバグらせ、無限の並行処理を行う。ネットの幻影と呼ばれるバグハッカー。',
  },
  Ranger: {
    Cyber: 'オプティカル・ステルス迷彩を身にまなり、超高精度レーザーライフルで標的を狙い撃つスナイパー。',
    Void: '暗闇に溶け込み、音もなく動く虚無の暗殺者。影から影へとテレポートする。',
    Inferno: '爆発性の火矢を連射し、包囲網を一撃で突破するインフェルノ・トラッカー。',
    Solana: 'Solanaの原始の森を駆け抜け、失われた古代トークンの秘密遺跡を探し出す若き冒険者。',
    Glitch: '時空の歪みをすり抜け、複数の位置から同時に矢を放つ、残像を伴うグリッチ・ハンター。',
  },
  Cyborg: {
    Cyber: '全身の8割を機械化し、光ファイバーの脳とスーパープロセッサを持つ超高度アンドロイド。',
    Void: 'ダークマター・リアクターを心臓部に搭載した、感情なき破壊兵器。',
    Inferno: '超高温のプラズマキャノンを右腕に装備した、戦闘用重装甲サイボーグ。',
    Solana: 'Solanaの環境エネルギーを直接動力源とし、無限のスタミナを誇るエコロジカル・メカ。',
    Glitch: 'システムエラーを起こしながら過負荷で駆動する、暴走した旧世代型戦闘兵器。',
  },
};

export const SKILLS: Record<string, Record<string, string>> = {
  Warrior: {
    Cyber: 'レーザー・グリッド・スラッシュ',
    Void: 'シャドウ・ヴォイド・カリバー',
    Inferno: 'インフェルノ・イグニッション',
    Solana: 'ソラナ・ライトニング・チャージ',
    Glitch: '壊滅的エラー・カタストロフ',
  },
  Mage: {
    Cyber: 'デジタル・コーディング・レイン',
    Void: 'オブリビオン・ディメンション',
    Inferno: 'ソーラー・プロミネンス',
    Solana: 'ブロック・バリデーション・シールド',
    Glitch: 'カオス・ノイズ・スペクトル',
  },
  Hacker: {
    Cyber: 'メインフレーム・オーバーライド',
    Void: 'ダーク・ウェブ・スパイダー',
    Inferno: 'ファイアウォール・メルドダウン',
    Solana: 'スマート・コントラクト・ブリーチ',
    Glitch: 'スタック・オーバーフロー・バグ',
  },
  Ranger: {
    Cyber: 'オプティカル・レーザー・ショット',
    Void: 'ファントム・シャドウ・アロー',
    Inferno: 'デトネーション・トリガー',
    Solana: 'スピード・オブ・ライト・アロー',
    Glitch: 'ゴースト・マルチプレックス・アイ',
  },
  Cyborg: {
    Cyber: 'サイバー・インパルス・ビーム',
    Void: 'ダークマター・シンギュラリティ',
    Inferno: 'ギガ・プラズマ・キャノン',
    Solana: 'グリーン・サンライト・レイザー',
    Glitch: '暴走システム・オーバードライブ',
  },
};

export const ANCIENT_STORY_JA =
  'オンチェーンの究極進化。神聖なる光の加護を受け、全ネットワークを照らす超越守護者。';
export const ANCIENT_SKILL_JA = 'ジャスティス・ゴールド・ヘイロー';

export const STORIES_EN: Record<string, Record<string, string>> = {
  Warrior: {
    Cyber:
      'Guardian of the digital grid. A cybernetic blade master defending every firewall.',
    Void: 'Fusing abyssal sorcery with swordsmanship, a shadow duelist emerging from dark dimensions.',
    Inferno:
      'Bearing a greatsword forged in molten lava, a crimson vanguard who turns battlefields to ash.',
    Solana:
      'Watcher of Solana high-speed validators, an emerald knight who strikes down rogue transactions.',
    Glitch:
      'A corrupted blademaster thriving on broken code, cleaving space-time along unpredictable vectors.',
  },
  Mage: {
    Cyber:
      'Master of network cryptography who summons digital tempests through pure mathematical formulas.',
    Void: 'Channeling emptiness from the abyssal rift to cast erasure rituals beyond existence.',
    Inferno:
      'Drawing solar fire directly from stellar cores, a radiant sage who reduces all to cinders.',
    Solana:
      'A Solana oracle transmuting blockchain vitality into restorative blessings and light.',
    Glitch:
      'A chaos mage whose shattered incantations conjure destructive static and improbable miracles.',
  },
  Hacker: {
    Cyber:
      'A legendary netrunner capable of breaching any mainframe and rewriting reality at the byte level.',
    Void: 'Lurking in the deepest dark-web relays, a phantom broker trading encrypted shadows.',
    Inferno:
      'An incendiary cracker who drives target servers past thermal limits until hardware melts.',
    Solana:
      'A security auditor who inspects DeFi protocols and verifies multi-million-dollar contracts in an instant.',
    Glitch:
      'An elusive phantom executing infinite parallel threads by bugging even their own runtime.',
  },
  Ranger: {
    Cyber:
      'Cloaked in optical stealth camouflage, a precision sniper locking targets with laser optics.',
    Void: 'Melting silently into darkness, a void assassin blinking seamlessly from shadow to shadow.',
    Inferno:
      'An inferno tracker unleashing rapid-fire explosive bolts to shatter any encirclement.',
    Solana:
      'A nimble trailblazer roaming Solana primeval chains in search of ancient token relics.',
    Glitch:
      'A glitch hunter firing synchronized volleys across fractured space-time with afterimages in tow.',
  },
  Cyborg: {
    Cyber:
      'A hyper-advanced android with 80% cybernetic chassis, optical-fiber neural links, and super-processors.',
    Void: 'An emotionless siege unit powered by a stabilized dark-matter core.',
    Inferno:
      'A heavy assault cyborg armed with an ultra-hot plasma cannon mounted to its right arm.',
    Solana:
      'An ecological mecha drawing direct energy from Solana throughput for limitless stamina.',
    Glitch:
      'An overdriven legacy combat frame surging forward amidst cascading system alerts.',
  },
};

export const SKILLS_EN: Record<string, Record<string, string>> = {
  Warrior: {
    Cyber: 'Laser Grid Slash',
    Void: 'Shadow Void Caliber',
    Inferno: 'Inferno Ignition',
    Solana: 'Solana Lightning Charge',
    Glitch: 'Catastrophic Error Break',
  },
  Mage: {
    Cyber: 'Digital Coding Rain',
    Void: 'Oblivion Dimension',
    Inferno: 'Solar Prominence',
    Solana: 'Block Validation Shield',
    Glitch: 'Chaos Noise Spectrum',
  },
  Hacker: {
    Cyber: 'Mainframe Override',
    Void: 'Dark Web Spider',
    Inferno: 'Firewall Meltdown',
    Solana: 'Smart Contract Breach',
    Glitch: 'Stack Overflow Exploit',
  },
  Ranger: {
    Cyber: 'Optical Laser Shot',
    Void: 'Phantom Shadow Arrow',
    Inferno: 'Detonation Trigger',
    Solana: 'Speed of Light Arrow',
    Glitch: 'Ghost Multiplex Eye',
  },
  Cyborg: {
    Cyber: 'Cyber Impulse Beam',
    Void: 'Dark Matter Singularity',
    Inferno: 'Giga Plasma Cannon',
    Solana: 'Green Sunlight Razor',
    Glitch: 'Runaway Overdrive',
  },
};

export const ANCIENT_STORY_EN =
  'The ultimate on-chain evolution. Blessed by sacred light, a transcendent guardian illuminating the entire network.';
export const ANCIENT_SKILL_EN = 'Justice Gold Halo';

const ELEMENT_LABELS_EN: Record<string, string> = {
  'Angel (古代神話)': 'Angel (Ancient)',
};

const PERSONALITY_LABELS_EN: Record<string, string> = {
  'Divine (神聖)': 'Divine',
};

export function getLocalizedElement(element: string, locale: 'ja' | 'en'): string {
  if (locale !== 'en') return element;
  return ELEMENT_LABELS_EN[element] ?? element;
}

export function getLocalizedPersonality(personality: string, locale: 'ja' | 'en'): string {
  if (locale !== 'en') return personality;
  return PERSONALITY_LABELS_EN[personality] ?? personality;
}

export function getLocalizedStory(
  className: string,
  element: string,
  stage: number,
  locale: 'ja' | 'en',
): string {
  if (stage === ANCIENT_STAGE) {
    return locale === 'en' ? ANCIENT_STORY_EN : ANCIENT_STORY_JA;
  }
  if (locale === 'en') {
    return (
      STORIES_EN[className]?.[element] ??
      'An enigmatic denizen born from the blockchain.'
    );
  }
  return STORIES[className]?.[element] ?? '謎に包まれたブロックチェーンの住人。';
}

export function getLocalizedSkill(
  className: string,
  element: string,
  stage: number,
  locale: 'ja' | 'en',
  fallbackSkill?: string,
): string {
  if (stage === ANCIENT_STAGE) {
    return locale === 'en' ? ANCIENT_SKILL_EN : ANCIENT_SKILL_JA;
  }
  if (locale === 'en') {
    return SKILLS_EN[className]?.[element] ?? fallbackSkill ?? 'Arcane Burst';
  }
  return SKILLS[className]?.[element] ?? fallbackSkill ?? '謎の呪文';
}
