'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { buildVoxelAvatarFromSpec, type AvatarInstance } from './arena/VoxelAvatarBuilder';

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

function checkWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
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
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglSupported, setWebglSupported] = useState(true);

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
    // 1. Synchronous WebGL support check
    const supported = checkWebGL();
    if (!supported) {
      setTimeout(() => {
        setWebglSupported(false);
        onWebGLUnavailable?.();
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

    // 2. Setup Three.js Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0e1d);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(0, 2.2, 5.8);
    camera.lookAt(0, 1.6, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setTimeout(() => {
        setWebglSupported(false);
        onWebGLUnavailable?.();
      }, 0);
      return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const sceneGeometries: THREE.BufferGeometry[] = [];
    const sceneMaterials: THREE.Material[] = [];

    // 3. Lighting
    const ambientLight = new THREE.AmbientLight(0x2b3157, 1.5);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(3, 8, 5);
    scene.add(keyLight);

    const secondaryColor = new THREE.Color(colors.secondary || '#3b82f6');
    const rimLeft = new THREE.PointLight(secondaryColor, 2.2, 12);
    rimLeft.position.set(-4, 3, -2);
    scene.add(rimLeft);

    const accentColor = new THREE.Color(colors.accent || '#62e6a8');
    const rimRight = new THREE.PointLight(accentColor, 2.2, 12);
    rimRight.position.set(4, 3, -2);
    scene.add(rimRight);

    // 4. Turntable Anchor (Rotated by user drag & auto-spin)
    const turntable = new THREE.Group();
    scene.add(turntable);

    // Circular Neon Pedestal
    const pedestalGeo = new THREE.CylinderGeometry(1.5, 1.6, 0.1, 32);
    sceneGeometries.push(pedestalGeo);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x121730,
      roughness: 0.6,
      metalness: 0.3,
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

    // Subtle Floating Dust Particles
    const dustCount = 36;
    const dustGeo = new THREE.BufferGeometry();
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount * 3; i += 3) {
      dustPositions[i] = (Math.random() - 0.5) * 3;
      dustPositions[i + 1] = Math.random() * 4;
      dustPositions[i + 2] = (Math.random() - 0.5) * 3;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    sceneGeometries.push(dustGeo);
    const dustMat = new THREE.PointsMaterial({
      size: 0.08,
      color: accentColor,
      transparent: true,
      opacity: 0.6,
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

    // 6. Pointer Drag Interaction (Mouse + Touch)
    const onPointerDown = (e: PointerEvent) => {
      const state = dragRef.current;
      state.isDragging = true;
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;
      state.startYaw = state.yaw;
      state.startPitch = state.pitch;
    };

    const onPointerMove = (e: PointerEvent) => {
      const state = dragRef.current;
      if (!state.isDragging) return;
      const dx = e.clientX - state.dragStartX;
      const dy = e.clientY - state.dragStartY;
      state.yaw = state.startYaw + dx * 0.01;
      state.pitch = Math.max(-0.25, Math.min(0.35, state.startPitch + dy * 0.008));
    };

    const onPointerUp = () => {
      dragRef.current.isDragging = false;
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

      // Floating dust particles
      const dustPos = dustGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < dustPos.count; i++) {
        let y = dustPos.getY(i);
        y += delta * 0.3;
        if (y > 4) y = 0;
        dustPos.setY(i, y);
      }
      dustPos.needsUpdate = true;

      // Idle breathing animation
      avatar.updateAnimation({ type: 'idle', time: elapsedTime });

      renderer.render(scene, camera);
    };

    animate();

    // 9. Complete Resource Cleanup
    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);

      avatar.dispose();

      sceneGeometries.forEach((g) => g.dispose());
      sceneMaterials.forEach((m) => m.dispose());

      renderer.dispose();
      if (domElement.parentElement) {
        domElement.parentElement.removeChild(domElement);
      }
    };
  }, [name, colors, skinPixels, stage, rarity, onWebGLUnavailable]);

  if (!webglSupported) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-bg text-center text-xs text-muted font-pixel">
        <span>WebGL未対応のため2D表示をご利用ください</span>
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
