import * as THREE from "three";

// Two, three and five-fold harmonics shape one continuous, twisting glass tube.
// Blending the coefficients keeps its seam closed even on rapid selections.
const forms = [
  [0.08, 0.84, 0.00, 0.45, -0.1],
  [0.88, 0.00, 0.00, 0.18, 0.35],
  [0.00, 0.00, 0.00, 0.78, 0.03],
  [0.08, 0.00, 0.76, 0.36, -0.28],
  [0.56, 0.40, 0.00, 0.86, -0.55],
  [0.00, 0.32, 0.38, 0.02, 0.21],
];

const vertexShader = /* glsl */ `
  uniform vec4 form;
  varying vec3 eye, normalV, tangentV;
  varying vec2 tex;
  const float TAU=6.2831853;

  vec3 surface(vec2 v) {
    float a = v.x * TAU;
    float b = v.y * TAU;
    vec3 f = a * vec3(2., 3., 5.);
    float swell = dot(sin(f), form.xyz);
    float wave = dot(cos(f), form.xyz);
    float turn = a * 1.5 + 0.66 * wave;
    float wide = (0.54 + 0.13 * swell) * cos(b);
    float slim = (0.12 + 0.40 * form.w) * sin(b);
    float r = 0.99 - 0.23 * swell + wide * cos(turn) - slim * sin(turn);
    float z = 0.50 * wave + wide * sin(turn) + slim * cos(turn);
    return vec3(r * cos(a), r * sin(a), z);
  }
  void main() {
    vec3 p = surface(uv);
    vec3 t = surface(uv + vec2(.00025,0.)) - p;
    vec3 b = surface(uv + vec2(0.,.00025)) - p;
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    eye = -mv.xyz;
    normalV = normalMatrix * normalize(cross(t,b));
    tangentV = normalMatrix * normalize(b);
    tex = uv;
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 eye, normalV, tangentV;
  varying vec2 tex;
  float band(float d, float w){ return 1. - smoothstep(0., w, abs(d)); }
  void main() {
    vec3 V = normalize(eye);
    vec3 N = normalize(normalV);
    vec3 T = normalize(tangentV);
    // Polished longitudinal grooves catch broad light and fine glints separately.
    float u = tex.y * 62.;
    float detail = 1. - smoothstep(.22, .8, fwidth(u));
    float ridge = sin(u * 6.2831853);
    vec3 H = normalize(N + .19 * T * ridge * detail);
    vec3 R = reflect(-V,H);
    vec3 S = reflect(-V,N);
    float edge = pow(1. - abs(dot(N,V)), 3.);
    float glint = band(R.y - .29*R.x - .48, .21)
                + band(R.y + .7, .085) * .74
                + band(R.x - .12, .055) * .38;
    float halo = band(S.y - .29*S.x - .52, .66);
    float key = .5 + .5 * dot(N, vec3(-.6,.8,.0));
    float groove = .5 + .5 * cos(u * 6.2831853);
    float depth = clamp(1.79 - eye.z * .155, .32, 1.);
    vec3 col = vec3(.008,.042,.19)
             + vec3(.005,.14,.72) * (halo + key*.48)
             + vec3(.00,.19,.58) * pow(.5+.5*S.x, 3.);
    col *= .38 + .62 * key;
    col *= 1. - detail * .66 * groove;
    col += vec3(.22,.50,1.) * detail * pow(1.-groove, 5.) * (.24 + .6*halo);
    col += mix(vec3(.06,.28,1.), vec3(.98,1.,1.), pow(glint*.58,2.)) * glint;
    col += vec3(.78,.94,1.) * pow(glint * .91, 6.);
    col = mix(col, vec3(.65,.88,1.), edge*.91);
    gl_FragColor = vec4(col * depth, 1.);
  }
`;

export function createSculpture(canvas: HTMLCanvasElement, index: number) {
  const context = canvas.getContext("webgl2", { alpha:true, antialias:true });
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({canvas, context, alpha:true, antialias:true});
  renderer.setPixelRatio(Math.min(1.8, window.devicePixelRatio));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 25);
  const form = new THREE.Vector4().fromArray(forms[index]);
  const geometry = new THREE.PlaneGeometry(1,1,240,84);
  const material = new THREE.ShaderMaterial({vertexShader, fragmentShader, uniforms:{form:{value:form}}, side:THREE.DoubleSide});
  const sculpture = new THREE.Mesh(geometry,material);
  sculpture.frustumCulled = false;
  scene.add(sculpture);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const target = form.clone();
  const cursor = new THREE.Vector2();
  const pointer = cursor.clone();
  let phase = forms[index][4];
  let angle = phase;
  let frame = 0;
  let last = 0;
  let time = 0;
  let visible = false;
  let scroll = 0;

  function tilt() {
    if (motion.matches) {
      scroll = 0;
    } else if (visible) {
      const box = canvas.getBoundingClientRect();
      scroll = (box.top + box.height / 2) / innerHeight - .5;
    }
  }

  function schedule() {
    if (visible && !frame) frame = requestAnimationFrame(render);
  }

  function render(now:number) {
    frame = 0;
    const still = motion.matches;
    const dt = Math.min((now-last)/1000, .08);
    last = now;
    time = still ? 0 : time + dt;
    const progress = still ? 1 : 1 - Math.exp(-dt * 6);
    form.lerp(target, progress);
    pointer.lerp(cursor, progress);
    angle += (phase - angle) * progress;
    sculpture.rotation.set(
      -.3 + .16 * Math.sin(time*.53) + .45*scroll + (still ? 0 : pointer.y*.28),
      angle + .35 + .18 * Math.cos(time*.29) + (still ? 0 : pointer.x*.35),
      -.18 + .17*time + angle*.86 - .62*scroll,
    );
    renderer.render(scene,camera);
    if (!canvas.dataset.ready) canvas.dataset.ready = "true";
    if (!still) schedule();
  }

  function resize() {
    const {clientWidth:w, clientHeight:h} = canvas;
    if (!w || !h) return;
    renderer.setSize(w,h,false);
    camera.aspect = w/h;
    camera.position.z = 6.88 / Math.min(1,camera.aspect);
    camera.updateProjectionMatrix();
    tilt();
    schedule();
  }

  function move(event: PointerEvent) {
    const box = canvas.getBoundingClientRect();
    cursor.set(2*(event.clientX-box.left)/box.width-1,2*(event.clientY-box.top)/box.height-1);
  }
  const reset = () => cursor.set(0,0);
  const size = new ResizeObserver(resize);
  const visibility = new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting;
    tilt();
    if (visible) schedule();
  });
  size.observe(canvas);
  visibility.observe(canvas);
  resize();
  canvas.addEventListener("pointermove",move);
  canvas.addEventListener("pointerleave",reset);
  window.addEventListener("scroll",tilt,{ passive:true });
  motion.addEventListener("change",tilt);
  motion.addEventListener("change",schedule);
  return {
    select(i:number) {
      target.fromArray(forms[i]);
      phase = forms[i][4];
      schedule();
    },
    dispose() {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      size.disconnect();
      canvas.removeEventListener("pointermove",move);
      canvas.removeEventListener("pointerleave",reset);
      window.removeEventListener("scroll",tilt);
      motion.removeEventListener("change",tilt);
      motion.removeEventListener("change",schedule);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      delete canvas.dataset.ready;
    },
  };
}
