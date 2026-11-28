import * as THREE from 'three';
import type { FighterSnapshot, FighterSide } from './types';
import { OVERLAY_UNLOCK, ANCIENT_STAGE } from '@/lib/skinGenerator';

export interface AvatarPivots {
  head: THREE.Group;
  torso: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftWing?: THREE.Group;
  rightWing?: THREE.Group;
  halo?: THREE.Mesh;
  auraRing: THREE.Mesh;
}

export interface AnimationState {
  type: 'idle' | 'attack' | 'hit' | 'skill' | 'victory' | 'defeat';
  time: number;
  progress?: number;
  isCrit?: boolean;
}

export interface AvatarInstance {
  root: THREE.Group;
  pivots: AvatarPivots;
  materials: THREE.Material[];
  geometries: THREE.BufferGeometry[];
  texture: THREE.CanvasTexture;
  updateAnimation: (state: AnimationState) => void;
  flashDamage: (durationMs?: number) => void;
  dispose: () => void;
}

/**
 * Creates standard Minecraft 64x64 UV mapped BoxGeometry.
 * Uses exact drawSkinBox UV mapping matching skinGenerator.ts.
 */
function createBoxUVGeometry(
  startX: number,
  startY: number,
  d: number, // depth (Z in texture layout)
  h: number, // height (Y)
  w: number, // width (X)
  scale = 0.1,
  padding = 0,
): THREE.BoxGeometry {
  const geo = new THREE.BoxGeometry(
    w * scale + padding,
    h * scale + padding,
    d * scale + padding,
  );
  const uv = geo.attributes.uv;
  const setFaceUV = (faceIdx: number, px: number, py: number, pw: number, ph: number) => {
    const u0 = px / 64;
    const u1 = (px + pw) / 64;
    const v0 = 1 - py / 64;
    const v1 = 1 - (py + ph) / 64;
    uv.setXY(faceIdx * 4 + 0, u0, v0);
    uv.setXY(faceIdx * 4 + 1, u1, v0);
    uv.setXY(faceIdx * 4 + 2, u0, v1);
    uv.setXY(faceIdx * 4 + 3, u1, v1);
  };

  // Three.js BoxGeometry face order:
  // 0: +X (character left)
  setFaceUV(0, startX + d + w, startY + d, d, h);
  // 1: -X (character right)
  setFaceUV(1, startX, startY + d, d, h);
  // 2: +Y (top)
  setFaceUV(2, startX + d, startY, w, d);
  // 3: -Y (bottom)
  setFaceUV(3, startX + d + w, startY, w, d);
  // 4: +Z (front)
  setFaceUV(4, startX + d, startY + d, w, h);
  // 5: -Z (back)
  setFaceUV(5, startX + d + w + d, startY + d, w, h);

  return geo;
}

/**
 * Creates 64x64 CanvasTexture from RGBA skinPixels.
 */
export function createSkinTexture(skinPixels: number[]): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const imgData = ctx.createImageData(64, 64);
    if (skinPixels && skinPixels.length === 64 * 64 * 4) {
      imgData.data.set(new Uint8ClampedArray(skinPixels));
    } else {
      // Default fallback pattern if pixels not provided
      for (let i = 0; i < 64 * 64; i++) {
        imgData.data[i * 4 + 0] = 160;
        imgData.data[i * 4 + 1] = 140;
        imgData.data[i * 4 + 2] = 120;
        imgData.data[i * 4 + 3] = 255;
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const RARITY_AURA_COLORS: Record<string, number> = {
  common: 0x8a8e9b,
  rare: 0x3b82f6,
  epic: 0xa855f7,
  legend: 0xeab308,
};

export interface VoxelAvatarSpec {
  id: string;
  skinPixels: number[];
  stage: number;
  rarity: string;
  isShadow?: boolean;
}

/**
 * Builds a 3D articulated voxel avatar with Minecraft UV mapping and stage evolutions from minimal spec.
 */
export function buildVoxelAvatarFromSpec(params: VoxelAvatarSpec): AvatarInstance {
  const { id, skinPixels, stage, rarity, isShadow = false } = params;

  const root = new THREE.Group();
  root.name = `avatar-${id}`;

  const materials: THREE.Material[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const texture = createSkinTexture(skinPixels);

  // Base avatar material (lively pop gloss & anti-shadow-crush ambient emissive)
  const baseMaterial = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.45,
    metalness: 0.05,
    emissive: new THREE.Color(0x1e243d),
    emissiveIntensity: 0.16,
    transparent: true,
    alphaTest: 0.1,
  });
  if (isShadow) {
    baseMaterial.color.setHex(0xd8b4fe);
    baseMaterial.emissive.setHex(0x7e22ce);
    baseMaterial.emissiveIntensity = 0.5;
  }
  materials.push(baseMaterial);

  // Overlay material (hat, jacket, limbs) with depth-safe transparency
  const overlayMaterial = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.45,
    metalness: 0.05,
    emissive: new THREE.Color(0x1e243d),
    emissiveIntensity: 0.16,
    transparent: true,
    alphaTest: 0.35,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  if (isShadow) {
    overlayMaterial.color.setHex(0xd8b4fe);
    overlayMaterial.emissive.setHex(0x7e22ce);
    overlayMaterial.emissiveIntensity = 0.5;
  }
  materials.push(overlayMaterial);

  // 1. Torso
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 1.8, 0);
  root.add(torsoGroup);

  const torsoGeo = createBoxUVGeometry(16, 16, 4, 12, 8);
  geometries.push(torsoGeo);
  const torsoMesh = new THREE.Mesh(torsoGeo, baseMaterial);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torsoGroup.add(torsoMesh);

  // Jacket overlay (stage >= 4)
  if (stage >= OVERLAY_UNLOCK.jacket) {
    const jacketGeo = createBoxUVGeometry(16, 32, 4, 12, 8, 0.1, 0.04);
    geometries.push(jacketGeo);
    const jacketMesh = new THREE.Mesh(jacketGeo, overlayMaterial);
    jacketMesh.castShadow = true;
    torsoGroup.add(jacketMesh);
  }

  // 2. Head (Pivot at neck: y = 2.4)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 2.4, 0);
  root.add(headPivot);

  const headGeo = createBoxUVGeometry(0, 0, 8, 8, 8);
  geometries.push(headGeo);
  const headMesh = new THREE.Mesh(headGeo, baseMaterial);
  headMesh.position.set(0, 0.4, 0); // Center of 0.8h head
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headPivot.add(headMesh);

  // Hat/Hair overlay (stage >= 1)
  if (stage >= OVERLAY_UNLOCK.hair) {
    const hatGeo = createBoxUVGeometry(32, 0, 8, 8, 8, 0.1, 0.06);
    geometries.push(hatGeo);
    const hatMesh = new THREE.Mesh(hatGeo, overlayMaterial);
    hatMesh.position.set(0, 0.4, 0);
    hatMesh.castShadow = true;
    headPivot.add(hatMesh);
  }

  // Stage 6 (ANCIENT): Golden Halo
  let haloMesh: THREE.Mesh | undefined;
  if (stage >= ANCIENT_STAGE) {
    const haloGeo = new THREE.TorusGeometry(0.48, 0.04, 8, 24);
    geometries.push(haloGeo);
    const haloMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      emissive: 0xfbbf24,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.9,
    });
    materials.push(haloMat);
    haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.rotation.x = Math.PI / 2;
    haloMesh.position.set(0, 0.96, 0); // Hovering above head
    headPivot.add(haloMesh);
  }

  // 3. Right Arm (Character's right: x = -0.6, pivot at shoulder y = 2.4)
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(-0.6, 2.3, 0);
  root.add(rightArmPivot);

  const rightArmGeo = createBoxUVGeometry(40, 16, 4, 12, 4);
  geometries.push(rightArmGeo);
  const rightArmMesh = new THREE.Mesh(rightArmGeo, baseMaterial);
  rightArmMesh.position.set(0, -0.5, 0);
  rightArmMesh.castShadow = true;
  rightArmMesh.receiveShadow = true;
  rightArmPivot.add(rightArmMesh);

  // Right Sleeve overlay (stage >= 2)
  if (stage >= OVERLAY_UNLOCK.limbs) {
    const rightSleeveGeo = createBoxUVGeometry(40, 32, 4, 12, 4, 0.1, 0.035);
    geometries.push(rightSleeveGeo);
    const rightSleeveMesh = new THREE.Mesh(rightSleeveGeo, overlayMaterial);
    rightSleeveMesh.position.set(0, -0.5, 0);
    rightSleeveMesh.castShadow = true;
    rightSleeveMesh.receiveShadow = true;
    rightArmPivot.add(rightSleeveMesh);
  }

  // 4. Left Arm (Character's left: x = +0.6, pivot at shoulder y = 2.4)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(0.6, 2.3, 0);
  root.add(leftArmPivot);

  const leftArmGeo = createBoxUVGeometry(32, 48, 4, 12, 4);
  geometries.push(leftArmGeo);
  const leftArmMesh = new THREE.Mesh(leftArmGeo, baseMaterial);
  leftArmMesh.position.set(0, -0.5, 0);
  leftArmMesh.castShadow = true;
  leftArmMesh.receiveShadow = true;
  leftArmPivot.add(leftArmMesh);

  // Left Sleeve overlay (stage >= 2)
  if (stage >= OVERLAY_UNLOCK.limbs) {
    const leftSleeveGeo = createBoxUVGeometry(48, 48, 4, 12, 4, 0.1, 0.035);
    geometries.push(leftSleeveGeo);
    const leftSleeveMesh = new THREE.Mesh(leftSleeveGeo, overlayMaterial);
    leftSleeveMesh.position.set(0, -0.5, 0);
    leftSleeveMesh.castShadow = true;
    leftSleeveMesh.receiveShadow = true;
    leftArmPivot.add(leftSleeveMesh);
  }

  // 5. Right Leg (Character's right: x = -0.2, pivot at hip y = 1.2)
  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(-0.2, 1.2, 0);
  root.add(rightLegPivot);

  const rightLegGeo = createBoxUVGeometry(0, 16, 4, 12, 4);
  geometries.push(rightLegGeo);
  const rightLegMesh = new THREE.Mesh(rightLegGeo, baseMaterial);
  rightLegMesh.position.set(0, -0.6, 0);
  rightLegMesh.castShadow = true;
  rightLegMesh.receiveShadow = true;
  rightLegPivot.add(rightLegMesh);

  // Right Pants overlay (stage >= 2)
  if (stage >= OVERLAY_UNLOCK.limbs) {
    const rightPantsGeo = createBoxUVGeometry(0, 32, 4, 12, 4, 0.1, 0.035);
    geometries.push(rightPantsGeo);
    const rightPantsMesh = new THREE.Mesh(rightPantsGeo, overlayMaterial);
    rightPantsMesh.position.set(0, -0.6, 0);
    rightPantsMesh.castShadow = true;
    rightPantsMesh.receiveShadow = true;
    rightLegPivot.add(rightPantsMesh);
  }

  // 6. Left Leg (Character's left: x = +0.2, pivot at hip y = 1.2)
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(0.2, 1.2, 0);
  root.add(leftLegPivot);

  const leftLegGeo = createBoxUVGeometry(16, 48, 4, 12, 4);
  geometries.push(leftLegGeo);
  const leftLegMesh = new THREE.Mesh(leftLegGeo, baseMaterial);
  leftLegMesh.position.set(0, -0.6, 0);
  leftLegMesh.castShadow = true;
  leftLegMesh.receiveShadow = true;
  leftLegPivot.add(leftLegMesh);

  // Left Pants overlay (stage >= 2)
  if (stage >= OVERLAY_UNLOCK.limbs) {
    const leftPantsGeo = createBoxUVGeometry(0, 48, 4, 12, 4, 0.1, 0.035);
    geometries.push(leftPantsGeo);
    const leftPantsMesh = new THREE.Mesh(leftPantsGeo, overlayMaterial);
    leftPantsMesh.position.set(0, -0.6, 0);
    leftPantsMesh.castShadow = true;
    leftPantsMesh.receiveShadow = true;
    leftLegPivot.add(leftPantsMesh);
  }

  // Stage 6 (ANCIENT): Golden Wings on back of torso
  let leftWingPivot: THREE.Group | undefined;
  let rightWingPivot: THREE.Group | undefined;
  if (stage >= ANCIENT_STAGE) {
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.7,
      roughness: 0.3,
      metalness: 0.7,
      side: THREE.DoubleSide,
    });
    materials.push(wingMat);

    // Triangular golden wing shape
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.lineTo(0.6, 0.4);
    wingShape.lineTo(1.1, 0.9);
    wingShape.lineTo(0.8, 0.3);
    wingShape.lineTo(0.9, 0.1);
    wingShape.lineTo(0.4, -0.2);
    wingShape.closePath();

    const wingGeo = new THREE.ShapeGeometry(wingShape);
    geometries.push(wingGeo);

    // Left wing
    leftWingPivot = new THREE.Group();
    leftWingPivot.position.set(0.25, 0.1, -0.22);
    const leftWingMesh = new THREE.Mesh(wingGeo, wingMat);
    leftWingPivot.add(leftWingMesh);
    torsoGroup.add(leftWingPivot);

    // Right wing
    rightWingPivot = new THREE.Group();
    rightWingPivot.position.set(-0.25, 0.1, -0.22);
    const rightWingMesh = new THREE.Mesh(wingGeo, wingMat);
    rightWingMesh.scale.set(-1, 1, 1);
    rightWingPivot.add(rightWingMesh);
    torsoGroup.add(rightWingPivot);
  }

  // Foot Aura Ring
  const auraColorHex = isShadow
    ? 0x9333ea
    : RARITY_AURA_COLORS[rarity] ?? 0x8a8e9b;

  const auraGeo = new THREE.RingGeometry(0.75, 0.9, 32);
  geometries.push(auraGeo);
  const auraMat = new THREE.MeshBasicMaterial({
    color: auraColorHex,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.75,
  });
  materials.push(auraMat);
  const auraRing = new THREE.Mesh(auraGeo, auraMat);
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.set(0, 0.02, 0);
  root.add(auraRing);

  const pivots: AvatarPivots = {
    head: headPivot,
    torso: torsoGroup,
    leftArm: leftArmPivot,
    rightArm: rightArmPivot,
    leftLeg: leftLegPivot,
    rightLeg: rightLegPivot,
    leftWing: leftWingPivot,
    rightWing: rightWingPivot,
    halo: haloMesh,
    auraRing,
  };

  // Reset all limb angles and root knockdown posture
  const resetPose = () => {
    root.position.y = 0;
    root.rotation.x = 0;
    headPivot.rotation.set(0, 0, 0);
    headPivot.position.set(0, 2.4, 0);
    headPivot.position.z = 0;
    torsoGroup.rotation.set(0, 0, 0);
    torsoGroup.position.set(0, 1.8, 0);
    torsoGroup.position.z = 0;
    rightArmPivot.rotation.set(0, 0, 0);
    leftArmPivot.rotation.set(0, 0, 0);
    rightLegPivot.rotation.set(0, 0, 0);
    leftLegPivot.rotation.set(0, 0, 0);
    if (haloMesh) {
      haloMesh.position.set(0, 0.96, 0);
      haloMesh.rotation.set(Math.PI / 2, 0, 0);
    }
  };

  // Damage flash timer state
  let flashTimer: NodeJS.Timeout | null = null;
  const originalEmissive = baseMaterial.emissive.getHex();
  const originalIntensity = baseMaterial.emissiveIntensity;

  const flashDamage = (durationMs = 120) => {
    if (flashTimer) clearTimeout(flashTimer);
    baseMaterial.emissive.setHex(0xffffff);
    baseMaterial.emissiveIntensity = 1.0;
    overlayMaterial.emissive.setHex(0xffffff);
    overlayMaterial.emissiveIntensity = 1.0;

    flashTimer = setTimeout(() => {
      baseMaterial.emissive.setHex(originalEmissive);
      baseMaterial.emissiveIntensity = originalIntensity;
      overlayMaterial.emissive.setHex(originalEmissive);
      overlayMaterial.emissiveIntensity = originalIntensity;
      flashTimer = null;
    }, durationMs);
  };

  const updateAnimation = (state: AnimationState) => {
    const { type, time } = state;
    const progress = state.progress ?? 0;

    // Continuous aura rotation
    auraRing.rotation.z = time * 0.8;

    switch (type) {
      case 'idle': {
        resetPose();
        // Lively rhythm step & cheerful bounce
        const bounce = Math.abs(Math.sin(time * 3.5)) * 0.05;
        torsoGroup.position.y = 1.8 + bounce;
        headPivot.position.y = 2.4 + bounce;
        headPivot.rotation.y = Math.sin(time * 1.8) * 0.08;
        headPivot.rotation.z = Math.sin(time * 3.5) * 0.03;
        headPivot.rotation.x = Math.sin(time * 2.5) * 0.03;

        // Cheerful arm swing
        rightArmPivot.rotation.x = Math.sin(time * 3.5) * 0.22;
        rightArmPivot.rotation.z = -0.08 - Math.sin(time * 2) * 0.04;
        leftArmPivot.rotation.x = -Math.sin(time * 3.5) * 0.22;
        leftArmPivot.rotation.z = 0.08 + Math.sin(time * 2) * 0.04;

        // Subtle cheerful leg step
        rightLegPivot.rotation.x = -Math.sin(time * 3.5) * 0.12;
        leftLegPivot.rotation.x = Math.sin(time * 3.5) * 0.12;

        // Wings flap
        if (leftWingPivot && rightWingPivot) {
          const wingFlap = Math.sin(time * 4) * 0.25;
          leftWingPivot.rotation.y = wingFlap;
          rightWingPivot.rotation.y = -wingFlap;
        }

        // Halo float
        if (haloMesh) {
          haloMesh.position.y = 0.96 + Math.sin(time * 3) * 0.05;
          haloMesh.rotation.z = time * 0.8;
        }
        break;
      }

      case 'attack':
      case 'skill': {
        root.position.y = 0;
        root.rotation.x = 0;
        const isSkill = type === 'skill';
        const p = Math.min(1, Math.max(0, progress));
        const forwardMult = isSkill ? 1.6 : 1.1;

        // Lunge forward during first half, return during second half
        const step = Math.sin(p * Math.PI) * forwardMult;
        torsoGroup.position.z = step * 0.8;
        headPivot.position.z = step * 0.8;

        // Punch forward with right arm
        rightArmPivot.rotation.x = -Math.sin(p * Math.PI) * (isSkill ? 2.4 : 1.8);
        leftArmPivot.rotation.x = Math.sin(p * Math.PI) * 0.8;

        // Torso punch twist
        torsoGroup.rotation.y = -Math.sin(p * Math.PI) * 0.4;
        headPivot.rotation.x = -0.15 * Math.sin(p * Math.PI);

        if (leftWingPivot && rightWingPivot) {
          leftWingPivot.rotation.y = Math.sin(p * Math.PI * 2) * 0.4;
          rightWingPivot.rotation.y = -Math.sin(p * Math.PI * 2) * 0.4;
        }
        break;
      }

      case 'hit': {
        root.position.y = 0;
        root.rotation.x = 0;
        const p = Math.min(1, Math.max(0, progress));
        const recoil = Math.sin(p * Math.PI);

        // Knock back
        torsoGroup.position.z = -recoil * 0.5;
        headPivot.position.z = -recoil * 0.6;
        headPivot.rotation.x = recoil * 0.4;
        headPivot.rotation.z = (Math.sin(p * Math.PI * 4)) * 0.15;

        // Flail arms
        rightArmPivot.rotation.x = recoil * 1.2;
        leftArmPivot.rotation.x = recoil * 1.2;
        break;
      }

      case 'victory': {
        resetPose();
        // Joyous jump
        const jump = Math.abs(Math.sin(time * 6)) * 0.4;
        root.position.y = jump;

        // Raise arms high in celebration
        rightArmPivot.rotation.z = -Math.PI * 0.7;
        rightArmPivot.rotation.x = Math.sin(time * 5) * 0.2;
        leftArmPivot.rotation.z = Math.PI * 0.7;
        leftArmPivot.rotation.x = -Math.sin(time * 5) * 0.2;

        headPivot.rotation.x = -0.25; // look up triumphantly
        if (leftWingPivot && rightWingPivot) {
          leftWingPivot.rotation.y = 0.4 + Math.sin(time * 6) * 0.25;
          rightWingPivot.rotation.y = -0.4 - Math.sin(time * 6) * 0.25;
        }
        break;
      }

      case 'defeat': {
        // Fall down knocked out onto ground
        resetPose();
        root.position.y = 0.2;
        root.rotation.x = Math.PI / 2; // Flat on back
        rightArmPivot.rotation.z = -0.4;
        leftArmPivot.rotation.z = 0.4;
        headPivot.rotation.x = 0.2;
        break;
      }
    }
  };

  const dispose = () => {
    if (flashTimer) clearTimeout(flashTimer);
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    texture.dispose();
  };

  return {
    root,
    pivots,
    materials,
    geometries,
    texture,
    updateAnimation,
    flashDamage,
    dispose,
  };
}

/**
 * Builds a 3D articulated voxel avatar for the VS arena.
 * Wraps buildVoxelAvatarFromSpec and sets initial facing orientation.
 */
export function buildVoxelAvatar(fighter: FighterSnapshot, side: FighterSide): AvatarInstance {
  const avatar = buildVoxelAvatarFromSpec({
    id: `${side}-${fighter.address}`,
    skinPixels: fighter.skinPixels,
    stage: fighter.stats.stage ?? 0,
    rarity: fighter.stats.rarity,
    isShadow: fighter.isShadow,
  });

  // Initial orientation: face opponent (+X for P1, -X for P2)
  avatar.root.rotation.y = side === 'p1' ? Math.PI / 2 : -Math.PI / 2;
  return avatar;
}
