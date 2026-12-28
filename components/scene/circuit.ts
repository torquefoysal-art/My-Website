import * as T from "three";
import { nightSky, createReflection } from "./night";
import { prepareScan } from "./scan";
import { createMotorcycle } from "./motorcycle";

// A moving wire surface. Stations run from the vanishing point to the camera.
// Adjacent traces share bends like the parallel copper tracks of a circuit board.
function makeWave(side: number, time: T.IUniform, progress: T.IUniform) {
  const samples: number[] = [];
  for (let line = 0; line < 39; line++) {
    for (let step = 0; step < 124; step++) {
      samples.push(step / 124, line, side, (step + 1) / 124, line, side);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(samples, 3));
  const wire = new T.LineSegments(geo, new T.ShaderMaterial({
    uniforms: { time, progress },
    transparent: true, blending: T.AdditiveBlending, depthWrite: false,
    vertexShader: `
      uniform float time, progress;
      varying vec3 route;
      void main(){
        float u = position.x, side = position.z, i = position.y, v = i / 38.;
        float burst = smoothstep(.23,.63,progress);
        float phase = (u * 8. - time*.22 + side*1.6 + v*1.3);
        float twist = sin(phase)*.8 + cos(phase*.67)*.38;
        float h = 1.25 + v*2.6 + twist * (1.6 + v) + .22*sin(phase*2.4);
        float x = side * (.25 + u * 4.8 + v*1.7 + twist*.7 + burst*(1.+u)*5.) - .68*sin(v*4.+u*6.);
        float z = -14. + 20.*u + 2.*twist;
        float m = .23*sin(u*19.+time*.4) * sin(v*3.14);
        route = vec3(u,v,i);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(x,h+m,z,1.);
      }
    `,
    fragmentShader: `
      uniform float time, progress;
      varying vec3 route;
      void main(){
        float offset = route.x - time*.095 - progress*1.8 + route.y*.22;
        float cell = fract(offset*5. + floor(route.z/4.)*.23);
        float pulse = pow(cell,18.);
        float edge = smoothstep(.0,.2,route.x)*(1.-smoothstep(.84,1.,route.x));
        float intensity = (.12+.37*pulse+.21*pow(1.-route.y,6.))*(1.-route.y*.8);
        intensity *= .55 + 2.7 * smoothstep(.03,.28,progress);
        gl_FragColor = vec4(mix(vec3(.04,.29,1.),vec3(.47,.88,1.),pulse),edge*intensity);
      }
    `,
  }));
  wire.frustumCulled = false;
  return wire;
}

// Angled traces rush underneath the wheels. Split each path outwards when
// the bike passes, leaving the middle clear for the project gallery.
function makeRoad(progress: T.IUniform) {
  const vertices: number[] = [];
  for (let i = 0; i < 48; i++) {
    let x = .48 + (i%24)*.135;
    const side = i<24 ? -1 : 1;
    for (let n=0;n<7;n++) {
      const z = -35 + n*7 + (i%6)*.23;
      const elbow = (n%2===0 ? .61 : -.61);
      const point = (a:number, b:number) => vertices.push(a*side, i, b);
      point(x,z); point(x,z+4);
      point(x,z+4); point(x+elbow,z+4.61);
      point(x+elbow,z+4.61); point(x+elbow,z+6.85);
      x += elbow;
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
  const road = new T.LineSegments(geo, new T.ShaderMaterial({
    uniforms:{progress}, transparent:true, depthWrite:false, blending:T.AdditiveBlending,
    vertexShader:`
      uniform float progress;
      varying vec2 track;
      void main(){
        float z = position.z + progress*31.;
        float side = sign(position.x);
        float x = position.x + side*(smoothstep(.43,.76,progress)*5.);
        track = vec2(position.y, position.z);
        gl_Position = projectionMatrix*modelViewMatrix*vec4(x,.015,z,1.);
      }
    `,
    fragmentShader:`
      uniform float progress;
      varying vec2 track;
      void main(){
        float pulse=pow(fract(track.y*.108+track.x*.17-progress*2.),7.);
        float opacity=smoothstep(.045,.29,progress)*(1.-smoothstep(.48,.76,progress));
        gl_FragColor=vec4(.12+pulse*.45,.47+pulse*.38,1.,(.24+.72*pulse)*opacity);
      }
    `,
  }));
  road.frustumCulled = false;
  return road;
}

function makeParticles(time: T.IUniform, progress: T.IUniform) {
  const data: number[] = [];
  for (let i = 0; i < 1900; i++) {
    const theta = 2.3999632 * i;
    const r = 1.2 + (i * .1591 % 1) ** 2 * 9;
    const x = Math.cos(theta) * r, y = Math.sin(theta) * r * .7;
    data.push(x, y, i, x, y, i + .5);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(data, 3));
  const dust = new T.LineSegments(geometry, new T.ShaderMaterial({
    uniforms: {time, progress}, transparent: true, blending: T.AdditiveBlending, depthWrite: false,
    vertexShader: `
      uniform float time, progress;
      varying vec4 tint;
      void main(){
        float i = floor(position.z);
        float seed = fract(i*.722135);
        float burst = smoothstep(.13,.49,progress) * (1.-smoothstep(.57,1.,progress));
        float d = fract(seed + time * (.018 + .024*fract(i*.0827)) + progress*1.84);
        float head = fract(position.z)*2.;
        vec3 p = vec3(position.xy*(.84+.4*d), -25.+32.*d);
        p.y += 1.18;
        p.z += head*(.056+2.55*burst*seed);
        float fade = smoothstep(.03,.42,d)*(1.-smoothstep(.84,1.,d));
        tint = vec4(mod(i,31.)<1.?vec3(.85,.93,1.):vec3(.39,.7,1.),fade*(.3+burst*.57)*(.17+.83*head));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.);
      }
    `,
    fragmentShader:`varying vec4 tint; void main(){gl_FragColor=tint;}`
  }));
  dust.frustumCulled = false;
  return dust;
}

function lightTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(64,64,0,64,64,64);
  ["#ffffff","#b8f2ffab","#54a3ff56","#226cff10","#1246ff00"].forEach((color,i) =>
    grad.addColorStop([0,.08,.23,.6,1][i],color)
  );
  ctx.fillStyle = grad;
  ctx.fillRect(0,0,128,128);
  return new T.CanvasTexture(canvas);
}

export function createRide(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", { alpha:true, antialias:true, powerPreference:"high-performance" });
  if (!context) return;
  const renderer = new T.WebGLRenderer({canvas, context, alpha:true, antialias:true});
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .96;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, .1, 60);
  const room = nightSky(renderer);
  scene.environment = room.texture;
  scene.environmentIntensity = .72;
  function shine(hex:number, power:number, x:number, y:number, z:number) {
    const light = new T.DirectionalLight(hex,power);
    light.position.set(x,y,z);
    scene.add(light);
    return light;
  }
  shine(0xa3d5ff, 1.55, -4, 3, 2);
  shine(0x448bff, 4.6, 3, .4, -3);
  shine(0x4289f8, 1.1, -2, .12, 1);
  const rim = shine(0x9cdeff, 7.6, -.7, 2, -3);
  const bike = createMotorcycle(true);
  const mirror = createReflection(bike);
  const mirrorFront = mirror.getObjectByName("front-wheel")!, mirrorRear = mirror.getObjectByName("rear-wheel")!;
  scene.add(mirror, new T.HemisphereLight(0xadcfff,0x23395e,.65));
  const front = bike.getObjectByName("front-wheel")!, rear = bike.getObjectByName("rear-wheel")!;
  bike.traverse(part => {
    if (!(part instanceof T.Mesh)) return;
    if (part.material.name === "paint") {
      part.material.color.setHex(0x0a2443);
      part.material.metalness = .79;
      part.material.roughness = .215;
      part.material.clearcoatRoughness = .115;
      part.material.clearcoat = 1;
    }
  });
  const scan = prepareScan(bike);
  const texture = lightTexture();
  const glow:T.Sprite[] = [];
  for (const side of [-1,1]) {
    for (const [w,h,intensity] of [[1.14,.65,.95],[3.9,.064,.82]]) {
      const glint = new T.Sprite(new T.SpriteMaterial({
        map:texture, opacity:intensity, blending:T.AdditiveBlending, depthWrite:false, toneMapped:false,
      }));
      glint.position.set(-1.635,1.501,.36*side);
      glint.scale.set(w,h,1);
      bike.add(glint);
      glow.push(glint);
    }
  }
  const shadow = new T.Mesh(new T.PlaneGeometry(6.4,3.5), new T.ShaderMaterial({
    transparent:true, depthWrite:false,
    vertexShader:`varying vec2 coord; void main(){coord=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 coord;
      void main(){
        float edge=length(coord*vec2(2.1,2.4));
        float contact=length((abs(coord)-vec2(.216,0.))*vec2(4.,2.7));
        float shadow=.87*(1.-smoothstep(.18,1.,edge))+.88*(1.-smoothstep(.04,.53,contact));
        gl_FragColor=vec4(.0,.004,.018,min(1.,shadow));
      }
    `
  }));
  shadow.rotation.x = -Math.PI/2;
  shadow.renderOrder = -1;
  bike.add(shadow);
  const time = {value:0}, progress = {value:0};
  const waves = [makeWave(-1,time,progress),makeWave(1,time,progress)];
  scene.add(...waves, makeParticles(time,progress), makeRoad(progress), bike);
  let w = 0, h = 0;
  const smooth = T.MathUtils.smoothstep;
  function render(t:number, p:number, intro:number, pointerX:number, pointerY:number) {
    if (w !== canvas.clientWidth || h !== canvas.clientHeight) {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.55, Math.sqrt(2_300_000 / (w*h))));
      renderer.setSize(w,h,false);
    }
    const mobile = (w < 768 && !(h <= 575 && w/h >= 1.25)) || w/h <= .91;
    const center = smooth(p,.025,.385);
    const pass = smooth(p,.422,.695);
    const advance = smooth(p,0,.545);
    const distance = Math.max(mobile ? 11.7 : 8.88, (mobile ? 7.14 : 14.4)*h/w);
    const goal = distance + (1-intro)*7 - (distance-5.65)*advance - 6.2*pass;
    const x = (mobile ? .51 : .722) + center*(mobile ? -.01 : -.222);
    const y = (mobile ? .744 : .587) + center*(mobile ? -.244 : -.08) + .08*pass;
    camera.position.set(0,1.24+.19*pointerY,8);
    camera.lookAt(0,.96,-.2);
    camera.setViewOffset(w,h,w*(.5-x),h*(.5-y),w,h);
    const travel = 10 * intro + 17*p + 6 * pass;
    bike.visible = p < .60;
    scan.update(p, renderer.getPixelRatio());
    for (const light of glow) light.visible=p<.41;
    shadow.visible=p<.372;
    bike.position.set(-pass*.18,0,8-goal);
    bike.rotation.y = .628 + (1-intro)*.86 + center*.86 - pass*.57 + .12*pointerX;
    bike.rotation.x = -.026 + center*.046 - pass*.16;
    front.rotation.z = travel/.595;
    rear.rotation.z = travel/.645;
    mirror.visible=p<.37;
    if (mirror.visible) {
      mirror.position.copy(bike.position);
      mirror.rotation.set(-bike.rotation.x,bike.rotation.y,0);
      mirrorFront.rotation.copy(front.rotation);
      mirrorRear.rotation.copy(rear.rotation);
    }
    rim.position.x = -.75+Math.sin(.56*t)*.52;
    time.value = t;
    progress.value = p;
    renderer.render(scene, camera);
    if (!canvas.dataset.ready) canvas.dataset.ready = "true";
  }
  return {
    render,
    dispose(){
      scene.traverse(part=>{
        if (part instanceof T.LineSegments || part instanceof T.Mesh) part.geometry.dispose();
        if (part instanceof T.LineSegments || part instanceof T.Mesh || part instanceof T.Sprite) part.material.dispose();
      });
      scan.dispose();
      room.dispose();
      texture.dispose();
      renderer.dispose();
    }
  };
}
