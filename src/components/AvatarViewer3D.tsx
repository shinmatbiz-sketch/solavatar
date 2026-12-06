'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { buildVoxelAvatarFromSpec, type AvatarInstance } from './arena/VoxelAvatarBuilder';
import { useLanguage } from './i18n/LanguageProvider';

interface AvatarViewer3DProps {
  name: string;
  element: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  skinPixels: number[];
  stage: number;
  rarity: string;
  onWebGLUnavailable?: () => void;
}

let cachedWebGLSupport: boolean | null = null;

function checkWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
    cachedWebGLSupport = !!gl;
    if (gl && 'getExtension' in gl) {
      const loseExt = (gl as WebGLRenderingContext).getExtension('WEBGL_lose_context');
      loseExt?.loseContext();
    }
    return cachedWebGLSupport;
  } catch {
    cachedWebGLSupport = false;
    return false;
  }
}

export function AvatarViewer3D({
  name,
  colors,
  skinPixels,
  stage,
  rarity,
  onWebGLUnavailable,
}: AvatarViewer3DProps) {
  const { locale } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglSupported, setWebglSupported] = useState(true);
  const onWebGLUnavailableRef = useRef(onWebGLUnavailable);
  useEffect(() => {
    onWebGLUnavailableRef.current = onWebGLUnavailable;
  }, [onWebGLUnavailable]);

  const secondaryColorHex = colors.secondary || '#38bdf8';
  const accentColorHex = colors.accent || '#62e6a8';

  // Drag interaction state
  const dragRef = useRef({
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    yaw: 0,
    pitch: 0,
    startYaw: 0,
    startPitch: 0,
    autoYaw: 0,
  });

  useEffect(() => {
    // 1. Cached WebGL support check (zero leaked contexts)
    const supported = checkWebGL();
    if (!supported) {
      setTimeout(() => {
        setWebglSupported(false);
        onWebGLUnavailableRef.current?.();
      }, 0);
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 256;
    const height = container.clientHeight || 256;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 2. Setup Three.js Scene, Camera, Renderer with Bright & Fun Tone
    const scene = new THREE.Scene();

    // Vibrant pastel indigo sky background texture
    const bgCanvas = document.createElement('canvas');
    bgCanvas.width = 128;
    bgCanvas.height = 128;
    const bgCtx = bgCanvas.getContext('2d');
    if (bgCtx) {
      const grad = bgCtx.createLinearGradient(0, 0, 0, 128);
      grad.addColorStop(0, '#1c244b');
      grad.addColorStop(1, '#2c3b80');
      bgCtx.fillStyle = grad;
      bgCtx.fillRect(0, 0, 128, 128);
    }
    const bgTexture = new THREE.CanvasTexture(bgCanvas);
    scene.background = bgTexture;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(0, 2.2, 5.8);
    camera.lookAt(0, 1.6, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'default',
      });
    } catch {
      setTimeout(() => {
        setWebglSupported(false);
        onWebGLUnavailableRef.current?.();
      }, 0);
      return;
    }

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setWebglSupported(false);
      onWebGLUnavailableRef.current?.();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const sceneGeometries: THREE.BufferGeometry[] = [];
    const sceneMaterials: THREE.Material[] = [];

    // 3. Bright & Cheerful Lighting (Daylight Hemi + Warm Key + Sky Fill + Rim)
    const hemiLight = new THREE.HemisphereLight(0xfff9ee, 0x7a8be0, 1.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.7);
    keyLight.position.set(3, 8, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x9be7ff, 0.9);
    fillLight.position.set(-4, 4, 3);
    scene.add(fillLight);

    const secondaryColor = new THREE.Color(secondaryColorHex);
    const rimLeft = new THREE.PointLight(secondaryColor, 2.2, 12);
    rimLeft.position.set(-4, 3, -2);
    scene.add(rimLeft);

    const accentColor = new THREE.Color(accentColorHex);
    const rimRight = new THREE.PointLight(accentColor, 2.2, 12);
    rimRight.position.set(4, 3, -2);
    scene.add(rimRight);

    // 4. Turntable Anchor (Rotated by user drag & auto-spin)
    const turntable = new THREE.Group();
    scene.add(turntable);

    // Circular Bright Cyber-White Pedestal
    const pedestalGeo = new THREE.CylinderGeometry(1.5, 1.6, 0.1, 32);
    sceneGeometries.push(pedestalGeo);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0xdce4ff,
      roughness: 0.3,
      metalness: 0.08,
    });
    sceneMaterials.push(pedestalMat);
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = -0.05;
    turntable.add(pedestal);

    // Pedestal Glowing Rim Ring
    const pedRingGeo = new THREE.RingGeometry(1.48, 1.58, 32);
    sceneGeometries.push(pedRingGeo);
    const pedRingMat = new THREE.MeshBasicMaterial({
      color: accentColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });
    sceneMaterials.push(pedRingMat);
    const pedRing = new THREE.Mesh(pedRingGeo, pedRingMat);
    pedRing.rotation.x = -Math.PI / 2;
    pedRing.position.y = 0.01;
    turntable.add(pedRing);

    // Colorful Confetti / Star Sparkle Particles
    const dustCount = 48;
    const dustGeo = new THREE.BufferGeometry();
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount * 3; i += 3) {
      dustPositions[i] = (Math.random() - 0.5) * 3.5;
      dustPositions[i + 1] = Math.random() * 4;
      dustPositions[i + 2] = (Math.random() - 0.5) * 3.5;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    sceneGeometries.push(dustGeo);
    const dustMat = new THREE.PointsMaterial({
      size: 0.1,
      color: 0xfef08a,
      transparent: true,
      opacity: 0.85,
    });
    sceneMaterials.push(dustMat);
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    turntable.add(dustPoints);

    // 5. Build 3D Voxel Avatar
    const avatar: AvatarInstance = buildVoxelAvatarFromSpec({
      id: name,
      skinPixels,
      stage,
      rarity,
    });
    turntable.add(avatar.root);

    // 6. Pointer Drag & Click Jump Interaction (Mouse + Touch)
    let pointerDownTime = 0;
    let jumpProgress = 0;
    let isJumping = false;

    const onPointerDown = (e: PointerEvent) => {
      const state = dragRef.current;
      state.isDragging = true;
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;
      state.startYaw = state.yaw;
      state.startPitch = state.pitch;
      pointerDownTime = performance.now();
    };

    const onPointerMove = (e: PointerEvent) => {
      const state = dragRef.current;
      if (!state.isDragging) return;
      const dx = e.clientX - state.dragStartX;
      const dy = e.clientY - state.dragStartY;
      state.yaw = state.startYaw + dx * 0.01;
      state.pitch = Math.max(-0.25, Math.min(0.35, state.startPitch + dy * 0.008));
    };

    const onPointerUp = (e: PointerEvent) => {
      const state = dragRef.current;
      state.isDragging = false;
      const elapsed = performance.now() - pointerDownTime;
      const dist = Math.hypot(e.clientX - state.dragStartX, e.clientY - state.dragStartY);

      // Short tap/click triggers playful joy jump (unless reduced-motion requested)
      if (dist < 6 && elapsed < 350 && !reducedMotion) {
        isJumping = true;
        jumpProgress = 0;
      }
    };

    const domElement = renderer.domElement;
    domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // 7. ResizeObserver (Follows container resize)
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    // 8. Animation Loop
    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const elapsedTime = clock.getElapsedTime();
      const state = dragRef.current;

      // Auto Y-rotation if not dragging and not prefers-reduced-motion
      if (!state.isDragging && !reducedMotion) {
        state.autoYaw += delta * 0.45;
      }

      // Apply rotation to turntable
      turntable.rotation.y = state.autoYaw + state.yaw;
      turntable.rotation.x = state.pitch;

      // Tap-jump animation
      if (isJumping) {
        jumpProgress += delta * 4.2;
        if (jumpProgress >= 1) {
          isJumping = false;
          jumpProgress = 0;
          avatar.root.position.y = 0;
        } else {
          avatar.root.position.y = Math.sin(jumpProgress * Math.PI) * 0.45;
        }
      }

      // Floating dust particles
      const dustPos = dustGeo.attributes.position as THREE.BufferAttribute;
      const dustSpeed = isJumping ? 1.6 : 0.35;
      for (let i = 0; i < dustPos.count; i++) {
        let y = dustPos.getY(i);
        y += delta * dustSpeed;
        if (y > 4) y = 0;
        dustPos.setY(i, y);
      }
      dustPos.needsUpdate = true;

      // Idle breathing animation
      avatar.updateAnimation({ type: isJumping ? 'victory' : 'idle', time: elapsedTime });

      renderer.render(scene, camera);
    };

    animate();

    // 9. Complete Resource & WebGL Context Cleanup
    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      domElement.removeEventListener('webglcontextlost', handleContextLost, false);
      domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);

      avatar.dispose();
      bgTexture.dispose();

      sceneGeometries.forEach((g) => g.dispose());
      sceneMaterials.forEach((m) => m.dispose());

      renderer.dispose();
      renderer.forceContextLoss();
      if (domElement.parentElement) {
        domElement.parentElement.removeChild(domElement);
      }
    };
  }, [name, secondaryColorHex, accentColorHex, skinPixels, stage, rarity]);

  if (!webglSupported) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-bg text-center text-xs text-muted font-pixel">
        <span>
          {locale === 'en'
            ? 'WebGL is unavailable — please use 2D view'
            : 'WebGL未対応のため2D表示をご利用ください'}
        </span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full touch-none select-none cursor-grab active:cursor-grabbing relative overflow-hidden"
    />
  );
}
