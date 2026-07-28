import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

export class SankalpEngine {
  public container: HTMLElement;
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public renderer: THREE.WebGLRenderer;
  public controls: OrbitControls;
  public composer: EffectComposer;
  private cursorLight: THREE.PointLight;
  private clock = new THREE.Clock();
  private animId: number | null = null;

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
      // Isometric-ish view from above and front for the India map
      this.camera.position.set(0, -4, 11);
      this.camera.lookAt(0, 0, 0);
    } else {
      this.camera.position.set(0, 2.5, 9);
      this.camera.lookAt(0, 0, 0);
    }

    // ── Renderer ──────────────────────────────────────────────────────────────
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(W, H);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.4;
    this.renderer.shadowMap.enabled = false;
    container.appendChild(this.renderer.domElement);

    // ── Post-Processing: Bloom ─────────────────────────────────────────────────
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    const bloom = new UnrealBloomPass(
      new THREE.Vector2(W, H),
      0.45,  // strength
      0.35,  // radius
      0.82   // threshold
    );
    this.composer.addPass(bloom);

    // ── Orbit Controls ─────────────────────────────────────────────────────────
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = mode === 'map';
    this.controls.minDistance = mode === 'map' ? 3 : 4;
    this.controls.maxDistance = mode === 'map' ? 22 : 18;
    this.controls.minPolarAngle = mode === 'map' ? Math.PI * 0.05 : Math.PI * 0.15;
    this.controls.maxPolarAngle = mode === 'map' ? Math.PI * 0.65 : Math.PI * 0.82;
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
    this.cursorLight.position.set(0, 3, 7);
    this.scene.add(this.cursorLight);

    // ── Events ─────────────────────────────────────────────────────────────────
    window.addEventListener('resize', this.onResize);
    window.addEventListener('mousemove', this.onMouseMove);
    this.animate();
  }

  private onResize = () => {
    const W = this.container.clientWidth || window.innerWidth;
    const H = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = W / H;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(W, H);
    this.composer.setSize(W, H);
  };

  private onMouseMove = (e: MouseEvent) => {
    const nx = (e.clientX / window.innerWidth)  * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    const target = new THREE.Vector3(nx * 6, -ny * 4 + 2, 7);
    this.cursorLight.position.lerp(target, 0.08);
  };

  private animate = () => {
    this.animId = requestAnimationFrame(this.animate);
    this.controls.update();
    this.composer.render();
  };

  public destroy() {
    if (this.animId !== null) cancelAnimationFrame(this.animId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('mousemove', this.onMouseMove);

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line) {
        if (obj.geometry) obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => m?.dispose?.());
      }
    });
    this.composer.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
