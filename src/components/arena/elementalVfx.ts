/**
 * Three.js Procedural 6-Elemental 3D Special Skill VFX Controller.
 * Zero external models/textures, zero npm dependencies.
 *
 * Implements procedural effects for Cyber, Void, Inferno, Solana, Glitch, and Angel.
 * Ensures 100% strict resource disposal on finish, clear, or unmount.
 */

import * as THREE from 'three';
import { normalizeElementKey, type ElementalType } from './soundEngine';

export interface ElementalVfxController {
  trigger: (element: string | null | undefined, attackerPos: THREE.Vector3, defenderPos: THREE.Vector3) => void;
  update: (dt: number) => void;
  clear: () => void;
  dispose: () => void;
}

interface ActiveVfxInstance {
  type: ElementalType;
  age: number;
  duration: number;
  root: THREE.Group;
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  update: (progress: number, dt: number) => void;
}

export function createElementalVfxController(scene: THREE.Scene): ElementalVfxController {
  const activeEffects: ActiveVfxInstance[] = [];

  const cleanupInstance = (inst: ActiveVfxInstance) => {
    scene.remove(inst.root);
    inst.geometries.forEach((g) => g.dispose());
    inst.materials.forEach((m) => m.dispose());
  };

  const trigger = (
    element: string | null | undefined,
    attackerPos: THREE.Vector3,
    defenderPos: THREE.Vector3,
  ) => {
    const elemType = normalizeElementKey(element);
    const root = new THREE.Group();
    scene.add(root);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    let updateFn: (p: number, dt: number) => void = () => {};
    const duration = 1.4;

    switch (elemType) {
      case 'cyber': {
        // 1. Twin Laser Beams from Attacker to Defender
        const beamMat = new THREE.MeshBasicMaterial({
          color: 0x00f3ff,
          transparent: true,
          opacity: 0.9,
        });
        materials.push(beamMat);

        const dist = attackerPos.distanceTo(defenderPos);
        const beamGeo = new THREE.CylinderGeometry(0.08, 0.08, dist, 8);
        geometries.push(beamGeo);

        const beam1 = new THREE.Mesh(beamGeo, beamMat);
        const beam2 = new THREE.Mesh(beamGeo, beamMat);

        // Position & orient beams toward defender
        const midPoint = attackerPos.clone().add(defenderPos).multiplyScalar(0.5);
        beam1.position.copy(midPoint);
        beam1.position.y += 1.8;
        beam1.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), defenderPos.clone().sub(attackerPos).normalize());
        beam2.position.copy(beam1.position);
        beam2.position.x += 0.2;
        root.add(beam1, beam2);

        // 2. Rotating Wireframe Cage around Defender
        const cageGeo = new THREE.BoxGeometry(2.4, 3.2, 2.4);
        geometries.push(cageGeo);
        const cageMat = new THREE.MeshBasicMaterial({
          color: 0x00f3ff,
          wireframe: true,
          transparent: true,
          opacity: 0.85,
        });
        materials.push(cageMat);
        const cage = new THREE.Mesh(cageGeo, cageMat);
        cage.position.copy(defenderPos);
        cage.position.y += 1.6;
        root.add(cage);

        // 3. Digital Voxel Fragments
        const fragCount = 20;
        const fragGeo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
        geometries.push(fragGeo);
        const fragMat = new THREE.MeshBasicMaterial({ color: 0x62e6a8 });
        materials.push(fragMat);
        const frags: { mesh: THREE.Mesh; vel: THREE.Vector3 }[] = [];
        for (let i = 0; i < fragCount; i++) {
          const mesh = new THREE.Mesh(fragGeo, fragMat);
          mesh.position.copy(defenderPos);
          mesh.position.y += 1.6;
          root.add(mesh);
          frags.push({
            mesh,
            vel: new THREE.Vector3(
              (Math.random() - 0.5) * 6,
              Math.random() * 5 + 1,
              (Math.random() - 0.5) * 6,
            ),
          });
        }

        updateFn = (p, dt) => {
          // Beam fades out in second half
          beamMat.opacity = Math.max(0, 1 - p * 1.5);
          // Cage rotates & shrinks
          cage.rotation.y += dt * 4;
          cage.rotation.x += dt * 2;
          cageMat.opacity = Math.max(0, (1 - p) * 0.9);
          // Frags fly out
          frags.forEach(({ mesh, vel }) => {
            mesh.position.addScaledVector(vel, dt);
            vel.y -= dt * 9.8;
          });
        };
        break;
      }

      case 'void': {
        // 1. Dark Gravitational Core Sphere
        const coreGeo = new THREE.SphereGeometry(0.9, 16, 16);
        geometries.push(coreGeo);
        const coreMat = new THREE.MeshStandardMaterial({
          color: 0x1e0836,
          emissive: 0x581c87,
          roughness: 0.1,
          metalness: 0.9,
          transparent: true,
          opacity: 0.9,
        });
        materials.push(coreMat);
        const core = new THREE.Mesh(coreGeo, coreMat);
        core.position.copy(defenderPos);
        core.position.y += 1.8;
        root.add(core);

        // 2. Dual Counter-Rotating Magenta Accretion Disks
        const diskGeo = new THREE.RingGeometry(1.2, 1.8, 32);
        geometries.push(diskGeo);
        const diskMat1 = new THREE.MeshBasicMaterial({
          color: 0xd946ef,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
        });
        const diskMat2 = new THREE.MeshBasicMaterial({
          color: 0x9333ea,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.7,
        });
        materials.push(diskMat1, diskMat2);

        const disk1 = new THREE.Mesh(diskGeo, diskMat1);
        disk1.position.copy(core.position);
        disk1.rotation.x = Math.PI / 3;

        const disk2 = new THREE.Mesh(diskGeo, diskMat2);
        disk2.position.copy(core.position);
        disk2.rotation.x = -Math.PI / 4;
        root.add(disk1, disk2);

        updateFn = (p, dt) => {
          // Inhale phase (0~0.5) then burst (0.5~1.0)
          if (p < 0.45) {
            const scale = THREE.MathUtils.lerp(0.3, 1.3, p / 0.45);
            core.scale.setScalar(scale);
          } else {
            const burst = THREE.MathUtils.lerp(1.3, 2.2, (p - 0.45) / 0.55);
            core.scale.setScalar(burst);
            coreMat.opacity = Math.max(0, 1 - (p - 0.45) / 0.55);
          }
          disk1.rotation.z += dt * 5;
          disk2.rotation.z -= dt * 6;
          diskMat1.opacity = Math.max(0, (1 - p) * 0.9);
          diskMat2.opacity = Math.max(0, (1 - p) * 0.8);
        };
        break;
      }

      case 'inferno': {
        // 1. Dual Cylinder Fire Pillar
        const pillarGeo = new THREE.CylinderGeometry(1.0, 1.3, 6, 16, 1, true);
        geometries.push(pillarGeo);
        const pillarMatOuter = new THREE.MeshBasicMaterial({
          color: 0xff3300,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.75,
        });
        const pillarMatInner = new THREE.MeshBasicMaterial({
          color: 0xffbb00,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
        });
        materials.push(pillarMatOuter, pillarMatInner);

        const pillarOuter = new THREE.Mesh(pillarGeo, pillarMatOuter);
        pillarOuter.position.copy(defenderPos);
        pillarOuter.position.y = 3;

        const pillarInner = new THREE.Mesh(pillarGeo, pillarMatInner);
        pillarInner.position.copy(pillarOuter.position);
        pillarInner.scale.set(0.7, 1.1, 0.7);
        root.add(pillarOuter, pillarInner);

        // 2. Expanding Flame Ground Ring
        const ringGeo = new THREE.RingGeometry(0.8, 1.4, 32);
        geometries.push(ringGeo);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0xffa500,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9,
        });
        materials.push(ringMat);
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.copy(defenderPos);
        ring.position.y = 0.05;
        root.add(ring);

        updateFn = (p, dt) => {
          // Surge up then fade
          pillarOuter.rotation.y += dt * 6;
          pillarInner.rotation.y -= dt * 7;
          const s = Math.sin(p * Math.PI);
          pillarOuter.scale.y = s * 1.2;
          pillarInner.scale.y = s * 1.3;
          pillarMatOuter.opacity = s * 0.8;
          pillarMatInner.opacity = s * 0.9;

          ring.scale.setScalar(1 + p * 3);
          ringMat.opacity = Math.max(0, 1 - p * 1.2);
        };
        break;
      }

      case 'solana': {
        // 1. Twin Jagged Lightning Bolts (Mint & Purple)
        const createBolt = (colorHex: number, offsetX: number) => {
          const points: THREE.Vector3[] = [];
          const start = new THREE.Vector3(defenderPos.x + offsetX, defenderPos.y + 8, defenderPos.z);
          points.push(start);
          for (let y = 7; y >= 0; y -= 1.2) {
            points.push(
              new THREE.Vector3(
                defenderPos.x + offsetX + (Math.random() - 0.5) * 0.8,
                y,
                defenderPos.z + (Math.random() - 0.5) * 0.8,
              ),
            );
          }
          points.push(new THREE.Vector3(defenderPos.x + offsetX, 0.1, defenderPos.z));

          const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
          geometries.push(lineGeo);
          const lineMat = new THREE.LineBasicMaterial({
            color: colorHex,
            linewidth: 3,
            transparent: true,
            opacity: 0.95,
          });
          materials.push(lineMat);
          const line = new THREE.Line(lineGeo, lineMat);
          root.add(line);
          return { line, lineMat };
        };

        const bolt1 = createBolt(0x14f195, -0.2); // Solana Mint
        const bolt2 = createBolt(0x9945ff, 0.2); // Solana Purple

        // 2. Electrified Ground Ring
        const ringGeo = new THREE.RingGeometry(1.2, 1.8, 32);
        geometries.push(ringGeo);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0x14f195,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9,
        });
        materials.push(ringMat);
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.copy(defenderPos);
        ring.position.y = 0.05;
        root.add(ring);

        updateFn = (p) => {
          // Strobe flash
          const flash = Math.random() > 0.3 ? 0.95 : 0.2;
          bolt1.lineMat.opacity = Math.max(0, (1 - p) * flash);
          bolt2.lineMat.opacity = Math.max(0, (1 - p) * flash);
          ring.scale.setScalar(1 + p * 2);
          ringMat.opacity = Math.max(0, (1 - p) * 0.9);
        };
        break;
      }

      case 'glitch': {
        // 1. Cross-cutting Planes with RGB Splitting
        const planeGeo = new THREE.PlaneGeometry(3.5, 3.5);
        geometries.push(planeGeo);
        const planeMatCyan = new THREE.MeshBasicMaterial({
          color: 0x06b6d4,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.75,
        });
        const planeMatMagenta = new THREE.MeshBasicMaterial({
          color: 0xf43f5e,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.75,
        });
        materials.push(planeMatCyan, planeMatMagenta);

        const planeCyan = new THREE.Mesh(planeGeo, planeMatCyan);
        planeCyan.position.copy(defenderPos);
        planeCyan.position.y += 1.8;
        planeCyan.rotation.z = Math.PI / 4;

        const planeMagenta = new THREE.Mesh(planeGeo, planeMatMagenta);
        planeMagenta.position.copy(defenderPos);
        planeMagenta.position.y += 1.8;
        planeMagenta.rotation.z = -Math.PI / 4;

        root.add(planeCyan, planeMagenta);

        updateFn = (p, dt) => {
          // Glitch jitter
          const jitterX = (Math.random() - 0.5) * 0.3;
          const jitterY = (Math.random() - 0.5) * 0.3;
          planeCyan.position.x = defenderPos.x + jitterX;
          planeCyan.position.y = defenderPos.y + 1.8 + jitterY;
          planeCyan.rotation.z += dt * 3;

          planeMagenta.position.x = defenderPos.x - jitterX;
          planeMagenta.position.y = defenderPos.y + 1.8 - jitterY;
          planeMagenta.rotation.z -= dt * 3;

          planeMatCyan.opacity = Math.max(0, (1 - p) * 0.85);
          planeMatMagenta.opacity = Math.max(0, (1 - p) * 0.85);
        };
        break;
      }

      case 'angel': {
        // 1. Heavenly Beam of Judgment
        const beamGeo = new THREE.CylinderGeometry(1.2, 1.4, 9, 24, 1, true);
        geometries.push(beamGeo);
        const beamMat = new THREE.MeshBasicMaterial({
          color: 0xfff9db,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
        });
        materials.push(beamMat);
        const beam = new THREE.Mesh(beamGeo, beamMat);
        beam.position.copy(defenderPos);
        beam.position.y = 4.5;
        root.add(beam);

        // 2. Triple Expanding Golden Halo Rings
        const halos: THREE.Mesh[] = [];
        for (let i = 0; i < 3; i++) {
          const haloGeo = new THREE.RingGeometry(1.2 + i * 0.4, 1.4 + i * 0.4, 32);
          geometries.push(haloGeo);
          const haloMat = new THREE.MeshBasicMaterial({
            color: 0xfde047,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.9,
          });
          materials.push(haloMat);
          const halo = new THREE.Mesh(haloGeo, haloMat);
          halo.rotation.x = -Math.PI / 2;
          halo.position.copy(defenderPos);
          halo.position.y = 1.0 + i * 1.2;
          root.add(halo);
          halos.push(halo);
        }

        updateFn = (p, dt) => {
          beam.rotation.y += dt * 4;
          const s = Math.sin(p * Math.PI);
          beamMat.opacity = s * 0.85;

          halos.forEach((h, idx) => {
            h.scale.setScalar(1 + (p + idx * 0.15) * 1.5);
            h.rotation.z += dt * (idx % 2 === 0 ? 3 : -3);
          });
        };
        break;
      }
    }

    activeEffects.push({
      type: elemType,
      age: 0,
      duration,
      root,
      geometries,
      materials,
      update: updateFn,
    });
  };

  const update = (dt: number) => {
    for (let i = activeEffects.length - 1; i >= 0; i--) {
      const inst = activeEffects[i];
      inst.age += dt;
      const progress = Math.min(1, inst.age / inst.duration);
      inst.update(progress, dt);

      if (inst.age >= inst.duration) {
        cleanupInstance(inst);
        activeEffects.splice(i, 1);
      }
    }
  };

  const clear = () => {
    while (activeEffects.length > 0) {
      const inst = activeEffects.pop();
      if (inst) cleanupInstance(inst);
    }
  };

  const dispose = () => {
    clear();
  };

  return {
    trigger,
    update,
    clear,
    dispose,
  };
}
