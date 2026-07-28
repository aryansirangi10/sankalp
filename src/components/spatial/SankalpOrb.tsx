'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ALL_INDIA_STATES, TIER_1_CITIES, TIER_2_CITIES, GROWTH_COLORS } from '../../lib/indianStates';

interface SankalpOrbProps {
  scene: THREE.Scene;
  onStateHover?: (state: typeof ALL_INDIA_STATES[0] | null) => void;
}

// Convert lat/lng to 3D point on a sphere of given radius
function latLngToVec3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi   = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
     radius * Math.cos(phi),
     radius * Math.sin(phi) * Math.sin(theta)
  );
}

const GLOBE_R = 2.0;

export function SankalpOrb({ scene, onStateHover }: SankalpOrbProps) {
  const mounted = useRef(false);

  useEffect(() => {
    if (mounted.current || !scene) return;
    mounted.current = true;

    const group = new THREE.Group();
    group.position.set(0, 0, 0);
    const disposables: THREE.BufferGeometry[] = [];
    const disposableMats: THREE.Material[] = [];

    // ─── 1. DEEP CORE (inner energy sphere) ─────────────────────────────────
    const coreGeo = new THREE.SphereGeometry(0.55, 32, 32);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      roughness: 0.0,
      metalness: 0.9,
      emissive: new THREE.Color(0x4c1d95),
      emissiveIntensity: 3.0,
    });
    group.add(new THREE.Mesh(coreGeo, coreMat));
    disposables.push(coreGeo); disposableMats.push(coreMat);

    // ─── 2. HOLOGRAPHIC GLOBE SPHERE ────────────────────────────────────────
    const globeGeo = new THREE.SphereGeometry(GLOBE_R, 64, 64);
    const globeMat = new THREE.MeshPhysicalMaterial({
      color: 0x0d1a3a,
      roughness: 0.1,
      metalness: 0.0,
      transmission: 0.7,
      thickness: 0.8,
      transparent: true,
      opacity: 0.35,
      side: THREE.FrontSide,
    });
    const globeMesh = new THREE.Mesh(globeGeo, globeMat);
    group.add(globeMesh);
    disposables.push(globeGeo); disposableMats.push(globeMat);

    // ─── 3. WIREFRAME LATITUDE/LONGITUDE GRID ───────────────────────────────
    const gridGeo = new THREE.SphereGeometry(GLOBE_R * 1.002, 36, 18);
    const gridMat = new THREE.MeshBasicMaterial({
      color: 0x1e4080,
      wireframe: true,
      transparent: true,
      opacity: 0.15,
    });
    group.add(new THREE.Mesh(gridGeo, gridMat));
    disposables.push(gridGeo); disposableMats.push(gridMat);

    // ─── 4. OUTER ATMOSPHERE GLOW ───────────────────────────────────────────
    const atmGeo = new THREE.SphereGeometry(GLOBE_R * 1.06, 48, 48);
    const atmMat = new THREE.MeshBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.06,
      side: THREE.BackSide,
    });
    group.add(new THREE.Mesh(atmGeo, atmMat));
    disposables.push(atmGeo); disposableMats.push(atmMat);

    // ─── 5. STATE TOWERS (real lat/lng positions, height = revenue) ─────────
    ALL_INDIA_STATES.forEach((st) => {
      const h = st.extrusionH * 0.65;
      const pos = latLngToVec3(st.lat, st.lng, GLOBE_R);
      const normal = pos.clone().normalize();

      const boxGeo = new THREE.BoxGeometry(0.06, h, 0.06);
      const col = GROWTH_COLORS[st.growthBand].hex;
      const boxMat = new THREE.MeshStandardMaterial({
        color: col,
        roughness: 0.2,
        metalness: 0.3,
        emissive: new THREE.Color(col),
        emissiveIntensity: 0.6,
        transparent: true,
        opacity: 0.9,
      });
      const box = new THREE.Mesh(boxGeo, boxMat);
      // Position at surface, oriented along the normal
      box.position.copy(pos.clone().add(normal.clone().multiplyScalar(h / 2)));
      box.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
      group.add(box);

      // Glowing cap on top
      const capGeo = new THREE.SphereGeometry(0.05, 8, 8);
      const capMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: new THREE.Color(col),
        emissiveIntensity: 2.0,
        roughness: 0.0,
      });
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.copy(pos.clone().add(normal.clone().multiplyScalar(h)));
      group.add(cap);

      disposables.push(boxGeo, capGeo);
      disposableMats.push(boxMat, capMat);
    });

    // ─── 6. TIER-1 CITY NODES (large glowing nodes) ─────────────────────────
    const tier1Geo = new THREE.SphereGeometry(0.075, 16, 16);
    const tier1Mat = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: new THREE.Color(0x00a0aa),
      emissiveIntensity: 2.5,
      roughness: 0.0,
    });
    disposables.push(tier1Geo); disposableMats.push(tier1Mat);
    const tier1Instanced = new THREE.InstancedMesh(tier1Geo, tier1Mat, TIER_1_CITIES.length);
    const dummy = new THREE.Object3D();
    const tier1Positions: THREE.Vector3[] = [];

    TIER_1_CITIES.forEach((city, i) => {
      const pos = latLngToVec3(city.lat, city.lng, GLOBE_R * 1.02);
      tier1Positions.push(pos.clone());
      dummy.position.copy(pos);
      dummy.updateMatrix();
      tier1Instanced.setMatrixAt(i, dummy.matrix);
    });
    tier1Instanced.instanceMatrix.needsUpdate = true;
    group.add(tier1Instanced);

    // ─── 7. TIER-2 CITY NODES (smaller) ─────────────────────────────────────
    const tier2Geo = new THREE.SphereGeometry(0.04, 12, 12);
    const tier2Mat = new THREE.MeshStandardMaterial({
      color: 0xffaa44,
      emissive: new THREE.Color(0xff7700),
      emissiveIntensity: 1.5,
      roughness: 0.0,
    });
    disposables.push(tier2Geo); disposableMats.push(tier2Mat);
    const tier2Instanced = new THREE.InstancedMesh(tier2Geo, tier2Mat, TIER_2_CITIES.length);

    TIER_2_CITIES.forEach((city, i) => {
      const pos = latLngToVec3(city.lat, city.lng, GLOBE_R * 1.015);
      dummy.position.copy(pos);
      dummy.updateMatrix();
      tier2Instanced.setMatrixAt(i, dummy.matrix);
    });
    tier2Instanced.instanceMatrix.needsUpdate = true;
    group.add(tier2Instanced);

    // ─── 8. CONNECTING ARCS (curved bezier between Tier-1 hubs) ─────────────
    const arcColors = [0x00f0ff, 0xff6b35, 0x00c87a, 0x8b5cf6, 0xf59e0b, 0x3b82f6, 0xff4466];
    const arcPairs: [number, number][] = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[0,3],[1,4],[2,5]];

    arcPairs.forEach(([ai, bi], idx) => {
      if (!tier1Positions[ai] || !tier1Positions[bi]) return;
      const start = tier1Positions[ai].clone().normalize().multiplyScalar(GLOBE_R * 1.02);
      const end   = tier1Positions[bi].clone().normalize().multiplyScalar(GLOBE_R * 1.02);
      const mid   = start.clone().add(end).normalize().multiplyScalar(GLOBE_R * 1.55);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const pts   = curve.getPoints(48);
      const arcGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const col = arcColors[idx % arcColors.length];
      const arcMat = new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.55 });
      group.add(new THREE.Line(arcGeo, arcMat));
      disposables.push(arcGeo); disposableMats.push(arcMat);
    });

    // ─── 9. FOUR ORBITING TICKER RINGS ──────────────────────────────────────
    const ringDefs = [
      { r: 2.65, color: 0xff6b35, tilt: 0.18,           speed: 0.006,  text: '₹12,847 Cr  ▲+12.5%  MH: ₹3,248 Cr  GJ: ₹2,841 Cr  DL: ₹1,948 Cr  KA: ₹1,542 Cr  TN: ₹1,284 Cr' },
      { r: 2.9,  color: 0x00c87a, tilt: Math.PI / 3.8,  speed: -0.008, text: 'Digital Pay: 68%  UPI Daily: ₹842 Cr  Active Retailers: 1.28 Lakh  New Customers: +22.1% YoY' },
      { r: 3.15, color: 0x3b82f6, tilt: Math.PI / 2.2,  speed: 0.010,  text: 'GST Filed: 98.6%  ITC Claimed: ₹2,980 Cr  EBITDA Margin: 26.6%  Compliance Score: 99.4/100' },
      { r: 3.4,  color: 0x8b5cf6, tilt: Math.PI / 1.7,  speed: -0.005, text: 'Diwali +28%  Holi +18%  36 States/UTs Online  WebSocket Live  Tally Synced  AI Sahayak Active' },
    ];

    const rings: { mesh: THREE.Mesh; speed: number }[] = [];

    ringDefs.forEach((def) => {
      // Torus ring
      const torusGeo = new THREE.TorusGeometry(def.r, 0.012, 24, 150);
      const torusMat = new THREE.MeshStandardMaterial({
        color: def.color,
        emissive: new THREE.Color(def.color),
        emissiveIntensity: 1.2,
        roughness: 0.1,
        metalness: 0.4,
      });
      const ring = new THREE.Mesh(torusGeo, torusMat);
      ring.rotation.x = def.tilt;

      // Canvas label panel on each ring
      const canvas = document.createElement('canvas');
      canvas.width  = 1024;
      canvas.height = 52;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle   = 'rgba(5,8,20,0.7)';
      ctx.fillRect(0, 0, 1024, 52);
      ctx.font        = 'bold 18px "JetBrains Mono", monospace';
      ctx.fillStyle   = `#${def.color.toString(16).padStart(6, '0')}`;
      ctx.fillText(def.text + '   ' + def.text, 24, 34);
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;

      const panelGeo = new THREE.PlaneGeometry(2.4, 0.22);
      const panelMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
      const panel = new THREE.Mesh(panelGeo, panelMat);
      panel.position.set(0, def.r + 0.02, 0);
      ring.add(panel);

      group.add(ring);
      rings.push({ mesh: ring, speed: def.speed });
      disposables.push(torusGeo, panelGeo);
      disposableMats.push(torusMat, panelMat);
      tex.dispose();
    });

    // ─── 10. FLOATING PARTICLE FIELD ────────────────────────────────────────
    const COUNT  = 600;
    const pGeo   = new THREE.BufferGeometry();
    const pPos   = new Float32Array(COUNT * 3);
    const pSizes = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(2 * Math.random() - 1);
      const r     = 3.6 + Math.random() * 4.0;
      pPos[i*3]   = r * Math.sin(phi) * Math.cos(theta);
      pPos[i*3+1] = r * Math.cos(phi);
      pPos[i*3+2] = r * Math.sin(phi) * Math.sin(theta);
      pSizes[i] = Math.random() * 2.2 + 0.6;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('size', new THREE.BufferAttribute(pSizes, 1));
    const pMat = new THREE.PointsMaterial({
      color: 0xaabbff,
      size: 0.04,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    group.add(new THREE.Points(pGeo, pMat));
    disposables.push(pGeo); disposableMats.push(pMat);

    // ─── 11. EQUATORIAL LIGHT BAND ───────────────────────────────────────────
    const eqGeo = new THREE.TorusGeometry(GLOBE_R * 1.01, 0.008, 8, 120);
    const eqMat = new THREE.MeshBasicMaterial({ color: 0xff6b35, transparent: true, opacity: 0.5 });
    group.add(new THREE.Mesh(eqGeo, eqMat));
    disposables.push(eqGeo); disposableMats.push(eqMat);

    scene.add(group);

    // ─── Animation ───────────────────────────────────────────────────────────
    let animId: number;
    let t = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      t += 0.016;

      // Slow earth rotation
      globeMesh.rotation.y += 0.0012;
      gridMat && (globeMesh.rotation.y += 0);

      // Core pulse
      coreMat.emissiveIntensity = 2.5 + Math.sin(t * 2.1) * 0.8;

      // Ring rotation
      rings.forEach(({ mesh, speed }) => {
        mesh.rotation.z += speed;
      });

      // Gentle whole group sway
      group.rotation.y += 0.0008;
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      mounted.current = false;
      disposables.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      scene.remove(group);
    };
  }, [scene]);

  return null;
}
