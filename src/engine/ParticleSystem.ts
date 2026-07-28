import * as THREE from 'three';

export class ParticleSystem {
  public points: THREE.Points;
  private geometry: THREE.BufferGeometry;
  private positions: Float32Array;
  private velocities: Float32Array;
  private count: number;

  constructor(count: number) {
    this.count = count;
    this.geometry = new THREE.BufferGeometry();
    this.positions  = new Float32Array(count * 3);
    this.velocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      this.positions[i * 3]     = (Math.random() - 0.5) * 40;
      this.positions[i * 3 + 1] = (Math.random() - 0.5) * 40;
      this.positions[i * 3 + 2] = (Math.random() - 0.5) * 20 - 5;
      this.velocities[i * 3]     = (Math.random() - 0.5) * 0.007;
      this.velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.007;
      this.velocities[i * 3 + 2] = 0;
    }
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));

    const material = new THREE.PointsMaterial({
      color: 0xaabbff,
      size: 0.055,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    this.points = new THREE.Points(this.geometry, material);
  }

  public update(_delta: number) {
    for (let i = 0; i < this.count; i++) {
      this.positions[i * 3]     += this.velocities[i * 3];
      this.positions[i * 3 + 1] += this.velocities[i * 3 + 1];
      if (Math.abs(this.positions[i * 3])     > 20) this.velocities[i * 3]     *= -1;
      if (Math.abs(this.positions[i * 3 + 1]) > 20) this.velocities[i * 3 + 1] *= -1;
    }
    (this.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  }

  public dispose() {
    this.geometry.dispose();
    (this.points.material as THREE.Material).dispose();
  }
}
