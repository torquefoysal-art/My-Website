import * as THREE from "three";

// Sparks in front of the landscape, with perspective and a little camera drift.
export function startAtmosphere(canvas: HTMLCanvasElement) {
  const hero = canvas.parentElement!;
  const view = canvas.getContext("webgl2", { alpha: true, powerPreference: "low-power" });
  if (!view) return;
  const renderer = new THREE.WebGLRenderer({ canvas, context: view, alpha: true });
  const camera = new THREE.PerspectiveCamera(47, 1, 0.1, 35);
  const scene = new THREE.Scene();
  const geometry = new THREE.BufferGeometry();
  const count = 380;
  const points = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    points[i * 3] = (Math.random() - 0.48) * 32;
    points[i * 3 + 1] = (Math.random() - 0.5) * 16;
    points[i * 3 + 2] = -4 - Math.random() * 16;
    seeds[i] = Math.random();
  }
  geometry.setAttribute("position", new THREE.BufferAttribute(points, 3));
  geometry.setAttribute("seed", new THREE.BufferAttribute(seeds, 1));
  const material = new THREE.ShaderMaterial({
    uniforms: { elapsed: { value: 0 }, dpi: { value: 1 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute float seed;
      uniform float elapsed, dpi;
      varying float intensity;
      void main() {
        vec3 p = position;
        float t = elapsed * (0.25 + seed * 0.5);
        p.x = mod(p.x + 16. + t * .45, 32.) - 16.;
        p.y = mod(p.y + 8. + t * .23, 16.) - 8. + sin(t + seed * 17.)*.12;
        vec4 pos = modelViewMatrix * vec4(p,1.);
        gl_Position = projectionMatrix * pos;
        gl_PointSize = max(1.5, dpi * (21. + 22. * seed) / -pos.z);
        intensity = (.38 + .33 * sin(t * 2.1 + seed * 38.)) * smoothstep(-.9, .2, gl_Position.x / gl_Position.w);
      }
    `,
    fragmentShader: `
      varying float intensity;
      void main() {
        vec2 xy = gl_PointCoord - vec2(.5);
        xy.y = (xy.y + xy.x * .45) * 1.8;
        float strength = 1. - smoothstep(.06,.5,length(xy));
        gl_FragColor = vec4(1.,.35,.085, strength * intensity);
      }
    `,
  });
  const sparks = new THREE.Points(geometry, material);
  sparks.frustumCulled = false;
  scene.add(sparks);

  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    const dpi = Math.min(window.devicePixelRatio, 1.5);
    renderer.setPixelRatio(dpi);
    renderer.setSize(width, height, false);
    material.uniforms.dpi.value = dpi;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  const target = new THREE.Vector2();
  const offset = new THREE.Vector2();
  function move(e: PointerEvent) {
    if (e.pointerType !== "mouse") return;
    target.set(e.clientX / window.innerWidth - .5, e.clientY / window.innerHeight - .5);
  }
  function leave() { target.set(0, 0); }
  function frame(now: number) {
    offset.lerp(target, .055);
    const travel = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / hero.offsetHeight));
    camera.position.set(offset.x * 1.4, -offset.y - travel * 4, -travel * 3);
    material.uniforms.elapsed.value = now * .001;
    renderer.render(scene, camera);
    hero.style.setProperty("--dx", `${offset.x * -17}px`);
    hero.style.setProperty("--dy", `${offset.y * -10 + travel * 75}px`);
  }
  const size = new ResizeObserver(resize);
  size.observe(canvas);
  const visible = new IntersectionObserver(([entry]) => {
    renderer.setAnimationLoop(entry.isIntersecting ? frame : null);
  });
  visible.observe(hero);
  hero.addEventListener("pointermove", move);
  hero.addEventListener("pointerleave", leave);
  return () => {
    visible.disconnect();
    size.disconnect();
    hero.removeEventListener("pointermove", move);
    hero.removeEventListener("pointerleave", leave);
    renderer.setAnimationLoop(null);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    hero.style.removeProperty("--dx");
    hero.style.removeProperty("--dy");
  };
}
