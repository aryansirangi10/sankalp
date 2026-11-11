'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { SankalpEngine } from '../../engine/SankalpEngine';
import { ALL_INDIA_STATES, TIER_1_CITIES, TIER_2_CITIES, StateData } from '../../lib/indianStates';
import { getStatePolygons, projectToMap } from '../../lib/indiaMapData';
import type { LiveSale } from '../../lib/schemas';
import { MapMetricId, metricById, metricNorm, stateColor } from './mapMetrics';

interface India3DMapProps {
  engine: SankalpEngine;
  metric: MapMetricId;
  selectedCode: string | null;
  /** Most recent live sale — spawns a light beam at its city. */
  liveSale: LiveSale | null;
  onHover: (state: StateData | null) => void;
  onSelect: (code: string | null) => void;
  /** Tooltip element positioned next to the cursor (moved directly, no React re-render). */
  tooltipRef: React.RefObject<HTMLDivElement>;
}

const MIN_H = 0.1;
const MAX_H = 1.7;
const HOVER_LIFT = 0.12;
const SELECT_LIFT = 0.22;
const DEFAULT_CAM = new THREE.Vector3(0, 10.5, 10.5);
const DEFAULT_TARGET = new THREE.Vector3(0, 0, 0.6);
const ARC_POINTS = 48;
const ARC_PAIRS: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 3], [1, 4], [2, 5], [5, 6], [3, 6], [6, 1], [7, 2]];
const PARTICLES_PER_ARC = 3;
const BEAM_LIFE = 2.6;

interface StateEntry {
  st: StateData;
  group: THREE.Group;
  mesh: THREE.Mesh;
  cap: THREE.MeshStandardMaterial;
  side: THREE.MeshBasicMaterial;
  outline: THREE.LineBasicMaterial;
  h: number;
  targetH: number;
  lift: number;
  color: THREE.Color;
  targetColor: THREE.Color;
  delay: number;
  center: THREE.Vector3;
}

interface Beam {
  beam: THREE.Mesh;
  ripple: THREE.Mesh;
  age: number;
  height: number;
}

function ringPoints(flat: number[]) {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i < flat.length; i += 2) pts.push(new THREE.Vector2(flat[i], flat[i + 1]));
  return pts;
}

/** Soft radial glow texture for the ground under the map. */
function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255,120,60,0.22)');
  grad.addColorStop(0.45, 'rgba(120,70,200,0.08)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function India3DMap({ engine, metric, selectedCode, liveSale, onHover, onSelect, tooltipRef }: India3DMapProps) {
  const labelsRef = useRef<HTMLDivElement>(null);
  const api = useRef<{
    setMetric: (m: MapMetricId, stagger: boolean) => void;
    setSelected: (code: string | null) => void;
    spawnBeam: (sale: LiveSale) => void;
  } | null>(null);

  // Callbacks via refs so the scene is built once, not on every parent render
  const hoverRef = useRef(onHover);
  const selectRef = useRef(onSelect);
  hoverRef.current = onHover;
  selectRef.current = onSelect;

  useEffect(() => {
    const { scene, camera, renderer } = engine;
    const canvas = renderer.domElement;
    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(x: T) => {
      disposables.push(x);
      return x;
    };

    // Map lies in local XY; rotating the group makes local Z (extrusion) point up.
    const map = new THREE.Group();
    map.rotation.x = -Math.PI / 2;
    scene.add(map);

    // ── Ground: dark disc, warm glow, polar grid ────────────────────────────
    const ground = new THREE.Mesh(
      track(new THREE.CircleGeometry(16, 64)),
      track(new THREE.MeshStandardMaterial({ color: 0x050a18, roughness: 1, metalness: 0 }))
    );
    ground.position.z = -0.02;
    map.add(ground);

    const glow = new THREE.Mesh(
      track(new THREE.PlaneGeometry(20, 20)),
      track(new THREE.MeshBasicMaterial({ map: track(glowTexture()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
    );
    glow.position.z = -0.01;
    map.add(glow);

    const grid = new THREE.PolarGridHelper(15, 16, 10, 96, 0x1b2a55, 0x1b2a55);
    (grid.material as THREE.LineBasicMaterial).transparent = true;
    (grid.material as THREE.LineBasicMaterial).opacity = 0.35;
    grid.rotation.x = Math.PI / 2;
    grid.position.z = -0.015;
    map.add(grid);
    disposables.push(grid);

    // ── Starfield (world space) ─────────────────────────────────────────────
    const starCount = 1400;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 55 + Math.random() * 40;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 0.95); // upper hemisphere
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) - 6;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = track(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(starGeo, track(new THREE.PointsMaterial({ color: 0xc8d4ff, size: 0.22, sizeAttenuation: true, transparent: true, opacity: 0.75, depthWrite: false })));
    scene.add(stars);

    // ── States: extruded real boundaries ────────────────────────────────────
    const polygons = getStatePolygons();
    const entries: StateEntry[] = [];
    const baseLinePos: number[] = [];

    for (const st of ALL_INDIA_STATES) {
      const polys = polygons[st.code];
      if (!polys) continue;

      const shapes = polys.map((rings) => {
        const shape = new THREE.Shape(ringPoints(rings[0]));
        for (const hole of rings.slice(1)) shape.holes.push(new THREE.Path(ringPoints(hole)));
        return shape;
      });
      const geom = track(new THREE.ExtrudeGeometry(shapes, { depth: 1, bevelEnabled: false, curveSegments: 1 }));
      geom.computeBoundingBox();

      const cap = track(new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0.12, emissiveIntensity: 0.22 }));
      // Unlit walls: per-face lighting on thousands of thin side quads reads as noisy striping
      const side = track(new THREE.MeshBasicMaterial());
      const mesh = new THREE.Mesh(geom, [cap, side]);
      mesh.userData.code = st.code;

      // Crisp border on the top face (z = 1 in the unit-height extrusion)
      const topPos: number[] = [];
      for (const rings of polys) {
        for (const ring of rings) {
          for (let i = 0; i < ring.length; i += 2) {
            const j = (i + 2) % ring.length;
            topPos.push(ring[i], ring[i + 1], 1.002, ring[j], ring[j + 1], 1.002);
            baseLinePos.push(ring[i], ring[i + 1], 0.003, ring[j], ring[j + 1], 0.003);
          }
        }
      }
      const lineGeo = track(new THREE.BufferGeometry());
      lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(topPos, 3));
      const outline = track(new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28 }));

      const group = new THREE.Group();
      group.add(mesh, new THREE.LineSegments(lineGeo, outline));
      group.scale.z = 0.001;
      map.add(group);

      const center = new THREE.Vector3();
      geom.boundingBox!.getCenter(center);
      const color = new THREE.Color(0x1a2240);
      entries.push({
        st, group, mesh, cap, side, outline,
        h: 0.001, targetH: MIN_H, lift: 0,
        color, targetColor: color.clone(),
        delay: 0,
        center,
      });
    }

    // Glowing coastline/border trace on the ground
    const baseGeo = track(new THREE.BufferGeometry());
    baseGeo.setAttribute('position', new THREE.Float32BufferAttribute(baseLinePos, 3));
    map.add(new THREE.LineSegments(baseGeo, track(new THREE.LineBasicMaterial({ color: 0xff8c5a, transparent: true, opacity: 0.35 }))));

    const byCode = new Map(entries.map((e) => [e.st.code, e]));
    const meshes = entries.map((e) => e.mesh);

    // ── City nodes ───────────────────────────────────────────────────────────
    const t1Mat = track(new THREE.MeshStandardMaterial({ color: 0x9ff6ff, emissive: 0x00d8ff, emissiveIntensity: 2.2, roughness: 0.2 }));
    const t2Mat = track(new THREE.MeshStandardMaterial({ color: 0xffd08a, emissive: 0xff9a2e, emissiveIntensity: 1.6, roughness: 0.2 }));
    const t1Geo = track(new THREE.SphereGeometry(0.075, 16, 16));
    const t2Geo = track(new THREE.SphereGeometry(0.05, 12, 12));
    const haloGeo = track(new THREE.RingGeometry(0.12, 0.155, 40));
    const haloMat = track(new THREE.MeshBasicMaterial({ color: 0x66e8ff, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }));

    const cities = [...TIER_1_CITIES, ...TIER_2_CITIES].map((c, i) => {
      const [x, y] = projectToMap(c.lng, c.lat);
      const tier1 = i < TIER_1_CITIES.length;
      const node = new THREE.Mesh(tier1 ? t1Geo : t2Geo, tier1 ? t1Mat : t2Mat);
      const halo = tier1 ? new THREE.Mesh(haloGeo, haloMat) : null;
      map.add(node);
      if (halo) map.add(halo);
      return { city: c, x, y, node, halo, tier1, z: 0.3 };
    });
    const cityByName = new Map(cities.map((c) => [c.city.name.toLowerCase(), c]));

    // ── Trade arcs with travelling particles ─────────────────────────────────
    const arcColors = [0x3987e5, 0xff8c5a, 0x19c48a, 0x9085e9];
    const arcs = ARC_PAIRS.map(([a, b], i) => {
      const geo = track(new THREE.BufferGeometry());
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ARC_POINTS * 3), 3));
      const mat = track(new THREE.LineBasicMaterial({ color: arcColors[i % arcColors.length], transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false }));
      const line = new THREE.Line(geo, mat);
      map.add(line);
      return { a: cities[a], b: cities[b], geo, ctrl: [0, 0, 0, 0, 0, 0, 0, 0, 0] };
    });
    const particleGeo = track(new THREE.BufferGeometry());
    particleGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(arcs.length * PARTICLES_PER_ARC * 3), 3));
    const particles = new THREE.Points(particleGeo, track(new THREE.PointsMaterial({ color: 0xffe2cc, size: 0.11, sizeAttenuation: true, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })));
    map.add(particles);

    const bezier = (c: number[], t: number, out: number[], o: number) => {
      const u = 1 - t;
      for (let k = 0; k < 3; k++) out[o + k] = u * u * c[k] + 2 * u * t * c[3 + k] + t * t * c[6 + k];
    };

    // ── Live-sale beams ──────────────────────────────────────────────────────
    const beamGeo = track(new THREE.CylinderGeometry(0.018, 0.035, 1, 10, 1, true));
    beamGeo.rotateX(Math.PI / 2);
    beamGeo.translate(0, 0, 0.5);
    const rippleGeo = track(new THREE.RingGeometry(0.1, 0.13, 48));
    const beams: Beam[] = [];

    const spawnBeam = (sale: LiveSale) => {
      const c = cityByName.get(sale.city.toLowerCase());
      if (!c) return;
      const beamMat = new THREE.MeshBasicMaterial({ color: 0xffa36b, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
      const rippleMat = new THREE.MeshBasicMaterial({ color: 0xffa36b, transparent: true, opacity: 0.9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
      const beam = new THREE.Mesh(beamGeo, beamMat);
      const ripple = new THREE.Mesh(rippleGeo, rippleMat);
      beam.position.set(c.x, c.y, c.z - 0.2);
      ripple.position.set(c.x, c.y, c.z - 0.19);
      map.add(beam, ripple);
      beams.push({ beam, ripple, age: 0, height: 0.6 + (sale.amountINR / 475000) * 1.3 });
    };

    // ── Metric & selection ───────────────────────────────────────────────────
    let selected: string | null = null;
    let hovered: StateEntry | null = null;
    let currentMetric: MapMetricId = metric;
    const dimColor = new THREE.Color(0x141a2e);

    const applyTargets = () => {
      const m = metricById(currentMetric);
      for (const e of entries) {
        e.targetH = MIN_H + metricNorm(m, e.st) * (MAX_H - MIN_H);
        const [r, g, b] = stateColor(m, e.st);
        e.targetColor.setRGB(r, g, b, THREE.SRGBColorSpace);
        if (selected && e.st.code !== selected) e.targetColor.lerp(dimColor, 0.6);
      }
    };

    const setMetric = (m: MapMetricId, stagger: boolean) => {
      currentMetric = m;
      for (const e of entries) e.delay = stagger ? Math.hypot(e.center.x, e.center.y) * 0.06 : 0;
      applyTargets();
    };

    const setSelected = (code: string | null) => {
      selected = code;
      applyTargets();
      const e = code ? byCode.get(code) : null;
      if (e) {
        const target = new THREE.Vector3(e.center.x, e.targetH + SELECT_LIFT, -e.center.y);
        const size = Math.max(1.2, Math.hypot(e.mesh.geometry.boundingBox!.max.x - e.mesh.geometry.boundingBox!.min.x, e.mesh.geometry.boundingBox!.max.y - e.mesh.geometry.boundingBox!.min.y));
        const dist = Math.min(9, 2.5 + size * 1.4);
        engine.flyTo(target.clone().add(new THREE.Vector3(0, dist, dist * 0.95)), target, 1300);
      } else {
        engine.flyTo(DEFAULT_CAM, DEFAULT_TARGET, 1300);
      }
    };

    setMetric(metric, true);
    engine.flyTo(DEFAULT_CAM, DEFAULT_TARGET, 2600); // intro: descend from above

    // ── Pointer interaction ─────────────────────────────────────────────────
    // Pointer events only record the position; the raycast runs at most once per frame.
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let pointerDirty = false;
    let pointerInside = false;
    let downAt: { x: number; y: number } | null = null;

    const setHovered = (e: StateEntry | null) => {
      if (e === hovered) return;
      hovered = e;
      canvas.style.cursor = e ? 'pointer' : '';
      hoverRef.current(e ? e.st : null);
    };

    const onPointerMove = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      ndc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      pointerInside = true;
      pointerDirty = true;
      const tip = tooltipRef.current;
      if (tip) {
        const flip = ev.clientX - rect.left > rect.width - 340;
        tip.style.transform = `translate(${ev.clientX - rect.left + (flip ? -16 : 16)}px, ${ev.clientY - rect.top + 16}px) translateX(${flip ? '-100%' : '0'})`;
      }
    };
    const onPointerLeave = () => {
      pointerInside = false;
      pointerDirty = true;
    };
    const onPointerDown = (ev: PointerEvent) => {
      downAt = { x: ev.clientX, y: ev.clientY };
    };
    const onPointerUp = (ev: PointerEvent) => {
      // Treat as a click only if the pointer barely moved (not an orbit drag)
      if (!downAt || Math.hypot(ev.clientX - downAt.x, ev.clientY - downAt.y) > 5) return;
      selectRef.current(hovered ? hovered.st.code : null);
    };

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);

    // ── Per-frame animation (inside the engine's single loop) ───────────────
    const tmp = new THREE.Vector3();
    const out: number[] = [0, 0, 0];
    const particlePos = particleGeo.attributes.position.array as Float32Array;
    let introTime = 0;

    const stopFrame = engine.onFrame((t, dt) => {
      introTime += dt;
      const k = 1 - Math.exp(-dt * 5);

      for (const e of entries) {
        if (e.delay > 0) {
          e.delay -= dt;
        } else {
          e.h += (e.targetH - e.h) * k;
        }
        const liftTarget = e.st.code === selected ? SELECT_LIFT : e === hovered ? HOVER_LIFT : 0;
        e.lift += (liftTarget - e.lift) * k;
        e.color.lerp(e.targetColor, k);

        e.group.scale.z = Math.max(0.001, e.h);
        e.group.position.z = e.lift;
        e.cap.color.copy(e.color);
        e.cap.emissive.copy(e.color);
        e.cap.emissiveIntensity = e === hovered || e.st.code === selected ? 0.55 : 0.18;
        e.side.color.copy(e.color).multiplyScalar(0.42);
        e.outline.opacity = e === hovered || e.st.code === selected ? 0.9 : 0.28;
      }

      // Cities float just above their state's current top
      for (const c of cities) {
        const e = byCode.get(c.city.stateCode);
        c.z = (e ? e.h + e.lift : 0.3) + (c.tier1 ? 0.22 : 0.16);
        c.node.position.set(c.x, c.y, c.z);
        if (c.halo) {
          c.halo.position.set(c.x, c.y, c.z);
          const s = 1 + ((t * 0.8 + c.x) % 1) * 1.2;
          c.halo.scale.setScalar(s);
        }
      }
      haloMat.opacity = 0.35 + Math.sin(t * 2) * 0.15;
      t1Mat.emissiveIntensity = 2 + Math.sin(t * 2.4) * 0.5;

      // Arcs follow the cities; particles travel along them
      arcs.forEach((arc, i) => {
        const { a, b, ctrl } = arc;
        const dist = Math.hypot(b.x - a.x, b.y - a.y);
        ctrl[0] = a.x; ctrl[1] = a.y; ctrl[2] = a.z;
        ctrl[3] = (a.x + b.x) / 2; ctrl[4] = (a.y + b.y) / 2; ctrl[5] = Math.max(a.z, b.z) + 0.6 + dist * 0.32;
        ctrl[6] = b.x; ctrl[7] = b.y; ctrl[8] = b.z;
        const pos = arc.geo.attributes.position.array as Float32Array;
        for (let p = 0; p < ARC_POINTS; p++) {
          bezier(ctrl, p / (ARC_POINTS - 1), out, 0);
          pos[p * 3] = out[0]; pos[p * 3 + 1] = out[1]; pos[p * 3 + 2] = out[2];
        }
        arc.geo.attributes.position.needsUpdate = true;
        for (let q = 0; q < PARTICLES_PER_ARC; q++) {
          const tt = (t * 0.22 + q / PARTICLES_PER_ARC + i * 0.13) % 1;
          bezier(ctrl, tt, out, 0);
          const o = (i * PARTICLES_PER_ARC + q) * 3;
          particlePos[o] = out[0]; particlePos[o + 1] = out[1]; particlePos[o + 2] = out[2];
        }
      });
      particleGeo.attributes.position.needsUpdate = true;

      // Live-sale beams: shoot up, then fade; ripple expands
      for (let i = beams.length - 1; i >= 0; i--) {
        const b = beams[i];
        b.age += dt;
        const life = b.age / BEAM_LIFE;
        const grow = Math.min(1, b.age / 0.35);
        b.beam.scale.set(1, 1, Math.max(0.001, b.height * (1 - Math.pow(1 - grow, 3))));
        (b.beam.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - life);
        b.ripple.scale.setScalar(1 + life * 7);
        (b.ripple.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - life);
        if (life >= 1) {
          map.remove(b.beam, b.ripple);
          (b.beam.material as THREE.Material).dispose();
          (b.ripple.material as THREE.Material).dispose();
          beams.splice(i, 1);
        }
      }

      stars.rotation.y += dt * 0.004;

      // City labels: project tier-1 nodes to screen space
      const labels = labelsRef.current?.children;
      if (labels) {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        for (let i = 0; i < TIER_1_CITIES.length; i++) {
          const el = labels[i] as HTMLElement | undefined;
          if (!el) continue;
          cities[i].node.getWorldPosition(tmp);
          tmp.project(camera);
          const visible = tmp.z < 1 && introTime > 1.2;
          el.style.opacity = visible ? '1' : '0';
          el.style.transform = `translate(${((tmp.x + 1) / 2) * w}px, ${((1 - tmp.y) / 2) * h}px) translate(-50%, -150%)`;
        }
      }

      // Hover raycast, once per frame at most
      if (pointerDirty) {
        pointerDirty = false;
        if (!pointerInside) {
          setHovered(null);
        } else {
          raycaster.setFromCamera(ndc, camera);
          const hit = raycaster.intersectObjects(meshes, false)[0];
          setHovered(hit ? byCode.get(hit.object.userData.code as string) ?? null : null);
        }
      }
    });

    api.current = { setMetric, setSelected, spawnBeam };

    return () => {
      api.current = null;
      stopFrame();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.style.cursor = '';
      beams.forEach((b) => {
        (b.beam.material as THREE.Material).dispose();
        (b.ripple.material as THREE.Material).dispose();
      });
      disposables.forEach((d) => d.dispose());
      scene.remove(map, stars);
    };
    // The scene is built once per engine; metric/selection/sales are pushed via `api` below.
  }, [engine]);

  const firstMetric = useRef(true);
  useEffect(() => {
    if (firstMetric.current) {
      firstMetric.current = false;
      return;
    }
    api.current?.setMetric(metric, true);
  }, [metric]);

  const firstSelection = useRef(true);
  useEffect(() => {
    // Don't cut the intro fly-in short on mount when nothing is selected
    if (firstSelection.current) {
      firstSelection.current = false;
      if (!selectedCode) return;
    }
    api.current?.setSelected(selectedCode);
  }, [selectedCode]);

  useEffect(() => {
    if (liveSale) api.current?.spawnBeam(liveSale);
  }, [liveSale]);

  return (
    <div ref={labelsRef} className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      {TIER_1_CITIES.map((c) => (
        <div
          key={c.name}
          className="absolute left-0 top-0 px-2 py-0.5 rounded-md text-[10.5px] font-semibold text-white/90 bg-[#050a18]/80 border border-cyan-300/25 whitespace-nowrap transition-opacity duration-500"
          style={{ opacity: 0 }}
        >
          {c.name}
        </div>
      ))}
    </div>
  );
}
