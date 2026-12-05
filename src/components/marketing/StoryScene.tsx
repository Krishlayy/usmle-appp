'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { sceneProgress } from '@/lib/sceneProgress';

const N = 180;

/** Three arrangements of the same nodes: a helix, a sphere and a flat grid. Scroll progress morphs between them. */
function layouts() {
  const helix: THREE.Vector3[] = [];
  const sphere: THREE.Vector3[] = [];
  const grid: THREE.Vector3[] = [];
  for (let i = 0; i < N; i++) {
    const a = i * 0.36;
    const side = i % 2 ? 1 : -1;
    helix.push(new THREE.Vector3(Math.cos(a) * 1.7 * side, (i / N - 0.5) * 9, Math.sin(a) * 1.7 * side));
    const phi = Math.acos(1 - (2 * (i + 0.5)) / N);
    const th = Math.PI * (1 + Math.sqrt(5)) * i;
    sphere.push(new THREE.Vector3(Math.cos(th) * Math.sin(phi) * 3.1, Math.cos(phi) * 3.1, Math.sin(th) * Math.sin(phi) * 3.1));
    const cols = 15;
    grid.push(new THREE.Vector3(((i % cols) - (cols - 1) / 2) * 0.62, (Math.floor(i / cols) - 5.5) * 0.62, 0));
  }
  return [helix, sphere, grid];
}

/** The pinned story's scene. Reads `sceneProgress.story`; one still frame under reduced motion. */
export function StoryScene() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = ref.current;
    if (!mount) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0, 15);
    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(5, 7, 8);
    scene.add(key);

    const geo = new THREE.SphereGeometry(0.12, 16, 16);
    const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0x1f4a8f, roughness: 0.35 }), N);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.015, 8, 120), new THREE.MeshBasicMaterial({ color: 0x93b0de, transparent: true, opacity: 0.8 }));
    const rig = new THREE.Group();
    rig.add(mesh, ring);
    scene.add(rig);

    const L = layouts();
    const m = new THREE.Matrix4();
    const v = new THREE.Vector3();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    let p = reduce ? 0.5 : 0;

    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = camera.aspect < 0.9 ? 21 : 15;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    const clock = new THREE.Clock();
    let raf = 0;
    let visible = true;
    const frame = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const target = reduce ? 0.5 : sceneProgress.story;
      p += (target - p) * Math.min(1, dt * 5);
      const seg = Math.min(1.999, p * 2);
      const i0 = Math.floor(seg);
      const f = seg - i0;
      const e = f * f * (3 - 2 * f);
      for (let i = 0; i < N; i++) {
        v.lerpVectors(L[i0][i], L[i0 + 1][i], e);
        const sc = 0.8 + 0.5 * Math.abs(Math.sin(i * 0.5));
        mesh.setMatrixAt(i, m.compose(v, q, s.setScalar(sc)));
      }
      mesh.instanceMatrix.needsUpdate = true;
      rig.rotation.y = clock.elapsedTime * 0.2 + p * Math.PI * 2;
      rig.rotation.x = -0.15 + (p > 0.5 ? (p - 0.5) * 0.9 : 0);
      ring.rotation.x = Math.PI / 2 + p * 1.4;
      ring.rotation.z = clock.elapsedTime * 0.15;
      renderer.render(scene, camera);
      raf = !reduce && visible && !document.hidden ? requestAnimationFrame(frame) : 0;
    };
    const start = () => {
      if (!raf) {
        clock.getDelta();
        raf = requestAnimationFrame(frame);
      }
    };
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) start();
    });
    io.observe(mount);
    const onVis = () => {
      if (!document.hidden) start();
    };
    document.addEventListener('visibilitychange', onVis);
    if (reduce) frame();
    else start();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      geo.dispose();
      (mesh.material as THREE.Material).dispose();
      ring.geometry.dispose();
      (ring.material as THREE.Material).dispose();
      mesh.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={ref} aria-hidden className="absolute inset-0" />;
}
