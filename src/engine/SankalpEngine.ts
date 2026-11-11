import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

export type FrameCallback = (elapsedSeconds: number, deltaSeconds: number) => void;

interface CameraTween {
  fromPos: THREE.Vector3;
  toPos: THREE.Vector3;
  fromTarget: THREE.Vector3;
  toTarget: THREE.Vector3;
  start: number;
  duration: number;
}

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Every post-processing pass renders at this ratio, so capping it is the biggest GPU saving on retina screens.
const MAX_PIXEL_RATIO = 1.5;

export class SankalpEngine {
  public container: HTMLElement;
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public renderer: THREE.WebGLRenderer;
  public controls: OrbitControls;
  public composer: EffectComposer;
  private bloom: UnrealBloomPass;
  private cursorLight: THREE.PointLight;
  private cursorTarget = new THREE.Vector3(0, 3, 7);
  private clock = new THREE.Clock();
  private animId: number | null = null;
  private frameCallbacks = new Set<FrameCallback>();
  private tween: CameraTween | null = null;
  private resizeObserver: ResizeObserver;

  constructor(container: HTMLElement, mode: 'globe' | 'map' = 'globe') {
    this.container = container;
    const W = container.clientWidth || window.innerWidth;
    const H = container.clientHeight || window.innerHeight;

    // ── Scene ─────────────────────────────────────────────────────────────────
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(mode === 'map' ? 0x030810 : 0x03050F);
    this.scene.fog = new THREE.FogExp2(mode === 'map' ? 0x030810 : 0x03050F, mode === 'map' ? 0.00004 : 0.00008);

    // ── Camera ────────────────────────────────────────────────────────────────
    this.camera = new THREE.PerspectiveCamera(mode === 'map' ? 40 : 50, W / H, 0.1, 200);
    if (mode === 'map') {
      // Start high above; the map view flies down to its resting angle (see flyTo)
      this.camera.position.set(0, 24, 18);
    } else {
      this.camera.position.set(0, 2.5, 9);
    }
    this.camera.lookAt(0, 0, 0);
    this.scene.userData.camera = this.camera;

    // ── Renderer ──────────────────────────────────────────────────────────────
    this.renderer = new THREE.WebGLRenderer({
      antialias: window.devicePixelRatio < 2, // high-DPI screens don't need MSAA
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
    this.renderer.setSize(W, H);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.4;
    this.renderer.shadowMap.enabled = false;
    container.appendChild(this.renderer.domElement);

    // ── Post-Processing: Bloom ─────────────────────────────────────────────────
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(
      new THREE.Vector2(W, H),
      0.45,  // strength
      0.35,  // radius
      0.82   // threshold
    );
    this.composer.addPass(this.bloom);

    // ── Orbit Controls ─────────────────────────────────────────────────────────
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = mode === 'map';
    this.controls.minDistance = mode === 'map' ? 3 : 4;
    this.controls.maxDistance = mode === 'map' ? 22 : 18;
    this.controls.minPolarAngle = mode === 'map' ? Math.PI * 0.02 : Math.PI * 0.15;
    // Map: never dip below the ground plane
    this.controls.maxPolarAngle = mode === 'map' ? Math.PI * 0.42 : Math.PI * 0.82;
    this.controls.screenSpacePanning = false;
    // Any manual interaction cancels an in-flight camera animation
    this.controls.addEventListener('start', () => {
      this.tween = null;
    });
    this.controls.autoRotate = mode !== 'map';
    this.controls.autoRotateSpeed = 0.35;

    // ── Lighting ───────────────────────────────────────────────────────────────
    this.scene.add(new THREE.AmbientLight(0x1a2040, mode === 'map' ? 4.0 : 2.5));

    // Warm key light (from above-front for map, side for globe)
    const key = new THREE.DirectionalLight(0xff9966, mode === 'map' ? 2.5 : 3.2);
    key.position.set(mode === 'map' ? 2 : 6, mode === 'map' ? 8 : 10, mode === 'map' ? 12 : 8);
    this.scene.add(key);

    // Cool fill light
    const fill = new THREE.DirectionalLight(0x5580ff, 2.0);
    fill.position.set(-8, 4, -6);
    this.scene.add(fill);

    // Rim / underside
    const rim = new THREE.DirectionalLight(0x00ff88, mode === 'map' ? 0.6 : 1.2);
    rim.position.set(0, -8, 0);
    this.scene.add(rim);

    // Interactive cursor point light
    this.cursorLight = new THREE.PointLight(0xff8844, 1.8, 20);
    this.cursorLight.position.copy(this.cursorTarget);
    this.scene.add(this.cursorLight);

    // ── Events ─────────────────────────────────────────────────────────────────
    this.resizeObserver = new ResizeObserver(this.onResize);
    this.resizeObserver.observe(container);
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    this.start();
  }

  /** Register per-frame work so the whole scene shares a single render loop. */
  public onFrame(cb: FrameCallback): () => void {
    this.frameCallbacks.add(cb);
    return () => this.frameCallbacks.delete(cb);
  }

  /** Smoothly move the camera and orbit target. */
  public flyTo(position: THREE.Vector3, target: THREE.Vector3, durationMs = 1400) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) durationMs = 1;
    this.tween = {
      fromPos: this.camera.position.clone(),
      toPos: position.clone(),
      fromTarget: this.controls.target.clone(),
      toTarget: target.clone(),
      start: performance.now(),
      duration: durationMs,
    };
  }

  private stepTween() {
    if (!this.tween) return;
    const { fromPos, toPos, fromTarget, toTarget, start, duration } = this.tween;
    const t = Math.min(1, (performance.now() - start) / duration);
    const k = easeInOutCubic(t);
    this.camera.position.lerpVectors(fromPos, toPos, k);
    this.controls.target.lerpVectors(fromTarget, toTarget, k);
    if (t >= 1) this.tween = null;
  }

  private onResize = () => {
    const W = this.container.clientWidth || window.innerWidth;
    const H = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = W / H;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(W, H);
    this.composer.setSize(W, H);
  };

  private onPointerMove = (e: PointerEvent) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    this.cursorTarget.set(nx * 6, -ny * 4 + 2, 7);
  };

  private onVisibilityChange = () => {
    if (document.hidden) this.stop();
    else this.start();
  };

  private start() {
    if (this.animId !== null) return;
    this.clock.getDelta(); // discard time spent paused
    this.animId = requestAnimationFrame(this.animate);
  }

  private stop() {
    if (this.animId !== null) cancelAnimationFrame(this.animId);
    this.animId = null;
  }

  private animate = () => {
    this.animId = requestAnimationFrame(this.animate);
    const delta = this.clock.getDelta();
    const elapsed = this.clock.elapsedTime;
    this.cursorLight.position.lerp(this.cursorTarget, 0.08);
    this.frameCallbacks.forEach((cb) => cb(elapsed, delta));
    this.stepTween();
    this.controls.update();
    this.composer.render();
  };

  public destroy() {
    this.stop();
    this.resizeObserver.disconnect();
    window.removeEventListener('pointermove', this.onPointerMove);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.frameCallbacks.clear();
    this.controls.dispose();

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line) {
        if (obj.geometry) obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => m?.dispose?.());
      }
    });
    this.bloom.dispose();
    this.composer.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
