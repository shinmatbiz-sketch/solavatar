'use client';

import { useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BASE58_ADDRESS } from '@/lib/address';
import { isDemoAddress } from '@/lib/fixtures';
import { generateCharacterData, computeFrontView, ANCIENT_STAGE } from '@/lib/skinGenerator';
import { useWallet } from '@/components/wallet/WalletProvider';

export interface DemoProfileSummary {
  id: string;
  name: string;
  label: string;
  className: string;
  element: string;
  level: number;
  total: number;
  stage: number;
  skill: string;
  skinPixels: number[];
}

interface ArenaSelectClientProps {
  initialP1?: string;
  initialP2?: string;
  demoProfiles?: Record<string, DemoProfileSummary>;
}

const DEMO_CHARS = [
  { id: 'demo:newbie', name: 'Newbie', label: 'はじめたばかり', stage: 0 },
  { id: 'demo:degen', name: 'Degen', label: 'DeFiデゲン', stage: 2 },
  { id: 'demo:og', name: 'OG', label: '古参ホルダー', stage: 4 },
  { id: 'demo:ancient', name: 'Ancient', label: '超クジラ', stage: 6 },
] as const;

const RECOMMENDED_MATCHES = [
  {
    title: '🔥 好カード対決',
    desc: 'DeFi・NFTを駆け巡るデゲン vs 2021年からの古参ホルダー',
    p1: 'demo:degen',
    p2: 'demo:og',
  },
  {
    title: '⚡ 下剋上挑戦',
    desc: 'はじめたてのビギナーが歴戦のデゲンに挑む！',
    p1: 'demo:newbie',
    p2: 'demo:degen',
  },
  {
    title: '👑 超クジラ討伐戦',
    desc: '古参ホルダー vs オンチェーン全知全能の超クジラ',
    p1: 'demo:og',
    p2: 'demo:ancient',
  },
];

function isValidAddress(addr: string): boolean {
  const trimmed = addr.trim();
  if (!trimmed) return false;
  return isDemoAddress(trimmed) || BASE58_ADDRESS.test(trimmed);
}

function getCharStage(addr: string): number {
  if (addr === 'demo:ancient') return ANCIENT_STAGE;
  if (addr === 'demo:og') return 4;
  if (addr === 'demo:degen') return 2;
  return 0;
}

export function ArenaSelectClient({
  initialP1 = 'demo:degen',
  initialP2 = 'demo:og',
  demoProfiles = {},
}: ArenaSelectClientProps) {
  const router = useRouter();
  const { connectedAddress } = useWallet();

  const [p1, setP1] = useState(initialP1);
  const [p2, setP2] = useState(initialP2);

  const p1Valid = isValidAddress(p1);
  const p2Valid = isValidAddress(p2);
  const canFight = p1Valid && p2Valid;

  // Swap P1 and P2
  const handleSwap = () => {
    setP1(p2);
    setP2(p1);
  };

  // Pick Random Matchup
  const handleRandom = () => {
    const list = DEMO_CHARS.map((c) => c.id);
    const r1 = list[Math.floor(Math.random() * list.length)];
    let r2 = list[Math.floor(Math.random() * list.length)];
    if (r1 === r2) {
      const filtered = list.filter((id) => id !== r1);
      r2 = filtered[Math.floor(Math.random() * filtered.length)];
    }
    setP1(r1);
    setP2(r2);
  };

  // Launch Fight
  const handleFight = () => {
    if (!canFight) return;
    const targetUrl = `/playground/${encodeURIComponent(p1.trim())}/${encodeURIComponent(p2.trim())}`;
    router.push(targetUrl);
  };

  // Character preview generator
  const getFighterPreview = useCallback(
    (addr: string, isValid: boolean) => {
      if (!isValid) return null;
      const summary = demoProfiles[addr];
      if (summary) {
        const view = computeFrontView(summary.skinPixels, summary.stage);
        return {
          name: summary.name,
          className: summary.className,
          element: summary.element,
          level: summary.level,
          total: summary.total,
          skill: summary.skill,
          view,
        };
      }

      try {
        const stage = getCharStage(addr);
        const data = generateCharacterData(addr, stage);
        const view = computeFrontView(data.skinPixels, stage);
        return {
          name: data.name,
          className: data.className,
          element: data.element,
          level: data.stats.hp,
          total: Math.round((data.stats.hp + data.stats.atk + data.stats.def + data.stats.spd) / 4),
          skill: data.skill,
          view,
        };
      } catch {
        return null;
      }
    },
    [demoProfiles],
  );

  const p1Preview = useMemo(() => getFighterPreview(p1, p1Valid), [p1, p1Valid, getFighterPreview]);
  const p2Preview = useMemo(() => getFighterPreview(p2, p2Valid), [p2, p2Valid, getFighterPreview]);

  const renderSmallAvatar = (view: ReturnType<typeof computeFrontView>) => {
    const rects: React.ReactNode[] = [];
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 16; x++) {
        const c = view[y]?.[x];
        if (c && c.a > 0) {
          rects.push(
            <rect
              key={`${x}-${y}`}
              x={x + 8}
              y={y}
              width={1}
              height={1}
              fill={`rgba(${c.r},${c.g},${c.b},${c.a / 255})`}
            />,
          );
        }
      }
    }
    return (
      <svg
        viewBox="0 0 32 32"
        className="w-20 h-20"
        style={{ imageRendering: 'pixelated' }}
        shapeRendering="crispEdges"
      >
        {rects}
      </svg>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 flex flex-col gap-8 fade-in">
      {/* Title Header */}
      <div className="text-center flex flex-col items-center gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-surface border border-line text-xs font-arcade text-accent mb-1">
          <span>▚▚</span> SOLAVATAR 3D ARENA
        </div>
        <h1 className="text-2xl sm:text-4xl font-arcade tracking-wider text-ink">
          ARENA SELECT
        </h1>
        <p className="text-sm text-muted font-pixel max-w-md leading-6">
          対戦させたい2つのウォレットアドレスを入力するか、デモアバターを選んでバトルを開始しよう！
        </p>
      </div>

      {/* Recommended Match Cards (1-Click Direct Fight Links) */}
      <div className="flex flex-col gap-3">
        <span className="text-[10px] font-arcade text-muted uppercase tracking-wider">
          RECOMMENDED MATCHES — 1クリック即対戦
        </span>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {RECOMMENDED_MATCHES.map((m) => (
            <Link
              key={m.title}
              href={`/playground/${encodeURIComponent(m.p1)}/${encodeURIComponent(m.p2)}`}
              className="p-3.5 text-left border border-line flex flex-col justify-between gap-2 pixel-glass-card pixel-glass-card--link hover:border-accent hover:bg-accent/10 transition-colors"
            >
              <div>
                <p className="text-xs font-arcade text-ink">{m.title}</p>
                <p className="text-[11px] text-muted font-pixel mt-1 leading-5">{m.desc}</p>
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-accent/80 border-t border-line/60 pt-2">
                <span>{m.p1.replace('demo:', '')}</span>
                <span className="text-amber">VS</span>
                <span>{m.p2.replace('demo:', '')}</span>
                <span className="text-accent text-[9px] font-arcade">⚔️ FIGHT →</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Main Fighter Selection Box (2 Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-center">
        {/* P1 Column */}
        <div className="pixel-frame p-5 bg-surface flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-line pb-2">
            <span className="text-xs font-arcade text-accent">1P (LEFT)</span>
            {connectedAddress && (
              <button
                type="button"
                onClick={() => setP1(connectedAddress)}
                className="pixel-btn pixel-btn--ghost px-2 py-0.5 text-[10px]"
              >
                🎮 自分のウォレット
              </button>
            )}
          </div>

          {/* Quick Demo Chips */}
          <div className="flex flex-wrap gap-1.5">
            {DEMO_CHARS.map((c) => {
              const summary = demoProfiles[c.id];
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setP1(c.id)}
                  className={`px-2 py-1 text-[10px] font-pixel border ${
                    p1 === c.id
                      ? 'border-accent text-accent bg-accent/10'
                      : 'border-line text-muted hover:text-ink'
                  }`}
                >
                  {c.name} {summary ? `(Lv.${summary.level})` : ''}
                </button>
              );
            })}
          </div>

          {/* Address Input */}
          <div>
            <label htmlFor="p1-input" className="block text-[10px] text-muted mb-1 font-mono">
              Solana Address or demo:*
            </label>
            <input
              id="p1-input"
              type="text"
              value={p1}
              onChange={(e) => setP1(e.target.value.trim())}
              placeholder="Base58 または demo:degen"
              className="pixel-input w-full px-3 py-2 text-xs font-mono"
            />
            {!p1Valid && p1.length > 0 && (
              <p className="text-[10px] text-danger mt-1">有効なSolanaアドレスを入力してください</p>
            )}
          </div>

          {/* Fighter Preview */}
          <div className="h-32 pet-screen border border-line flex items-center justify-center p-2 shadow-inner">
            {p1Preview ? (
              <div className="flex items-center gap-3 w-full">
                {renderSmallAvatar(p1Preview.view)}
                <div className="flex flex-col gap-0.5 truncate">
                  <div className="flex items-center gap-1.5 truncate">
                    <p className="text-xs font-arcade text-ink truncate">{p1Preview.name}</p>
                    <span className="text-[9px] text-amber font-mono">Lv.{p1Preview.level}</span>
                  </div>
                  <p className="text-[10px] text-accent font-pixel">クラス: {p1Preview.className}</p>
                  <p className="text-[10px] text-muted font-pixel">属性: {p1Preview.element}</p>
                  <p className="text-[9px] text-amber font-mono">総合スコア: {p1Preview.total} pt</p>
                </div>
              </div>
            ) : (
              <span className="text-xs text-muted/60 font-pixel">未入力または無効なアドレス</span>
            )}
          </div>
        </div>

        {/* Center Swap & VS Controls */}
        <div className="flex md:flex-col items-center justify-center gap-2 py-2">
          <button
            type="button"
            onClick={handleSwap}
            className="pixel-btn pixel-btn--ghost px-3 py-2 text-xs flex items-center gap-1"
            title="左右ファイターを入れ替えます"
          >
            <span className="font-arcade">⇄</span>
            <span className="text-[10px] hidden md:inline">入れ替え</span>
          </button>

          <span className="font-arcade text-amber text-lg px-2">VS</span>

          <button
            type="button"
            onClick={handleRandom}
            className="pixel-btn pixel-btn--ghost px-3 py-2 text-xs flex items-center gap-1"
            title="ランダム対戦を選びます"
          >
            <span>🎲</span>
            <span className="text-[10px] hidden md:inline">ランダム</span>
          </button>
        </div>

        {/* P2 Column */}
        <div className="pixel-frame p-5 bg-surface flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-line pb-2">
            <span className="text-xs font-arcade text-danger">2P (RIGHT)</span>
            {connectedAddress && (
              <button
                type="button"
                onClick={() => setP2(connectedAddress)}
                className="pixel-btn pixel-btn--ghost px-2 py-0.5 text-[10px]"
              >
                🎮 自分のウォレット
              </button>
            )}
          </div>

          {/* Quick Demo Chips */}
          <div className="flex flex-wrap gap-1.5">
            {DEMO_CHARS.map((c) => {
              const summary = demoProfiles[c.id];
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setP2(c.id)}
                  className={`px-2 py-1 text-[10px] font-pixel border ${
                    p2 === c.id
                      ? 'border-danger text-danger bg-danger/10'
                      : 'border-line text-muted hover:text-ink'
                  }`}
                >
                  {c.name} {summary ? `(Lv.${summary.level})` : ''}
                </button>
              );
            })}
          </div>

          {/* Address Input */}
          <div>
            <label htmlFor="p2-input" className="block text-[10px] text-muted mb-1 font-mono">
              Solana Address or demo:*
            </label>
            <input
              id="p2-input"
              type="text"
              value={p2}
              onChange={(e) => setP2(e.target.value.trim())}
              placeholder="Base58 または demo:og"
              className="pixel-input w-full px-3 py-2 text-xs font-mono"
            />
            {!p2Valid && p2.length > 0 && (
              <p className="text-[10px] text-danger mt-1">有効なSolanaアドレスを入力してください</p>
            )}
          </div>

          {/* Fighter Preview */}
          <div className="h-32 pet-screen border border-line flex items-center justify-center p-2 shadow-inner">
            {p2Preview ? (
              <div className="flex items-center gap-3 w-full">
                <div style={{ transform: 'scaleX(-1)' }}>
                  {renderSmallAvatar(p2Preview.view)}
                </div>
                <div className="flex flex-col gap-0.5 truncate">
                  <div className="flex items-center gap-1.5 truncate">
                    <p className="text-xs font-arcade text-ink truncate">{p2Preview.name}</p>
                    <span className="text-[9px] text-amber font-mono">Lv.{p2Preview.level}</span>
                  </div>
                  <p className="text-[10px] text-danger font-pixel">クラス: {p2Preview.className}</p>
                  <p className="text-[10px] text-muted font-pixel">属性: {p2Preview.element}</p>
                  <p className="text-[9px] text-amber font-mono">総合スコア: {p2Preview.total} pt</p>
                </div>
              </div>
            ) : (
              <span className="text-xs text-muted/60 font-pixel">未入力または無効なアドレス</span>
            )}
          </div>
        </div>
      </div>

      {/* Main Fight CTA */}
      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={handleFight}
          disabled={!canFight}
          className={`w-full max-w-md py-4 text-sm sm:text-base font-arcade tracking-widest text-[#06281a] ${
            canFight
              ? 'pixel-btn shadow-[0_0_24px_rgba(98,230,168,0.4)]'
              : 'opacity-50 cursor-not-allowed bg-muted text-bg border-line'
          }`}
        >
          ⚔️ INSERT COIN — FIGHT!
        </button>
        <span className="text-[11px] text-muted font-pixel">
          決定論的バトルシミュレータにより100%同一の結果がURLで再現されます
        </span>
      </div>
    </div>
  );
}
