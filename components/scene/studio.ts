import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createMotorcycle } from "./motorcycle";

export function createStudio(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true, alpha: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(25, 1, .1, 50);
  const room = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const reflection = pmrem.fromScene(room, .04);
  room.dispose();
  pmrem.dispose();
  scene.environment = reflection.texture;
  scene.environmentIntensity = 0.8;
  const key = new THREE.DirectionalLight(0xfff8f5, 2.8);
  key.position.set(-3, 5, 4);
  const rim = new THREE.DirectionalLight(0x7193ff, 4.2);
  rim.position.set(1, 2, -2);
  scene.add(key, rim);
  const bike = createMotorcycle();
  scene.add(bike);

  // Soft pool of shadow underneath the tires, anchored to the bike as it turns.
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 2.4), new THREE.ShaderMaterial({
    vertexShader: `
      varying vec2 point;
      void main(){ point = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }
    `,
    fragmentShader: `
      varying vec2 point;
      void main() {
        vec2 p = abs(point - .5);
        float wheel = length((p - vec2(.273,0.)) * vec2(2., 3.));
        float alpha = .8 * (1. - smoothstep(.22,.5,length(p))) + 1. - smoothstep(.01,.22,wheel);
        gl_FragColor = vec4(.0,.0,.0,min(alpha,.96));
      }
    `,
    depthWrite: false,
    transparent: true,
  }));
  shadow.rotation.x = -Math.PI / 2;
  bike.add(shadow);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const front = bike.getObjectByName("front-wheel")!;
  const rear = bike.getObjectByName("rear-wheel")!;
  const lacquer = bike.children.find(part => part instanceof THREE.Mesh && part.material.name === "paint") as THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>;
  let angle = 0;
  let goal = angle;
  let pitch = .18;
  let zoom = 1;
  let targetZoom = 1;
  let distance = 8;
  let drag: { x: number; y: number; id: number } | null = null;
  let route = .5;
  let followRoute = true;
  let visible = false;
  let frameId = 0;
  let last = 0;

  function requestDraw() {
    if (visible && !frameId) frameId = requestAnimationFrame(draw);
  }

  function draw(now: number) {
    frameId = 0;
    const dt = Math.min((now - last) * .001, .2);
    last = now;
    // Map the actual distance through the viewport to a reversible tracking shot.
    const rect = canvas.getBoundingClientRect();
    const next = motion.matches ? .5 : THREE.MathUtils.clamp(
      (innerHeight - rect.top) / (innerHeight + rect.height), 0, 1
    );
    const glide = motion.matches ? 1 : 1 - Math.exp(-dt * 10);
    route += (next - route) * glide;
    const t = route - .5;
    const travel = 6 * t;
    const entry = Math.max(0, -t);
    const exit = Math.max(0, t - .08);
    bike.position.x = 8.5 * entry * entry - 8.5 * exit * exit;
    front.rotation.z = travel / .595;
    rear.rotation.z = travel / .645;
    if (followRoute) goal = -.48 + 2.34 * t;

    const follow = motion.matches || drag ? 1 : 1 - Math.exp(-dt * 12);
    angle += (goal - angle) * follow;
    zoom += (targetZoom - zoom) * follow;
    const radius = (distance + 4.2 * t * t) / zoom;
    camera.position.set(0, 1 + Math.sin(pitch) * radius, Math.cos(pitch) * radius);
    camera.lookAt(0, 1, 0);
    bike.rotation.y = -angle;
    renderer.render(scene, camera);
    if (Math.abs(next - route) + Math.abs(goal - angle) + Math.abs(targetZoom - zoom) > .0005) requestDraw();
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    distance = Math.max(6.8, 10.45 / camera.aspect);
    requestDraw();
  }
  function down(e: PointerEvent) {
    if (drag || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    followRoute = false;
    goal = angle;
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
  }
  function move(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.id) return;
    goal -= (e.clientX - drag.x) * 6 / canvas.clientWidth;
    pitch = THREE.MathUtils.clamp(pitch + (e.clientY - drag.y) * .003, .06, .62);
    drag.x = e.clientX;
    drag.y = e.clientY;
    requestDraw();
  }
  function release() { drag = null; }
  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(canvas);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) followRoute = true;
    if (visible) requestDraw();
  });
  observer.observe(canvas);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("lostpointercapture", release);
  motion.addEventListener("change", requestDraw);
  window.addEventListener("scroll", requestDraw, {passive:true});

  return {
    turn(direction: number) {
      followRoute = false;
      goal += direction * Math.PI / 4;
      requestDraw();
    },
    zoom(close: boolean) {
      targetZoom = close ? 1.42 : 1;
      requestDraw();
    },
    paint(color: string) {
      lacquer.material.color.set(color);
      lacquer.material.metalness = color === "#f7f4ea" ? .38 : .78;
      requestDraw();
    },
    dispose() {
      cancelAnimationFrame(frameId);
      sizeObserver.disconnect();
      observer.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("lostpointercapture", release);
      motion.removeEventListener("change", requestDraw);
      window.removeEventListener("scroll", requestDraw);
      bike.traverse(part => {
        if (part instanceof THREE.Mesh) {
          part.geometry.dispose();
          part.material.dispose();
        }
      });
      reflection.dispose();
      renderer.dispose();
    },
  };
}
