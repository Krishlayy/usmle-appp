'use client';

import { useEffect, useRef } from 'react';

const SIMPLEX = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const VERTEX = /* glsl */ `
uniform float uTime; uniform float uSize; uniform float uPixelRatio;
attribute float aSeed;
varying float vAlpha; varying float vTone;
${SIMPLEX}
void main(){
  vec3 n = normalize(position);
  float t = uTime * 0.14;
  float d = snoise(n * 1.3 + t) * 0.075 + snoise(n * 3.6 - t * 1.4) * 0.018;
  vec4 mv = modelViewMatrix * vec4(n * (1.55 + d), 1.0);
  gl_Position = projectionMatrix * mv;
  float facing = dot(normalize(normalMatrix * n), vec3(0.0, 0.0, 1.0));
  vAlpha = mix(0.3, 1.0, smoothstep(-0.55, 0.85, facing));
  vTone = clamp(d * 6.0 + 0.55, 0.0, 1.0);
  gl_PointSize = uSize * uPixelRatio * (0.55 + aSeed * 0.9) * (6.0 / -mv.z);
}`;

const FRAGMENT = /* glsl */ `
uniform vec3 uColA; uniform vec3 uColB; uniform float uOpacity;
varying float vAlpha; varying float vTone;
void main(){
  float r = length(gl_PointCoord - 0.5);
  float a = pow(smoothstep(0.5, 0.0, r), 1.7);
  gl_FragColor = vec4(mix(uColA, uColB, vTone), a * vAlpha * uOpacity);
}`;

/**
 * Ambient WebGL scene: a slowly breathing point-cloud "cell" with two orbit rings.
 * Lazy-loads three, pauses when off-screen or the tab is hidden, renders a single still
 * frame under prefers-reduced-motion, and fully disposes on unmount. Decorative only.
 */
export function HeroScene({
  className = '',
  points = 16000,
  offsetRight = true,
}: {
  className?: string;
  points?: number;
  /** Sit right of centre on wide screens so copy can occupy the left. */
  offsetRight?: boolean;
}) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let disposed = false;
    let teardown = () => {};

    (async () => {
      const THREE = await import('three');
      if (disposed) return;

      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      } catch {
        return; // No WebGL: the CSS backdrop stands alone.
      }
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
      renderer.setPixelRatio(pixelRatio);
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.style.display = 'block';
      mount.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
      camera.position.z = 6;
      const group = new THREE.Group();
      scene.add(group);

      // Fibonacci-sphere point cloud
      const positions = new Float32Array(points * 3);
      const seeds = new Float32Array(points);
      const golden = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < points; i++) {
        const y = 1 - (i / (points - 1)) * 2;
        const rad = Math.sqrt(1 - y * y);
        const th = golden * i;
        positions.set([Math.cos(th) * rad, y, Math.sin(th) * rad], i * 3);
        seeds[i] = Math.random();
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
      const material = new THREE.ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uSize: { value: 2.8 },
          uPixelRatio: { value: pixelRatio },
          uOpacity: { value: 0 },
          uColA: { value: new THREE.Color('#2a819b') },
          uColB: { value: new THREE.Color('#d6eef5') },
        },
      });
      group.add(new THREE.Points(geometry, material));

      // Orbit rings
      const ringMat = new THREE.LineBasicMaterial({ color: 0x7fc0d4, transparent: true, opacity: 0, depthWrite: false });
      const ringGeos: InstanceType<typeof THREE.BufferGeometry>[] = [];
      const rings = [2.2, 2.6].map((radius, i) => {
        const pts: InstanceType<typeof THREE.Vector3>[] = [];
        for (let s = 0; s <= 256; s++) {
          const a = (s / 256) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
        }
        const g = new THREE.BufferGeometry().setFromPoints(pts);
        ringGeos.push(g);
        const line = new THREE.Line(g, ringMat);
        line.rotation.set(1.15 + i * 0.35, 0, 0.4 - i * 0.9);
        group.add(line);
        return line;
      });

      // Layout
      let baseScale = 1;
      let dim = 1;
      const resize = () => {
        const w = mount.clientWidth || 1;
        const h = mount.clientHeight || 1;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        const wide = offsetRight && w / h > 1.15;
        group.position.set(wide ? 1.5 : 0.9, wide ? 0 : 1.5, 0);
        baseScale = wide ? 0.92 : Math.min(0.75, (w / h) * 0.9);
        dim = wide ? 1 : 0.55;
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(mount);

      // Input
      const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
      const onPointer = (e: PointerEvent) => {
        pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
        pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
      };
      if (!reduceMotion) window.addEventListener('pointermove', onPointer, { passive: true });

      // Loop
      const clock = { start: performance.now(), last: performance.now(), t: 0 };
      let raf = 0;
      let visible = true;
      const frame = (now: number) => {
        const dt = Math.min((now - clock.last) / 1000, 0.05);
        clock.last = now;
        clock.t += dt;
        const intro = reduceMotion ? 1 : 1 - Math.pow(1 - Math.min(1, (now - clock.start) / 2200), 3);
        const scroll = Math.min(1, window.scrollY / Math.max(window.innerHeight, 1));

        pointer.x += (pointer.tx - pointer.x) * 0.045;
        pointer.y += (pointer.ty - pointer.y) * 0.045;

        material.uniforms.uTime.value = reduceMotion ? 2 : clock.t;
        material.uniforms.uOpacity.value = intro * dim * (1 - scroll * 0.7);
        ringMat.opacity = intro * dim * 0.13 * (1 - scroll);
        const s = baseScale * (0.9 + 0.1 * intro) * (1 - scroll * 0.2);
        group.scale.setScalar(s);
        group.rotation.y = reduceMotion ? 0.6 : clock.t * 0.06 + pointer.x * 0.3;
        group.rotation.x = pointer.y * 0.14 + scroll * 0.25;
        rings.forEach((r, i) => (r.rotation.y = clock.t * (0.05 + i * 0.03)));

        renderer.render(scene, camera);
        if (!reduceMotion && visible && !document.hidden) raf = requestAnimationFrame(frame);
        else raf = 0;
      };
      const start = () => {
        if (!raf && !reduceMotion) {
          clock.last = performance.now();
          raf = requestAnimationFrame(frame);
        }
      };
      frame(performance.now());

      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
      });
      io.observe(mount);
      const onVisibility = () => !document.hidden && start();
      document.addEventListener('visibilitychange', onVisibility);

      teardown = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        window.removeEventListener('pointermove', onPointer);
        document.removeEventListener('visibilitychange', onVisibility);
        geometry.dispose();
        ringGeos.forEach((g) => g.dispose());
        material.dispose();
        ringMat.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      };
      if (disposed) teardown();
    })();

    return () => {
      disposed = true;
      teardown();
    };
  }, [points, offsetRight]);

  return <div ref={mountRef} aria-hidden="true" className={className} />;
}
