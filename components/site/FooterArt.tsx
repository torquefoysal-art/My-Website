"use client";

import { useEffect, useRef } from "react";
import s from "./FooterArt.module.css";

// Same two cuts as the masthead. Allow extra clearance between them so the
// thick underside of the top stroke stays separate as the mark tilts.
const strokes = [
  [[12, 0], [54, 0], [46, 10], [5, 10]],
  [[13, 14], [43, 14], [35, 24], [21, 24], [11, 38], [0, 38]],
];

const vertexShader = /* glsl */ `
  varying vec3 local, eye, norm;
  varying float front;
  void main() {
    vec4 p = modelViewMatrix * vec4(position, 1.);
    local = position;
    norm = normalMatrix * normal;
    front = normal.z;
    eye = -p.xyz;
    gl_Position = projectionMatrix * p;
  }
`;

// An analytic studio light rig. The long window reflections move with the
// viewer, while the sapphire core picks up the bright edges of both caps.
const fragmentShader = /* glsl */ `
  varying vec3 local, eye, norm;
  varying float front;
  float stripe(float x, float center, float w) {
    return 1. - smoothstep(0., w, abs(x - center));
  }
  void main() {
    vec3 n = normalize(norm);
    vec3 v = normalize(eye);
    vec3 r = reflect(-v, n);
    float fresnel = pow(1. - clamp(dot(n, v), 0., 1.), 3.);
    float window = r.x * .72 + r.y + .2 * r.z;
    float angle = local.x * .79 + local.y * .55 + .13 * sin(local.x * 3. + local.y)
                + window * .61;
    vec3 ice = vec3(.63, .81, 1.);
    vec3 silver = vec3(.93, .97, 1.);
    vec3 shade = vec3(.057, .10, .18);

    // Broad satin reflections on the front, sharper across the polished cut.
    float roll = .29 + .44 * smoothstep(-.42, .14, angle) + .26 * stripe(angle, -.44, .38);
    vec3 face = mix(shade, silver, roll);
    face = mix(face, shade, .96 * stripe(angle, .36, .34));
    face += silver * (.51 * stripe(angle, .06, .2) + .21 * stripe(angle, 1.09, .45));
    face += ice * (.39 * stripe(angle, -.63, .28) + .61 * stripe(angle, -1.15, .27));
    face += vec3(.08, .24, .57) * stripe(angle, .51, .23);

    float strip = r.y + .3 * r.x + .16 * local.x;
    float spec = stripe(strip, .47, .15) + stripe(strip, -.22, .064)
               + .62 * stripe(r.x + local.y*.3, -.67, .24);
    vec3 bevel = shade + ice * (.48 + .4 * sin(strip * 10.)) + silver * spec;
    vec3 metal = mix(bevel, face, smoothstep(.94, .999, front));
    metal += .32 * silver * fresnel + .34 * silver * stripe(front, .73, .22);

    float z = local.z;
    float edge = stripe(z, .075, .066) + stripe(z, -.149, .082);
    vec3 glass = vec3(.009, .037, .21) + vec3(.035, .22, .83) *
      (.34 + edge * .64 + .47 * sin(strip*8. + z*12.));
    glass += ice * (.56 * spec + fresnel*.5 + .84 * stripe(z, -.118, .012));
    glass += vec3(.06, .32, .83) * stripe(z, .048, .014);
    float aa = clamp(fwidth(z), .001, .016);
    float core = smoothstep(-.158-aa, -.158+aa, z) * (1. - smoothstep(.083-aa,.083+aa,z));
    vec3 color = mix(metal, glass, core);
    color += .33 * silver * stripe(z, .113, .008);
    gl_FragColor = vec4(color, 1.);
  }
`;

async function loadMark(canvas: HTMLCanvasElement) {
  const [T, { mergeVertices }] = await Promise.all([
    import("three"), import("three/addons/utils/BufferGeometryUtils.js"),
  ]);
  const context = canvas.getContext("webgl2", { alpha:true, antialias:true });
  if (!context) return;
  const renderer = new T.WebGLRenderer({ canvas, context, alpha:true, antialias:true });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, .1, 20);
  const shapes = strokes.map((stroke, index) => {
    const corners = stroke.map(([x,y]) => new T.Vector2((x-27)/27, (19-y)/27 + (index ? -.104 : .104)));
    const shape = new T.Shape();
    const corner = (i: number) => corners[(i+corners.length)%corners.length];
    corners.forEach((point, i) => {
      const start = corner(i-1).clone().sub(point).setLength(.074).add(point);
      const end = corner(i+1).clone().sub(point).setLength(.074).add(point);
      if (i) shape.lineTo(start.x, start.y);
      else shape.moveTo(start.x, start.y);
      shape.quadraticCurveTo(point.x, point.y, end.x, end.y);
    });
    shape.closePath();
    return shape;
  });
  const raw = new T.ExtrudeGeometry(shapes, {
    depth:.34, bevelThickness:.034, bevelSize:.034, bevelSegments:9, curveSegments:8,
  });
  raw.translate(0, 0, -.17);
  raw.deleteAttribute("uv");
  raw.deleteAttribute("normal");
  const geometry = mergeVertices(raw);
  raw.dispose();
  geometry.computeVertexNormals();
  const material = new T.ShaderMaterial({ vertexShader, fragmentShader });
  const mark = new T.Mesh(geometry, material);
  mark.position.y = -.054;
  scene.add(mark);
  return {
    resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const ratio = Math.min(Math.max(1.5, devicePixelRatio), 2, Math.sqrt(1_400_000 / (w*h)));
      renderer.setDrawingBufferSize(w, h, ratio);
      camera.aspect = w / h;
      camera.position.z = Math.max(4.75, 4.6 / camera.aspect);
      camera.updateProjectionMatrix();
    },
    draw(x:number, y:number, time:number) {
      mark.rotation.set(-.3 + .10*y + .039*Math.sin(time*.72),
        -.39 + .19*x + .073*Math.sin(time*.56), .092 + .022*Math.sin(time*.41), "YXZ");
      renderer.render(scene, camera);
      if (!canvas.dataset.ready) canvas.dataset.ready = "true";
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      delete canvas.dataset.ready;
    },
  };
}

export function FooterArt() {
  const surface = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = surface.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let mark: Awaited<ReturnType<typeof loadMark>>;
    let dead = false, visible = false, loaded = false, needsSize = true;
    let frame = 0, last = 0, time = 0, x = 0, y = 0, tx = 0, ty = 0;
    function schedule() {
      if (visible && mark && !frame && !document.hidden) frame = requestAnimationFrame(render);
    }
    function render(now: number) {
      frame = 0;
      if (!visible || !mark) return;
      // Resizing clears the drawing buffer. Only do it in a frame that will
      // also repaint the mark, even after an off-screen orientation change.
      if (needsSize) {
        mark.resize();
        needsSize = false;
      }
      const dt = Math.min(.07, (now-last)/1000);
      last = now;
      const ease = 1 - Math.exp(-dt*5);
      x += (tx - x)*ease;
      y += (ty - y)*ease;
      time += dt;
      if (reduced.matches) mark.draw(0,0,0);
      else {
        mark.draw(x,y,time);
        schedule();
      }
    }
    function resize() { needsSize = true; schedule(); }
    function move(event: PointerEvent) {
      if (reduced.matches || event.pointerType === "touch") return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      tx = 2*(event.clientX-rect.left)/rect.width - 1;
      ty = 2*(event.clientY-rect.top)/rect.height - 1;
    }
    function reset() { tx = ty = 0; }
    function release() {
      cancelAnimationFrame(frame);
      frame = 0;
      mark?.dispose();
      mark = undefined;
    }
    const size = new ResizeObserver(resize);
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) return;
      if (loaded) return schedule();
      loaded = true;
      loadMark(canvas).then(scene => {
        if (dead) return scene?.dispose();
        mark = scene;
        resize();
      }).catch(release);
    });
    size.observe(canvas);
    viewport.observe(canvas);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", reset);
    canvas.addEventListener("webglcontextlost", release);
    reduced.addEventListener("change", schedule);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      dead = true;
      size.disconnect();
      viewport.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", reset);
      canvas.removeEventListener("webglcontextlost", release);
      reduced.removeEventListener("change", schedule);
      document.removeEventListener("visibilitychange", schedule);
      release();
    };
  }, []);

  return <div className={s.art} aria-hidden="true">
    <canvas ref={surface}/>
    <svg viewBox="0 0 62 56">
      <defs>
        <linearGradient id="f-metal" x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="#216bd4"/><stop offset=".27" stopColor="#d6ecff"/>
          <stop offset=".43" stopColor="#7697bf"/><stop offset=".59" stopColor="#fff"/>
          <stop offset=".72" stopColor="#172e5d"/><stop offset=".89" stopColor="#84bafc"/>
          <stop offset="1" stopColor="white"/>
        </linearGradient>
        <linearGradient id="f-glass">
          <stop stopColor="#75c9ff"/><stop offset=".2" stopColor="#1954f3"/>
          <stop offset=".52" stopColor="#0b1f72"/><stop offset=".85" stopColor="#0e59e9"/>
          <stop offset="1" stopColor="#91d7ff"/>
        </linearGradient>
        <path id="f-face" d="M12 0H54L46 10H5Z M13 16H43L35 26H21L11 40H0Z"/>
      </defs>
      <g transform="translate(2 10) rotate(-7 26 20)" strokeLinejoin="round">
        <use href="#f-face" x="3" y="4" fill="#051836" stroke="#7fbafd" strokeWidth=".45"/>
        <use href="#f-face" x="2" y="2.5" fill="url(#f-glass)" stroke="url(#f-glass)" strokeWidth="2.6"/>
        <use href="#f-face" fill="url(#f-metal)" stroke="#d1ecff" strokeWidth=".37"/>
      </g>
    </svg>
  </div>;
}
