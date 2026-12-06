'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const NAVY = 0x153562;
const NAVY_DEEP = 0x091a34;
const SKY = 0xd2aa57; // champagne gold
const LINE = 0xd9c9a0;

/**
 * Hero scene: a slowly turning double helix of knowledge nodes with orbiting geometric elements.
 * Midnight and champagne gold on a transparent canvas, so the page's ground and dot grid show through.
 * Pointer parallax, paused off screen and in background tabs, a single still frame under reduced motion.
 */
export function HeroScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return; // no WebGL: the CSS backdrop remains
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0, 17.5);

    scene.add(new THREE.AmbientLight(0xffffff, 1.05));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(5, 8, 9);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xe0c378, 0.9);
    rim.position.set(-7, -3, -4);
    scene.add(rim);

    const rig = new THREE.Group();
    scene.add(rig);

    // ---- double helix ----
    const STEPS = 40;
    const RADIUS = 1.55;
    const TWIST = 0.44;
    const RISE = 0.34;
    const helix = new THREE.Group();
    rig.add(helix);

    const nodeGeo = new THREE.SphereGeometry(0.13, 20, 20);
    const strandA = new THREE.InstancedMesh(nodeGeo, new THREE.MeshStandardMaterial({ color: NAVY, roughness: 0.32, metalness: 0.1 }), STEPS);
    const strandB = new THREE.InstancedMesh(nodeGeo, new THREE.MeshStandardMaterial({ color: SKY, roughness: 0.35, metalness: 0.05 }), STEPS);
    const m = new THREE.Matrix4();
    const pa: THREE.Vector3[] = [];
    const pb: THREE.Vector3[] = [];
    for (let i = 0; i < STEPS; i++) {
      const a = i * TWIST;
      const y = (i - STEPS / 2) * RISE;
      const A = new THREE.Vector3(Math.cos(a) * RADIUS, y, Math.sin(a) * RADIUS);
      const B = new THREE.Vector3(Math.cos(a + Math.PI) * RADIUS, y, Math.sin(a + Math.PI) * RADIUS);
      pa.push(A);
      pb.push(B);
      const s = 0.8 + 0.5 * Math.abs(Math.sin(i * 0.5));
      strandA.setMatrixAt(i, m.compose(A, new THREE.Quaternion(), new THREE.Vector3(s, s, s)));
      strandB.setMatrixAt(i, m.compose(B, new THREE.Quaternion(), new THREE.Vector3(s, s, s)));
    }
    helix.add(strandA, strandB);

    const lineMat = new THREE.LineBasicMaterial({ color: LINE, transparent: true, opacity: 0.9 });
    helix.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pa), lineMat));
    helix.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pb), lineMat));
    const rungs: THREE.Vector3[] = [];
    for (let i = 0; i < STEPS; i += 2) rungs.push(pa[i], pb[i]);
    helix.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(rungs), new THREE.LineBasicMaterial({ color: LINE, transparent: true, opacity: 0.55 })));

    // ---- orbiting elements ----
    type Drifter = { mesh: THREE.Object3D; speed: number; phase: number; radius: number; height: number; spin: THREE.Vector3 };
    const drifters: Drifter[] = [];
    const solid = (c: number) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.4, metalness: 0.08 });
    const wire = (c: number) => new THREE.MeshBasicMaterial({ color: c, wireframe: true, transparent: true, opacity: 0.75 });
    const makers: (() => THREE.Object3D)[] = [
      () => new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), wire(NAVY)),
      () => new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.06, 14, 40), solid(NAVY)),
      () => new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), solid(SKY)),
      () => new THREE.Mesh(new THREE.TetrahedronGeometry(0.36, 0), wire(NAVY_DEEP)),
      () => new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 24), solid(NAVY_DEEP)),
      () => new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.012, 8, 64), new THREE.MeshBasicMaterial({ color: NAVY, transparent: true, opacity: 0.8 })),
    ];
    const COUNT = 16;
    for (let i = 0; i < COUNT; i++) {
      const mesh = makers[i % makers.length]();
      const d: Drifter = {
        mesh,
        speed: 0.12 + (i % 5) * 0.045,
        phase: (i / COUNT) * Math.PI * 2,
        radius: 3.1 + (i % 4) * 0.75,
        height: ((i * 37) % 100) / 100 * 9 - 4.5,
        spin: new THREE.Vector3(0.2 + (i % 3) * 0.15, 0.3 + (i % 4) * 0.1, 0.1),
      };
      drifters.push(d);
      rig.add(mesh);
    }

    // ---- sizing: the rig sits to the right on wide screens, centred and softer on narrow ones ----
    let width = 1;
    let height = 1;
    let wide = true;
    let baseX = 0;
    let baseScale = 1;
    let scrollP = 0;
    const onScroll = () => {
      scrollP = Math.min(1, Math.max(0, window.scrollY / Math.max(1, mount.clientHeight)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    const resize = () => {
      width = mount.clientWidth || 1;
      height = mount.clientHeight || 1;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      wide = width / height > 1.1;
      const halfW = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z * camera.aspect;
      baseX = wide ? halfW * 0.46 : 0;
      baseScale = wide ? 1.3 : 0.9;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    // ---- pointer parallax ----
    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    // ---- loop ----
    const clock = new THREE.Clock();
    let raf = 0;
    let visible = true;
    let intro = reduce ? 1 : 0;
    const frame = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      intro = Math.min(1, intro + dt / 1.6);
      const ease = 1 - Math.pow(1 - intro, 3);
      pointer.x += (target.x - pointer.x) * 0.05;
      pointer.y += (target.y - pointer.y) * 0.05;

      // Scrolling out of the hero spins the helix faster, lifts it away and pulls the camera in.
      helix.rotation.y = t * 0.28 + scrollP * Math.PI * 1.5;
      rig.position.set(baseX - scrollP * 2.2, scrollP * 3.2, scrollP * 2);
      rig.rotation.z = 0.32 + pointer.x * 0.05;
      rig.rotation.x = -0.12 + pointer.y * 0.08;
      rig.scale.setScalar(baseScale * (0.55 + 0.45 * ease) * (1 - scrollP * 0.25));
      mount.style.opacity = String(ease * (wide ? 1 : 0.4) * (1 - scrollP * 0.8));

      for (const d of drifters) {
        const a = t * d.speed + d.phase;
        d.mesh.position.set(Math.cos(a) * d.radius, d.height + Math.sin(a * 1.7) * 0.35, Math.sin(a) * d.radius);
        d.mesh.rotation.x += d.spin.x * dt;
        d.mesh.rotation.y += d.spin.y * dt;
        d.mesh.rotation.z += d.spin.z * dt;
      }
      renderer.render(scene, camera);
      if (!reduce && visible && !document.hidden) raf = requestAnimationFrame(frame);
      else raf = 0;
    };
    const start = () => {
      if (!raf) {
        clock.getDelta();
        raf = requestAnimationFrame(frame);
      }
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    io.observe(mount);
    const onVisibility = () => {
      if (!document.hidden) start();
    };
    document.addEventListener('visibilitychange', onVisibility);
    if (reduce) {
      intro = 1;
      frame();
    } else {
      start();
    }

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mountRef} aria-hidden className="pointer-events-none absolute inset-0 opacity-0" />;
}
