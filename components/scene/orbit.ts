import * as THREE from "three";
import { ParametricGeometry } from "three/addons/geometries/ParametricGeometry.js";

const tau = Math.PI * 2;

// A closed ribbon with a half-twist. The changing depth lets the inner edge
// pass in and out of view as the camera travels around it.
function surface(u: number, v: number, target: THREE.Vector3) {
  const a = u * tau;
  const b = v * tau;
  const twist = a * 1.5 + .45;
  const x = .63 * Math.cos(b);
  const y = .32 * Math.sin(b);
  const r = 1.05 + x * Math.cos(twist) - y * Math.sin(twist);
  target.set(
    r * Math.cos(a) * 1.04,
    r * Math.sin(a),
    .55 * Math.sin(2 * a + .6) + x * Math.sin(twist) + y * Math.cos(twist),
  );
}

// Use view-space studio reflections so the ridges retain crisp highlights
// on small screens without a multi-pass transmission or bloom renderer.
const vertexShader = `
varying vec3 n;
varying vec3 p;
varying vec2 st;
void main() {
  st = uv;
  n = normalize(normalMatrix * normal);
  p = (modelViewMatrix * vec4(position,1.)).xyz;
  gl_Position = projectionMatrix * vec4(p,1.);
}`;

const fragmentShader = `
varying vec3 n;
varying vec3 p;
varying vec2 st;
uniform bool gold;
float lobe(float a, float b, float softness) {
  return 1. - smoothstep(0.,softness,abs(a-b));
}
void main(){
  vec3 normal = normalize(n);
  vec3 eye = normalize(-p);
  if(dot(normal,eye)<0.) normal *= -1.;
  float groove = st.y * 86.;
  float fade = 1. - smoothstep(.2, .68, fwidth(groove));
  float bevel = sin(6.283185 * groove) * fade;
  if(!gold){
    vec3 d = normalize(dFdx(p)*dFdy(st.x)-dFdy(p)*dFdx(st.x));
    normal = normalize(normal + d * bevel * .119);
  }
  float fresnel = pow(1.-abs(dot(eye, normal)), 3.);
  vec3 ray = reflect(-eye,normal);
  float h = ray.y * .86 + ray.x * .37 + ray.z * .12;
  float t = ray.x * .71 - ray.y * .28 + ray.z * .62;
  vec3 col;
  if(gold){
    col = mix(vec3(.43,.21,.045),vec3(1.,.83,.44),smoothstep(-.45,.58,h));
    col += vec3(.56,.52,.44) * (lobe(t,.33,.24)+lobe(h,-.68,.22)+lobe(h,.48,.18));
    col *= 1.-.64*lobe(h,-.07,.095);
    col = mix(col,vec3(1.,.87,.6), fresnel * .8);
  }else{
    float top = smoothstep(-.76,.96,h);
    col = mix(vec3(.012,.028,.2), vec3(.07,.29,1.),top);
    col += vec3(.0,.09,.34) * lobe(t,-.6,.75);
    col *= 1.-.48*lobe(h,-.16,.15);
    col += vec3(.016,.08,.28) * lobe(t,.33,.65);
    col += vec3(.42,.53,.67) * lobe(h,.645,.225) * (.55 + .45*ray.z);
    col += vec3(.58,.69,.82) * lobe(t,-.67,.124) * smoothstep(-.72,.7,h);
    col += vec3(.35,.48,.74) * (lobe(h,-.48,.039)+.45*lobe(h,.25,.027));
    col += vec3(.32,.44,.86) * pow(max(0.,bevel),6.) * (.55+.3*h);
    col = mix(col,vec3(.39,.64,1.), fresnel * .8);
    col += vec3(.64,.75,.92) * pow(fresnel,4.);
    col *= .81 + .19 * smoothstep(-.96,.8,p.z+6.);
  }
  gl_FragColor = vec4(col,1.);
}`;

export function mountOrbit(canvas: HTMLCanvasElement) {
  const view = canvas.getContext("webgl2", {alpha:true, antialias:true});
  if (!view) return;
  const renderer = new THREE.WebGLRenderer({canvas, context:view, alpha:true, antialias:true});
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38,1,.1,20);
  camera.position.z = 6;
  const material = (gold: boolean) => new THREE.ShaderMaterial({
    vertexShader,fragmentShader,uniforms:{gold:{value:gold}},side:THREE.DoubleSide,
  });
  const blue = material(false);
  const brass = material(true);
  const ribbon = new THREE.Mesh(new ParametricGeometry(surface, 300, 88), blue);
  const model = new THREE.Group();
  model.add(ribbon);
  const orbit = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.99,.012,12,240),brass);
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(.156,56,32),brass);
  const satellite = new THREE.Mesh(new THREE.SphereGeometry(.075,32,24),brass);
  orbit.add(ring, sphere, satellite);
  model.add(orbit);
  scene.add(model);

  const hero = canvas.closest("section")!;
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = new THREE.Vector2(), target = new THREE.Vector2();
  let playing = false, frame = 0, last = 0, time = 0, spin = 0;
  let drag: {id:number; x:number} | undefined;
  function size(){
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.85));
    renderer.setSize(width,height,false);
    camera.aspect = width/height;
    camera.updateProjectionMatrix();
    requestDraw();
  }
  function requestDraw() {
    if (!frame && playing) frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    const reduce = media.matches;
    const dt = Math.min((now-last)*.001,.085);
    last = now;
    if(!reduce) time += dt;
    const travel = reduce ? 0 : THREE.MathUtils.clamp(-hero.getBoundingClientRect().top / hero.offsetHeight,0,1);
    pointer.lerp(target,1-Math.exp(-dt*5));
    const x = reduce ? 0 : pointer.x;
    const y = reduce ? 0 : pointer.y;
    model.position.y = .015 + Math.sin(time*.72)*.046 - travel*.53;
    model.scale.setScalar(.974 + travel*.125);
    ribbon.rotation.set(.42+Math.sin(time*.25)*.18+y*.16+travel*1.4, -.5+Math.sin(time*.36)*.21+x*.35+travel*2.7+spin, .27+time*.055+travel*.77);
    orbit.rotation.set(1.2+Math.cos(time*.3)*.065+y*.11, .15+travel*1.3+x*.08, -.2, "ZXY");
    orbit.rotation.z = .54+Math.sin(time*.25)*.07+travel;
    const phase = 2.8 + time*.21 + travel*2;
    sphere.position.set(1.99*Math.cos(phase),1.99*Math.sin(phase),0);
    satellite.position.set(1.99*Math.cos(phase+3.31),1.99*Math.sin(phase+3.31),0);
    renderer.render(scene,camera);
    if (!canvas.dataset.ready) canvas.dataset.ready="true";
    if(!reduce) requestDraw();
  }
  function move(e: PointerEvent) {
    if (drag?.id === e.pointerId) {
      spin += (e.clientX - drag.x)*.013;
      drag.x = e.clientX;
      requestDraw();
    } else if (e.pointerType === "mouse") {
      target.set(e.clientX / innerWidth - .5,e.clientY / innerHeight - .5);
    }
  }
  function start(e: PointerEvent) {
    if (e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = {id:e.pointerId,x:e.clientX};
  }
  function release(){drag=undefined;}
  const resize = new ResizeObserver(size);
  const visible = new IntersectionObserver(([e]) => {
    playing = e.isIntersecting;
    requestDraw();
  });
  resize.observe(canvas);
  visible.observe(canvas);
  canvas.addEventListener("pointerdown",start);
  canvas.addEventListener("lostpointercapture",release);
  hero.addEventListener("pointermove",move);
  media.addEventListener("change",requestDraw);
  return () => {
    playing = false;
    cancelAnimationFrame(frame);
    hero.removeEventListener("pointermove",move);
    canvas.removeEventListener("pointerdown",start);
    canvas.removeEventListener("lostpointercapture",release);
    media.removeEventListener("change",requestDraw);
    resize.disconnect();
    visible.disconnect();
    for (const mesh of [ring,sphere,ribbon,satellite]) mesh.geometry.dispose();
    brass.dispose();
    blue.dispose();
    renderer.dispose();
  };
}
