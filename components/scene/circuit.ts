import * as T from "three";
import { terraceLighting } from "./daylight";
import { createMotorcycle } from "./motorcycle";

type RideFrame = {
  time: number;
  progress: number;
  approach: number;
  pass: number;
  intro: number;
  pointerX: number;
  pointerY: number;
};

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
        float burst = smoothstep(.42,.89,progress);
        float phase = (u * 8. - time*.22 + side*1.6 + v*1.3);
        float twist = sin(phase)*.8 + cos(phase*.67)*.38;
        float h = 1.25 + v*2.6 + twist * (1.6 + v) + .22*sin(phase*2.4);
        float x = side * (.25 + u * 4.8 + v*1.7 + twist*.7 + burst*(1.+u)*.8) - .68*sin(v*4.+u*6.);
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
        intensity *= 1.55 * smoothstep(.42,.66,progress);
        gl_FragColor = vec4(mix(vec3(.04,.29,1.),vec3(.47,.88,1.),pulse),edge*intensity);
      }
    `,
  }));
  wire.frustumCulled = false;
  return wire;
}

export function createRide(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", { alpha:true, antialias:true, powerPreference:"high-performance" });
  if (!context) return;
  const renderer = new T.WebGLRenderer({canvas, context, alpha:true, antialias:true});
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, .1, 60);
  const room = terraceLighting(renderer);
  scene.environment = room.texture;
  scene.environmentIntensity = .94;
  const sun = new T.DirectionalLight(0xfff2da, 3.2);
  sun.position.set(4, 6, -3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left:-3, right:3, top:3, bottom:-3, near:.5, far:14 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = .007;
  sun.shadow.radius = 4;
  const fill = new T.DirectionalLight(0xd6e9ff, 1.18);
  fill.position.set(-3, 4, 4);
  const bike = createMotorcycle(true);
  scene.add(sun, fill, new T.HemisphereLight(0xe2f1ff, 0xcac1b6, .47), bike);
  const front = bike.getObjectByName("front-wheel")!, rear = bike.getObjectByName("rear-wheel")!;
  bike.traverse(part => {
    if (!(part instanceof T.Mesh)) return;
    if (part.material.name === "paint") {
      part.material.color.setHex(0x073468);
      part.material.metalness = .74;
      part.material.roughness = .245;
      part.material.clearcoatRoughness = .18;
      part.material.clearcoat = 1;
    }
  });
  // A cast shadow on the terrace, plus soft contact directly under the tires.
  const floor = new T.Mesh(new T.PlaneGeometry(10, 10), new T.ShadowMaterial({
    color:0x0b1e37, opacity:.46, depthWrite:false,
  }));
  floor.rotation.x = -Math.PI/2;
  floor.receiveShadow = true;
  scene.add(floor);
  const shadow = new T.Mesh(new T.PlaneGeometry(6.4,3.5), new T.ShaderMaterial({
    transparent:true, depthWrite:false,
    vertexShader:`varying vec2 coord; void main(){coord=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 coord;
      void main(){
        float edge=length(coord*vec2(2.14,3.1));
        float contact=length((abs(coord)-vec2(.214,0.))*vec2(5.,6.));
        float shadow=.87*(1.-smoothstep(.18,1.,edge))+.88*(1.-smoothstep(.04,.45,contact));
        gl_FragColor=vec4(.0,.004,.018,min(1.,shadow));
      }
    `
  }));
  shadow.rotation.x = -Math.PI/2;
  shadow.renderOrder = -1;
  bike.add(shadow);
  const time = {value:0}, progress = {value:0};
  const waves = [makeWave(-1,time,progress),makeWave(1,time,progress)];
  scene.add(...waves);
  let w = 0, h = 0;
  function render({ time:t, progress:p, approach, pass, intro, pointerX, pointerY }: RideFrame) {
    if (w !== canvas.clientWidth || h !== canvas.clientHeight) {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(Math.max(1.25,window.devicePixelRatio), 1.55, Math.sqrt(2_300_000 / (w*h))));
      renderer.setSize(w,h,false);
    }
    const mobile = (w < 768 && !(h <= 575 && w/h >= 1.25)) || w/h <= .91;
    // Track the motorcycle from the side. It rolls past the left edge as
    // the camera rounds the front quarter, never facing the viewer head-on.
    const distance = Math.max(mobile ? 11.7 : 8.88, (mobile ? 7.58 : 14.5)*h/w);
    const close = Math.max(6.5, 6.2*h/w);
    const radius = T.MathUtils.lerp(distance, close, approach) + (1-intro)*2.2 - .85*pass;
    const x = (mobile ? .512 : .726) + (mobile ? 0 : -.201)*approach + (1-intro)*.09 - pass*1.3;
    const y = (mobile ? .744 : .57) - (mobile ? .213 : .035)*approach;
    camera.position.set(0, 1.42 + .2*pointerY, radius);
    camera.lookAt(0, .96, 0);
    camera.setViewOffset(w,h,w*(.5-x),h*(.5-y),w,h);
    const travel = 1.6*intro + 3.1*approach + pass*radius*w/h*.7;
    bike.visible = floor.visible = pass < 1;
    renderer.shadowMap.enabled = bike.visible;
    bike.rotation.y = .605 + (1-intro)*.14 + approach*.345 - pass*.77 + .12*pointerX;
    front.rotation.z = travel/.595;
    rear.rotation.z = travel/.645;
    for (const wave of waves) wave.visible = p > .42;
    time.value = t;
    progress.value = p;
    renderer.render(scene, camera);
    if (!canvas.dataset.ready) canvas.dataset.ready = "true";
  }
  return {
    render,
    dispose(){
      scene.traverse(part=>{
        if (part instanceof T.LineSegments || part instanceof T.Mesh) {
          part.geometry.dispose();
          part.material.dispose();
        }
      });
      sun.shadow.dispose();
      room.dispose();
      renderer.dispose();
    }
  };
}
