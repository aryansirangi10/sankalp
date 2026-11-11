'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { SankalpEngine } from '../../engine/SankalpEngine';
import { ALL_INDIA_STATES, TIER_1_CITIES, TIER_2_CITIES, GROWTH_COLORS } from '../../lib/indianStates';
import { INDIA_STATE_POLYGONS, projectToMap } from '../../lib/indiaMapData';

interface India3DMapProps {
  engine: SankalpEngine;
  onStateClick?: (state: typeof ALL_INDIA_STATES[0] | null) => void;
  onStateHover?: (state: typeof ALL_INDIA_STATES[0] | null) => void;
}

const MAX_REVENUE_CR = Math.max(...ALL_INDIA_STATES.map((s) => s.revenueCr));

// Create a THREE.Shape from polygon coordinates [[lng,lat], ...]
function buildShape(coords: [number, number][]): THREE.Shape | null {
  if (coords.length < 3) return null;
  const shape = new THREE.Shape();
  const [x0, y0] = projectToMap(coords[0][0], coords[0][1]);
  shape.moveTo(x0, y0);
  for (let i = 1; i < coords.length; i++) {
    const [x, y] = projectToMap(coords[i][0], coords[i][1]);
    shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

export function India3DMap({ engine, onStateClick, onStateHover }: India3DMapProps) {
  // Callbacks via ref so the scene is built once, not on every parent render
  const hoverRef = useRef(onStateHover);
  const clickRef = useRef(onStateClick);
  hoverRef.current = onStateHover;
  clickRef.current = onStateClick;

  useEffect(() => {
    const { scene, camera, renderer } = engine;
    const canvas = renderer.domElement;

    const group = new THREE.Group();
    // Tilt the map for isometric-style view
    group.rotation.x = -Math.PI / 2;
    group.position.set(0, -0.5, 0);

    const disposables: THREE.BufferGeometry[] = [];
    const disposableMats: THREE.Material[] = [];
    const stateMeshes: { mesh: THREE.Mesh; stateCode: string }[] = [];

    // ── Build a lookup: stateCode → state data ────────────────────────────────
    const stateMap = new Map(ALL_INDIA_STATES.map((s) => [s.code, s]));

    // ── 1. OCEAN / BASE PLATE ─────────────────────────────────────────────────
    const baseGeo = new THREE.PlaneGeometry(28, 22);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x040c1e,
      roughness: 0.9,
      metalness: 0.0,
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.set(0, -0.02, 0);
    group.add(baseMesh);
    disposables.push(baseGeo); disposableMats.push(baseMat);

    // Subtle grid lines on base
    const gridHelper = new THREE.GridHelper(24, 24, 0x0d2040, 0x0d2040);
    gridHelper.rotation.x = Math.PI / 2;
    gridHelper.position.z = -0.01;
    group.add(gridHelper);

    // ── 2. EXTRUDED STATE POLYGONS ────────────────────────────────────────────
    for (const [code, coords] of Object.entries(INDIA_STATE_POLYGONS)) {
      const st = stateMap.get(code);
      if (!st) continue;

      const shape = buildShape(coords as [number, number][]);
      if (!shape) continue;

      const revNorm = Math.max(0.08, Math.min(1.0, st.revenueCr / MAX_REVENUE_CR));
      const depth    = 0.08 + revNorm * 0.6;
      const col      = GROWTH_COLORS[st.growthBand].hex;

      const extGeo = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.01,
        bevelSegments: 2,
      });

      const extMat = new THREE.MeshStandardMaterial({
        color: col,
        roughness: 0.3,
        metalness: 0.15,
        emissive: new THREE.Color(col),
        emissiveIntensity: 0.18,
        transparent: true,
        opacity: 0.92,
      });

      const mesh = new THREE.Mesh(extGeo, extMat);
      mesh.position.z = 0;
      mesh.userData = { stateCode: code, baseEmissive: 0.18, baseColor: col };
      group.add(mesh);
      stateMeshes.push({ mesh, stateCode: code });
      disposables.push(extGeo); disposableMats.push(extMat);

      // Thin white border outline
      const edgeGeo = new THREE.EdgesGeometry(extGeo, 15);
      const edgeMat = new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.08,
      });
      group.add(new THREE.LineSegments(edgeGeo, edgeMat));
      disposables.push(edgeGeo); disposableMats.push(edgeMat);
    }

    // ── 3. CITY NODES (floating above the map) ────────────────────────────────
    const cityGroup = new THREE.Group();

    // Tier-1 (large cyan pulse nodes)
    const t1Geo = new THREE.SphereGeometry(0.1, 12, 12);
    const t1Mat = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: new THREE.Color(0x00a0bb),
      emissiveIntensity: 2.0,
      roughness: 0.0,
    });
    disposables.push(t1Geo); disposableMats.push(t1Mat);

    TIER_1_CITIES.forEach((city) => {
      const [x, y] = projectToMap(city.lng, city.lat);
      // Node
      const mesh = new THREE.Mesh(t1Geo, t1Mat);
      mesh.position.set(x, y, 1.0);
      cityGroup.add(mesh);

      // Vertical line from surface up to node
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(x, y, 0.0),
        new THREE.Vector3(x, y, 0.95),
      ]);
      const lineMat = new THREE.LineBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.4 });
      cityGroup.add(new THREE.Line(lineGeo, lineMat));
      disposables.push(lineGeo); disposableMats.push(lineMat);

      // Halo ring around node
      const haloGeo = new THREE.RingGeometry(0.14, 0.18, 24);
      const haloMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.35, side: THREE.DoubleSide });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.position.set(x, y, 1.05);
      cityGroup.add(halo);
      disposables.push(haloGeo); disposableMats.push(haloMat);
    });

    // Tier-2 (smaller orange nodes)
    const t2Geo = new THREE.SphereGeometry(0.06, 10, 10);
    const t2Mat = new THREE.MeshStandardMaterial({
      color: 0xffaa44,
      emissive: new THREE.Color(0xff8800),
      emissiveIntensity: 1.4,
      roughness: 0.0,
    });
    disposables.push(t2Geo); disposableMats.push(t2Mat);

    TIER_2_CITIES.forEach((city) => {
      const [x, y] = projectToMap(city.lng, city.lat);
      const mesh = new THREE.Mesh(t2Geo, t2Mat);
      mesh.position.set(x, y, 0.8);
      cityGroup.add(mesh);
    });

    group.add(cityGroup);

    // ── 4. BEZIER ARCS BETWEEN TIER-1 CITIES ─────────────────────────────────
    const arcColors = [0x00f0ff, 0xff6b35, 0x00c87a, 0x8b5cf6, 0xf59e0b, 0x3b82f6];
    const arcPairs: [number, number][] = [[0,1],[1,2],[2,3],[3,4],[4,0],[0,3],[1,4],[2,5],[5,6],[3,6]];

    arcPairs.forEach(([ai, bi], idx) => {
      const a = TIER_1_CITIES[ai];
      const b = TIER_1_CITIES[bi];
      if (!a || !b) return;

      const [ax, ay] = projectToMap(a.lng, a.lat);
      const [bx, by] = projectToMap(b.lng, b.lat);
      const midZ = 1.5 + Math.random() * 0.8;
      const midX = (ax + bx) / 2;
      const midY = (ay + by) / 2;

      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(ax, ay, 0.8),
        new THREE.Vector3(midX, midY, midZ),
        new THREE.Vector3(bx, by, 0.8)
      );
      const pts = curve.getPoints(40);
      const arcGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const col = arcColors[idx % arcColors.length];
      const arcMat = new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.5 });
      group.add(new THREE.Line(arcGeo, arcMat));
      disposables.push(arcGeo); disposableMats.push(arcMat);
    });

    // ── 5. CORNER COMPASS INDICATOR ──────────────────────────────────────────
    const compassGeo = new THREE.CircleGeometry(0.3, 32);
    const compassMat = new THREE.MeshBasicMaterial({ color: 0x1a2a50, transparent: true, opacity: 0.7, side: THREE.DoubleSide });
    const compass = new THREE.Mesh(compassGeo, compassMat);
    compass.position.set(-10, 8, 0.05);
    group.add(compass);
    disposables.push(compassGeo); disposableMats.push(compassMat);

    scene.add(group);

    // ── Raycaster for hover ───────────────────────────────────────────────────
    // Pointer events only record the position; the (expensive) raycast runs at
    // most once per rendered frame, and only after the pointer actually moved.
    const raycaster  = new THREE.Raycaster();
    const mouseNDC   = new THREE.Vector2();
    const meshes     = stateMeshes.map((s) => s.mesh);
    let hoveredMesh: THREE.Mesh | null = null;
    let pointerDirty = false;
    let pointerInside = false;

    const setHovered = (mesh: THREE.Mesh | null) => {
      if (mesh === hoveredMesh) return;
      if (hoveredMesh) {
        (hoveredMesh.material as THREE.MeshStandardMaterial).emissiveIntensity = hoveredMesh.userData.baseEmissive;
      }
      hoveredMesh = mesh;
      if (mesh) (mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.55;
      canvas.style.cursor = mesh ? 'pointer' : '';
      hoverRef.current?.(mesh ? stateMap.get(mesh.userData.stateCode as string) ?? null : null);
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerInside = true;
      pointerDirty = true;
    };
    const handlePointerLeave = () => {
      pointerInside = false;
      pointerDirty = true;
    };
    const handleClick = () => {
      clickRef.current?.(hoveredMesh ? stateMap.get(hoveredMesh.userData.stateCode as string) ?? null : null);
    };

    canvas.addEventListener('pointermove', handlePointerMove, { passive: true });
    canvas.addEventListener('pointerleave', handlePointerLeave);
    canvas.addEventListener('click', handleClick);

    // ── Animation (runs inside the engine's single render loop) ──────────────
    const stopFrame = engine.onFrame((t) => {
      // City nodes share one material per tier, so pulse the materials directly
      t1Mat.emissiveIntensity = 1.6 + Math.sin(t * 2.2) * 0.5;
      t2Mat.emissiveIntensity = 1.2 + Math.sin(t * 2.2 + 1.4) * 0.4;

      if (!pointerDirty) return;
      pointerDirty = false;
      if (!pointerInside) {
        setHovered(null);
        return;
      }
      raycaster.setFromCamera(mouseNDC, camera);
      const hit = raycaster.intersectObjects(meshes, false)[0];
      setHovered(hit ? (hit.object as THREE.Mesh) : null);
    });

    return () => {
      stopFrame();
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('click', handleClick);
      canvas.style.cursor = '';
      gridHelper.dispose();
      disposables.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      scene.remove(group);
    };
  }, [engine]);

  return null;
}
