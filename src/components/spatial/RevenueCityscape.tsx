'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface RevenueCityscapeProps {
  scene: THREE.Scene;
}

export function RevenueCityscape({ scene }: RevenueCityscapeProps) {
  const mounted = useRef(false);

  useEffect(() => {
    if (mounted.current || !scene) return;
    mounted.current = true;

    const group = new THREE.Group();
    group.position.set(0, -3.2, 0);

    // Ground plate with subtle glow
    const groundGeo = new THREE.CylinderGeometry(5.5, 5.5, 0.06, 64);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x050d22,
      roughness: 0.3,
      metalness: 0.8,
      emissive: new THREE.Color(0x001133),
      emissiveIntensity: 0.4,
    });
    group.add(new THREE.Mesh(groundGeo, groundMat));

    // Concentric ring lines on ground
    [1.5, 2.5, 3.5, 4.5].forEach((r) => {
      const rGeo = new THREE.RingGeometry(r - 0.012, r, 64);
      const rMat = new THREE.MeshBasicMaterial({ color: 0x00264d, side: THREE.DoubleSide, transparent: true, opacity: 0.6 });
      const ring = new THREE.Mesh(rGeo, rMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      group.add(ring);
    });

    // Revenue pillars (24 bars around circle) with instanced mesh
    const PILLAR_COUNT = 24;
    const heights = [
      2.2, 1.4, 1.8, 0.9, 2.6, 1.2, 3.0, 1.6,   // MH, GJ, DL, KA region
      0.8, 2.1, 1.5, 0.7, 1.9, 1.1, 1.3, 0.6,    // TN, TS, UP, RJ region
      0.5, 0.8, 1.0, 0.4, 0.6, 0.9, 0.5, 0.7,    // smaller states
    ];
    const isFestival = [false, false, true, false, false, false, true, false,
                        false, false, true, false, false, false, false, true,
                        false, false, false, false, false, true,  false, false];

    const pillarGeo = new THREE.BoxGeometry(0.28, 1, 0.28);
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x0d4080,
      roughness: 0.15,
      metalness: 0.3,
      emissive: new THREE.Color(0x001122),
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.88,
    });
    const instanced = new THREE.InstancedMesh(pillarGeo, pillarMat, PILLAR_COUNT);
    const dummy = new THREE.Object3D();

    const festMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.1,
      emissive: new THREE.Color(0xf59e0b),
      emissiveIntensity: 0.8,
    });
    const festGeo = new THREE.BoxGeometry(0.28, 1, 0.28);
    const festInstanced = new THREE.InstancedMesh(festGeo, festMat, PILLAR_COUNT);

    let fi = 0;

    for (let i = 0; i < PILLAR_COUNT; i++) {
      const angle = (i / PILLAR_COUNT) * Math.PI * 2;
      const dist  = 3.5 + Math.sin(i * 0.8) * 0.8;
      const h     = heights[i];
      const x     = Math.cos(angle) * dist;
      const z     = Math.sin(angle) * dist;

      dummy.position.set(x, h / 2, z);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();

      if (isFestival[i]) {
        festInstanced.setMatrixAt(fi, dummy.matrix);
        fi++;
      } else {
        instanced.setMatrixAt(i, dummy.matrix);
      }

      // Glowing cap per pillar
      const capGeo = new THREE.SphereGeometry(0.10, 8, 8);
      const col = isFestival[i] ? 0xf59e0b : 0x00aaff;
      const capMat = new THREE.MeshStandardMaterial({
        color: col, emissive: new THREE.Color(col), emissiveIntensity: 1.5, roughness: 0.0,
      });
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.set(x, h + 0.12, z);
      group.add(cap);
    }

    instanced.instanceMatrix.needsUpdate = true;
    festInstanced.instanceMatrix.needsUpdate = true;
    group.add(instanced);
    group.add(festInstanced);

    scene.add(group);

    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      group.rotation.y += 0.0008;
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      mounted.current = false;
      pillarGeo.dispose(); pillarMat.dispose();
      festGeo.dispose(); festMat.dispose();
      groundGeo.dispose(); groundMat.dispose();
      scene.remove(group);
    };
  }, [scene]);

  return null;
}
