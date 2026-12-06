'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { FighterSnapshot, BattleTurnEvent, FighterSide, CameraMode } from './types';
import { buildVoxelAvatar, type AvatarInstance } from './VoxelAvatarBuilder';
import { createElementalVfxController } from './elementalVfx';
import { ArenaFallback2D } from './ArenaFallback2D';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import { getMessages } from '@/lib/i18n/messages';
import { getLocalizedSkill } from '@/lib/skin/data';

interface ArenaScene3DProps {
  p1: FighterSnapshot;
  p2: FighterSnapshot;
  activeEvent: BattleTurnEvent | null;
  winner: FighterSide | null;
  isFinished: boolean;
  cameraMode: CameraMode;
  onCameraModeChange?: (mode: CameraMode) => void;
}

interface Particle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

let cachedArenaWebGL: boolean | null = null;

function checkWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  if (cachedArenaWebGL !== null) return cachedArenaWebGL;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
    cachedArenaWebGL = !!gl;
    if (gl && 'getExtension' in gl) {
      const loseExt = (gl as WebGLRenderingContext).getExtension('WEBGL_lose_context');
      loseExt?.loseContext();
    }
    return cachedArenaWebGL;
  } catch {
    cachedArenaWebGL = false;
    return false;
  }
}

export function ArenaScene3D({
  p1,
  p2,
  activeEvent,
  winner,
  isFinished,
  cameraMode,
  onCameraModeChange,
}: ArenaScene3DProps) {
  const { locale } = useLanguage();
  const t = getMessages(locale).arena;
  const containerRef = useRef<HTMLDivElement>(null);

  const [hasWebGL, setHasWebGL] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [manual2D, setManual2D] = useState(false);

  // References to keep animation loop stable
  const animStateRef = useRef({
    cameraMode,
    activeEvent,
    winner,
    isFinished,
    attackProgress: 0,
    hitProgress: 0,
    isAttacking: false,
    hasTriggeredHit: false,
    attacker: null as FighterSide | null,
    defender: null as FighterSide | null,
    isCrit: false,
    isSkill: false,
    isEvaded: false,
    shakeIntensity: 0,
    hasTriggeredVfx: false,
    orbitTheta: 0,
    orbitPhi: Math.PI / 4,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragStartTheta: 0,
    dragStartPhi: 0,
  });

  // Keep animStateRef in sync with props
  useEffect(() => {
    animStateRef.current.cameraMode = cameraMode;
    animStateRef.current.winner = winner;
    animStateRef.current.isFinished = isFinished;
  }, [cameraMode, winner, isFinished]);

  // Handle incoming battle event (single source of truth: animate loop triggers hit)
  useEffect(() => {
    if (!activeEvent) return;

    const state = animStateRef.current;
    state.activeEvent = activeEvent;
    state.attacker = activeEvent.attacker;
    state.defender = activeEvent.defender;
    state.isCrit = activeEvent.isCrit;
    state.isSkill = activeEvent.actionType === 'skill';
    state.isEvaded = activeEvent.isEvaded;
    state.attackProgress = 0;
    state.hitProgress = 0;
    state.hasTriggeredHit = false;
    state.hasTriggeredVfx = false;
    state.isAttacking = true;
  }, [activeEvent]);

  // Main Three.js Scene Setup & Render Loop
  useEffect(() => {
    // 1. Synchronous WebGL & reduced-motion check before renderer creation
    const webglOk = checkWebGL();
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!webglOk || reducedMotion || manual2D) {
      if (!webglOk) {
        setTimeout(() => setHasWebGL(false), 0);
      }
      if (reducedMotion) {
        setTimeout(() => setPrefersReducedMotion(true), 0);
      }
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 420;

    // 2. Scene, Camera, Renderer (with try/catch WebGL protection)
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x181e42);
    scene.fog = new THREE.FogExp2(0x242d5e, 0.015);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 3.2, 8.5);
    camera.lookAt(0, 1.8, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setTimeout(() => setHasWebGL(false), 0);
      return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    // Track resources for disposal
    const sceneGeometries: THREE.BufferGeometry[] = [];
    const sceneMaterials: THREE.Material[] = [];

    // Elemental 3D VFX Controller
    const vfx = createElementalVfxController(scene);

    // 3. Bright & Pop Lighting (Daylight Hemi + Warm Key + Sky Fill + Rim)
    const hemiLight = new THREE.HemisphereLight(0xfff9ee, 0x7a8be0, 1.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.8);
    keyLight.position.set(4, 10, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x9be7ff, 0.9);
    fillLight.position.set(-5, 5, 4);
    scene.add(fillLight);

    // Rim lights linked to fighter attribute accent colors (SPEC.md §3)
    const p1AccentColor = new THREE.Color(p1.colors.accent);
    const p1Rim = new THREE.PointLight(p1AccentColor, 2.2, 16);
    p1Rim.position.set(-6, 3.5, -2);
    scene.add(p1Rim);

    const p2AccentColor = new THREE.Color(p2.colors.accent);
    const p2Rim = new THREE.PointLight(p2AccentColor, 2.2, 16);
    p2Rim.position.set(6, 3.5, -2);
    scene.add(p2Rim);

    // 4. Stage Components
    // Neon Grid Floor
    const grid = new THREE.GridHelper(32, 32, 0x62e6a8, 0x3d4985);
    grid.position.y = -0.01;
    scene.add(grid);

    // Octagonal Arena Platform
    const platformGeo = new THREE.CylinderGeometry(7.2, 7.5, 0.2, 8);
    sceneGeometries.push(platformGeo);
    const platformMat = new THREE.MeshStandardMaterial({
      color: 0xdce4ff,
      roughness: 0.3,
      metalness: 0.1,
    });
    sceneMaterials.push(platformMat);
    const platform = new THREE.Mesh(platformGeo, platformMat);
    platform.position.y = -0.1;
    platform.receiveShadow = true;
    scene.add(platform);

    // Octagon glowing border
    const octRingGeo = new THREE.RingGeometry(7.1, 7.35, 8);
    sceneGeometries.push(octRingGeo);
    const octRingMat = new THREE.MeshBasicMaterial({
      color: 0x62e6a8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8,
    });
    sceneMaterials.push(octRingMat);
    const octRing = new THREE.Mesh(octRingGeo, octRingMat);
    octRing.rotation.x = -Math.PI / 2;
    octRing.position.y = 0.01;
    scene.add(octRing);

    // Center VS circle decal
    const centerCircleGeo = new THREE.RingGeometry(1.6, 1.75, 32);
    sceneGeometries.push(centerCircleGeo);
    const centerCircleMat = new THREE.MeshBasicMaterial({
      color: 0xffc46b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6,
    });
    sceneMaterials.push(centerCircleMat);
    const centerCircle = new THREE.Mesh(centerCircleGeo, centerCircleMat);
    centerCircle.rotation.x = -Math.PI / 2;
    centerCircle.position.y = 0.015;
    scene.add(centerCircle);

    // Floating pixel dust particles
    const particleCount = 90;
    const dustGeo = new THREE.BufferGeometry();
    const dustPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      dustPositions[i] = (Math.random() - 0.5) * 16;
      dustPositions[i + 1] = Math.random() * 6;
      dustPositions[i + 2] = (Math.random() - 0.5) * 14;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    sceneGeometries.push(dustGeo);
    const dustMat = new THREE.PointsMaterial({
      size: 0.1,
      color: 0x62e6a8,
      transparent: true,
      opacity: 0.55,
    });
    sceneMaterials.push(dustMat);
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // 5. Build 3D Articulated Avatars
    const p1Avatar: AvatarInstance = buildVoxelAvatar(p1, 'p1');
    p1Avatar.root.position.set(-2.8, 0, 0);
    scene.add(p1Avatar.root);

    const p2Avatar: AvatarInstance = buildVoxelAvatar(p2, 'p2');
    p2Avatar.root.position.set(2.8, 0, 0);
    scene.add(p2Avatar.root);

    // Shared reusable particle materials to prevent memory leaks
    const particleMaterials = {
      accent: new THREE.MeshBasicMaterial({ color: 0x62e6a8 }),
      amber: new THREE.MeshBasicMaterial({ color: 0xffc46b }),
      danger: new THREE.MeshBasicMaterial({ color: 0xff7d92 }),
    };
    Object.values(particleMaterials).forEach((m) => sceneMaterials.push(m));

    const activeParticles: Particle[] = [];
    const particleBoxGeo = new THREE.BoxGeometry(0.08, 0.08, 0.08);
    sceneGeometries.push(particleBoxGeo);

    // Shockwave ring for special skills / critical hits
    const shockwaveGeo = new THREE.RingGeometry(0.3, 0.5, 32);
    sceneGeometries.push(shockwaveGeo);
    const shockwaveMat = new THREE.MeshBasicMaterial({
      color: 0xffc46b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
    });
    sceneMaterials.push(shockwaveMat);
    const shockwave = new THREE.Mesh(shockwaveGeo, shockwaveMat);
    shockwave.rotation.x = -Math.PI / 2;
    shockwave.position.y = 0.05;
    scene.add(shockwave);
    let shockwaveLife = 0;

    const spawnHitParticles = (x: number, y: number, colorHex: number, count = 20) => {
      const pMat =
        colorHex === 0xffc46b
          ? particleMaterials.amber
          : colorHex === 0xff7d92
          ? particleMaterials.danger
          : particleMaterials.accent;

      for (let i = 0; i < count; i++) {
        const mesh = new THREE.Mesh(particleBoxGeo, pMat);
        mesh.position.set(
          x + (Math.random() - 0.5) * 0.4,
          y + (Math.random() - 0.5) * 0.6,
          (Math.random() - 0.5) * 0.4,
        );
        scene.add(mesh);
        activeParticles.push({
          mesh,
          vx: (Math.random() - 0.5) * 0.12,
          vy: Math.random() * 0.12 + 0.04,
          vz: (Math.random() - 0.5) * 0.12,
          life: 0,
          maxLife: 30 + Math.random() * 20,
        });
      }
    };

    // 6. Pointer Controls for 360 Orbit Mode
    const onPointerDown = (e: PointerEvent) => {
      const state = animStateRef.current;
      state.isDragging = true;
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;
      state.dragStartTheta = state.orbitTheta;
      state.dragStartPhi = state.orbitPhi;
    };

    const onPointerMove = (e: PointerEvent) => {
      const state = animStateRef.current;
      if (!state.isDragging) return;
      const dx = e.clientX - state.dragStartX;
      const dy = e.clientY - state.dragStartY;
      state.orbitTheta = state.dragStartTheta - dx * 0.008;
      state.orbitPhi = Math.max(0.1, Math.min(Math.PI / 2 - 0.05, state.dragStartPhi - dy * 0.008));
    };

    const onPointerUp = () => {
      animStateRef.current.isDragging = false;
    };

    const domElement = renderer.domElement;
    domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // 7. Resize Handler
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // 8. Animation Loop
    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const elapsedTime = clock.getElapsedTime();
      const state = animStateRef.current;

      // Update ambient floating dust (fixed indexing)
      const dustPos = dustGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < dustPos.count; i++) {
        let y = dustPos.getY(i);
        y += delta * 0.4;
        if (y > 6) y = 0;
        dustPos.setY(i, y);
      }
      dustPos.needsUpdate = true;

      // Update active particles
      for (let i = activeParticles.length - 1; i >= 0; i--) {
        const p = activeParticles[i];
        p.life++;
        p.mesh.position.x += p.vx;
        p.mesh.position.y += p.vy;
        p.mesh.position.z += p.vz;
        p.vy -= 0.004; // gravity
        p.mesh.scale.multiplyScalar(0.95);
        if (p.life >= p.maxLife) {
          scene.remove(p.mesh);
          activeParticles.splice(i, 1);
        }
      }

      // Update 3D Elemental VFX
      vfx.update(delta);

      // Trigger 3D Elemental Skill VFX on skill attack start
      if (state.isAttacking && state.isSkill && !state.hasTriggeredVfx) {
        state.hasTriggeredVfx = true;
        const attElement = state.attacker === 'p1' ? p1.element : p2.element;
        const attPos = state.attacker === 'p1' ? p1Avatar.root.position : p2Avatar.root.position;
        const defPos = state.defender === 'p1' ? p1Avatar.root.position : p2Avatar.root.position;
        vfx.trigger(attElement, attPos, defPos);
      }

      // Update shockwave
      if (shockwaveLife > 0) {
        shockwaveLife -= delta * 2.2;
        const scale = (1 - shockwaveLife) * 6;
        shockwave.scale.set(scale, scale, 1);
        shockwaveMat.opacity = Math.max(0, shockwaveLife * 0.8);
      }

      // Attack / Hit animation progression
      if (state.isAttacking) {
        state.attackProgress += delta * 2.8;

        if (state.attackProgress >= 1) {
          state.isAttacking = false;
          state.attackProgress = 0;
        }

        // Trigger hit halfway through attack (unified logic, no setTimeout race condition)
        if (state.attackProgress >= 0.45 && !state.hasTriggeredHit) {
          state.hasTriggeredHit = true;

          // Only trigger hit reaction, flash, damage particles, and shake when NOT evaded
          if (!state.isEvaded) {
            state.hitProgress = 0.01;
            const defSide = state.defender;
            const hitX = defSide === 'p1' ? -2.8 : 2.8;
            const particleColor = state.isSkill ? 0xffc46b : state.isCrit ? 0xff7d92 : 0x62e6a8;

            if (defSide === 'p1') {
              p1Avatar.flashDamage(140);
            } else {
              p2Avatar.flashDamage(140);
            }

            spawnHitParticles(hitX, 1.8, particleColor, state.isSkill ? 36 : 20);

            if (state.isSkill || state.isCrit) {
              shockwave.position.set(hitX, 0.05, 0);
              shockwaveLife = 1.0;
              shockwaveMat.color.setHex(state.isSkill ? 0xffc46b : 0xff7d92);
            }

            state.shakeIntensity = state.isSkill ? 0.35 : state.isCrit ? 0.25 : 0.12;
          }
        }
      }

      if (state.hitProgress > 0) {
        state.hitProgress += delta * 3.5;
        if (state.hitProgress >= 1) {
          state.hitProgress = 0;
        }
      }

      // Avatar Animation States
      if (state.isFinished && state.winner) {
        // Post-match victory / defeat celebration
        if (state.winner === 'p1') {
          p1Avatar.updateAnimation({ type: 'victory', time: elapsedTime });
          p2Avatar.updateAnimation({ type: 'defeat', time: elapsedTime });
        } else {
          p2Avatar.updateAnimation({ type: 'victory', time: elapsedTime });
          p1Avatar.updateAnimation({ type: 'defeat', time: elapsedTime });
        }
      } else if (state.isAttacking || state.hitProgress > 0) {
        // Battle action in progress
        const attSide = state.attacker;
        const defSide = state.defender;

        if (attSide === 'p1') {
          p1Avatar.updateAnimation({
            type: state.isSkill ? 'skill' : 'attack',
            time: elapsedTime,
            progress: state.attackProgress,
            isCrit: state.isCrit,
          });
        } else if (defSide === 'p1' && state.hitProgress > 0 && !state.isEvaded) {
          p1Avatar.updateAnimation({
            type: 'hit',
            time: elapsedTime,
            progress: state.hitProgress,
          });
        } else {
          p1Avatar.updateAnimation({ type: 'idle', time: elapsedTime });
        }

        if (attSide === 'p2') {
          p2Avatar.updateAnimation({
            type: state.isSkill ? 'skill' : 'attack',
            time: elapsedTime,
            progress: state.attackProgress,
            isCrit: state.isCrit,
          });
        } else if (defSide === 'p2' && state.hitProgress > 0 && !state.isEvaded) {
          p2Avatar.updateAnimation({
            type: 'hit',
            time: elapsedTime,
            progress: state.hitProgress,
          });
        } else {
          p2Avatar.updateAnimation({ type: 'idle', time: elapsedTime });
        }
      } else {
        // Idle between turns
        p1Avatar.updateAnimation({ type: 'idle', time: elapsedTime });
        p2Avatar.updateAnimation({ type: 'idle', time: elapsedTime });
      }

      // Camera Position & Shake
      let camX = 0;
      let camY = 3.2;
      let camZ = 8.5;
      let targetX = 0;
      let targetY = 1.8;
      let targetZ = 0;

      switch (state.cameraMode) {
        case 'vs': {
          camX = 0;
          camY = 3.2;
          camZ = 8.5;
          targetX = 0;
          targetY = 1.8;
          targetZ = 0;
          break;
        }
        case 'dynamic': {
          const focusX = state.isAttacking && state.attacker
            ? (state.attacker === 'p1' ? 0.8 : -0.8)
            : 0;
          const zoom = state.isAttacking && (state.isSkill || state.isCrit) ? 6.2 : 7.6;
          camX = THREE.MathUtils.lerp(camera.position.x, focusX, 0.08);
          camY = THREE.MathUtils.lerp(camera.position.y, 2.8, 0.08);
          camZ = THREE.MathUtils.lerp(camera.position.z, zoom, 0.08);
          targetX = focusX * 0.4;
          targetY = 1.8;
          break;
        }
        case 'orbit': {
          const r = 9.0;
          camX = r * Math.sin(state.orbitTheta) * Math.sin(state.orbitPhi);
          camY = r * Math.cos(state.orbitPhi);
          camZ = r * Math.cos(state.orbitTheta) * Math.sin(state.orbitPhi);
          targetX = 0;
          targetY = 1.8;
          targetZ = 0;
          break;
        }
      }

      // Apply screen shake decay
      if (state.shakeIntensity > 0) {
        camX += (Math.random() - 0.5) * state.shakeIntensity;
        camY += (Math.random() - 0.5) * state.shakeIntensity;
        camZ += (Math.random() - 0.5) * state.shakeIntensity;
        state.shakeIntensity = Math.max(0, state.shakeIntensity - delta * 0.8);
      }

      camera.position.set(camX, camY, camZ);
      camera.lookAt(targetX, targetY, targetZ);

      renderer.render(scene, camera);
    };

    animate();

    // 9. Strict Cleanup and Complete Resource Disposal
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);

      vfx.dispose();
      grid.dispose();
      p1Avatar.dispose();
      p2Avatar.dispose();

      sceneGeometries.forEach((g) => g.dispose());
      sceneMaterials.forEach((m) => m.dispose());

      activeParticles.forEach((p) => {
        scene.remove(p.mesh);
      });

      renderer.dispose();
      if (domElement.parentElement) {
        domElement.parentElement.removeChild(domElement);
      }
    };
  }, [p1, p2, hasWebGL, prefersReducedMotion, manual2D]);

  // Render 2D fallback when WebGL is absent, reduced motion is requested, or user toggled 2D
  if (!hasWebGL || prefersReducedMotion || manual2D) {
    return (
      <div className="relative w-full">
        <ArenaFallback2D
          p1={p1}
          p2={p2}
          activeEvent={activeEvent}
          winner={winner}
          isFinished={isFinished}
        />
        {/* Toggle back to 3D if supported */}
        {hasWebGL && !prefersReducedMotion && (
          <button
            type="button"
            onClick={() => setManual2D(false)}
            className="absolute top-3 right-3 z-30 pixel-btn px-2.5 py-1 text-[10px]"
          >
            {t.mode3dBtn}
          </button>
        )}
      </div>
    );
  }

  const activeAttacker = activeEvent
    ? activeEvent.attacker === 'p1'
      ? p1
      : p2
    : null;
  const activeSkillLabel = activeEvent
    ? activeAttacker
      ? getLocalizedSkill(
          activeAttacker.className,
          activeAttacker.element,
          activeAttacker.stats.stage,
          locale,
          activeEvent.skillName ?? t.specialSkillFallback,
        )
      : activeEvent.skillName ?? t.specialSkillFallback
    : t.specialSkillFallback;

  return (
    <div className="relative w-full h-[360px] sm:h-[420px] bg-[#0b0e1d] overflow-hidden select-none border-2 border-line">
      {/* Three.js Canvas Container */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top Overlay Controls: Camera Mode & 2D Toggle */}
      <div className="absolute top-3 inset-x-3 z-20 flex justify-between items-center pointer-events-none">
        {/* Camera Selector Pills */}
        <div className="flex items-center gap-1.5 p-1 bg-surface/85 backdrop-blur border border-line pointer-events-auto">
          <span className="text-[9px] text-muted font-arcade px-1.5 hidden sm:inline">
            {t.cameraLabel}
          </span>
          {(['vs', 'dynamic', 'orbit'] as CameraMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onCameraModeChange?.(mode)}
              className={`px-2 py-0.5 text-[9px] sm:text-[10px] font-arcade uppercase transition-colors ${
                cameraMode === mode
                  ? 'bg-accent text-[#06281a] font-bold'
                  : 'text-muted hover:text-ink hover:bg-surface-2'
              }`}
            >
              {mode === 'vs' ? t.camVs : mode === 'dynamic' ? t.camDynamic : t.camOrbit}
            </button>
          ))}
        </div>

        {/* 2D Mode Switch */}
        <button
          type="button"
          onClick={() => setManual2D(true)}
          className="pointer-events-auto px-2 py-1 bg-surface/85 backdrop-blur border border-line text-[9px] text-muted hover:text-accent font-arcade"
          title={t.mode2dTitle}
        >
          {t.mode2dBtn}
        </button>
      </div>

      {/* 360 Mode Drag Hint */}
      {cameraMode === 'orbit' && (
        <div className="absolute bottom-3 inset-x-0 flex justify-center pointer-events-none z-20">
          <span className="px-2.5 py-1 bg-bg/80 border border-line/70 text-[9px] text-muted/80 font-pixel">
            {t.orbitHint}
          </span>
        </div>
      )}

      {/* Special Skill Cut-in Banner */}
      {activeEvent?.actionType === 'skill' && (
        <div className="absolute top-12 inset-x-0 z-30 flex justify-center pointer-events-none animate-bounce">
          <div
            className="px-4 py-1.5 bg-[#0b0e1d]/90 border-2 font-arcade text-xs sm:text-sm tracking-wider flex items-center gap-2 shadow-[0_0_20px_rgba(255,196,107,0.6)]"
            style={{
              borderColor: activeEvent.attacker === 'p1' ? p1.colors.accent : p2.colors.accent,
              color: activeEvent.attacker === 'p1' ? p1.colors.accent : p2.colors.accent,
            }}
          >
            <span className="text-amber">{t.specialSkillBanner}</span>
            <span className="text-line">|</span>
            <span className="text-ink font-bold">{activeSkillLabel}</span>
          </div>
        </div>
      )}
    </div>
  );
}
