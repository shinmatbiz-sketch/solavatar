import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { normalizeElementKey, SoundEngine, createSoundEngine } from './soundEngine';

describe('normalizeElementKey', () => {
  it('correctly maps all 6 elements and variations', () => {
    expect(normalizeElementKey('Cyber')).toBe('cyber');
    expect(normalizeElementKey('cyber')).toBe('cyber');
    expect(normalizeElementKey('Cyborg')).toBe('cyber');

    expect(normalizeElementKey('Void')).toBe('void');
    expect(normalizeElementKey('Inferno')).toBe('inferno');
    expect(normalizeElementKey('Solana')).toBe('solana');
    expect(normalizeElementKey('Glitch')).toBe('glitch');

    // Ancient angel
    expect(normalizeElementKey('Angel')).toBe('angel');
    expect(normalizeElementKey('Angel (古代神話)')).toBe('angel');
    expect(normalizeElementKey('angel-divine')).toBe('angel');
  });

  it('falls back to glitch on unknown or null element', () => {
    expect(normalizeElementKey(null)).toBe('glitch');
    expect(normalizeElementKey(undefined)).toBe('glitch');
    expect(normalizeElementKey('')).toBe('glitch');
    expect(normalizeElementKey('UnknownElement')).toBe('glitch');
  });
});

describe('SoundEngine', () => {
  let createdNodes: string[] = [];

  class MockAudioNode {
    connect = vi.fn();
    disconnect = vi.fn();
  }

  class MockAudioParam {
    value = 0;
    setValueAtTime = vi.fn();
    exponentialRampToValueAtTime = vi.fn();
    linearRampToValueAtTime = vi.fn();
  }

  class MockOscillatorNode extends MockAudioNode {
    type = 'sine';
    frequency = new MockAudioParam();
    start = vi.fn();
    stop = vi.fn();
    constructor() {
      super();
      createdNodes.push('oscillator');
    }
  }

  class MockGainNode extends MockAudioNode {
    gain = new MockAudioParam();
    constructor() {
      super();
      createdNodes.push('gain');
    }
  }

  class MockBiquadFilterNode extends MockAudioNode {
    type = 'lowpass';
    frequency = new MockAudioParam();
    Q = new MockAudioParam();
    constructor() {
      super();
      createdNodes.push('filter');
    }
  }

  class MockAudioBufferSourceNode extends MockAudioNode {
    buffer: unknown = null;
    start = vi.fn();
    stop = vi.fn();
    constructor() {
      super();
      createdNodes.push('bufferSource');
    }
  }

  class MockAudioContext {
    state: AudioContextState = 'running';
    currentTime = 10;
    sampleRate = 44100;
    destination = new MockAudioNode();
    resume = vi.fn().mockResolvedValue(undefined);
    close = vi.fn().mockResolvedValue(undefined);
    createOscillator = vi.fn(() => new MockOscillatorNode());
    createGain = vi.fn(() => new MockGainNode());
    createBiquadFilter = vi.fn(() => new MockBiquadFilterNode());
    createBufferSource = vi.fn(() => new MockAudioBufferSourceNode());
    createBuffer = vi.fn((_channels: number, length: number) => ({
      getChannelData: () => new Float32Array(length),
    }));
  }

  beforeEach(() => {
    createdNodes = [];
    vi.stubGlobal('AudioContext', MockAudioContext);
    vi.stubGlobal('window', {
      AudioContext: MockAudioContext,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('starts disabled by default and does not produce sound when disabled', () => {
    const engine = createSoundEngine(false);
    expect(engine.isEnabled()).toBe(false);

    engine.playAttack();
    engine.playHit(false);
    engine.playSkill('Cyber');
    engine.playVictory();

    // Zero audio nodes created when disabled
    expect(createdNodes).toHaveLength(0);
  });

  it('produces audio nodes when enabled and unlocked', () => {
    const engine = createSoundEngine(false);
    engine.setEnabled(true);
    expect(engine.isEnabled()).toBe(true);

    engine.playToggleOn();
    expect(createdNodes).toContain('oscillator');
    expect(createdNodes).toContain('gain');

    createdNodes = [];
    engine.playAttack();
    expect(createdNodes).toContain('oscillator');

    createdNodes = [];
    engine.playHit(true);
    expect(createdNodes).toContain('bufferSource');
    expect(createdNodes).toContain('filter');

    createdNodes = [];
    engine.playEvade();
    expect(createdNodes).toContain('bufferSource');

    // Test all 6 elemental skills
    const elements = ['cyber', 'void', 'inferno', 'solana', 'glitch', 'Angel (古代神話)'];
    for (const elem of elements) {
      createdNodes = [];
      engine.playSkill(elem);
      expect(createdNodes.length).toBeGreaterThan(0);
    }

    createdNodes = [];
    engine.playVictory();
    expect(createdNodes).toContain('oscillator');

    // Dispose
    engine.dispose();
  });

  it('handles SSR environment (window undefined or AudioContext missing) gracefully', () => {
    vi.stubGlobal('AudioContext', undefined);
    const engine = new SoundEngine(true);

    expect(() => {
      engine.unlock();
      engine.playAttack();
      engine.playHit();
      engine.playSkill('Void');
      engine.dispose();
    }).not.toThrow();
  });
});
