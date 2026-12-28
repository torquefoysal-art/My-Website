import * as THREE from "three";

// The shapes are solids of revolution. Each specification pairs a radius with
// its height above the table, with a few extra sections at the turned edges.
type Section = [number, number];
const tau = Math.PI * 2;
const steel = 0, pedestal = 1, brass = 2, paper = 3, light = 4, trim = 5;

const surfaceVertex = /* glsl */ `
  varying vec3 local, view, norm;
  void main() {
    local = position;
    vec4 p = modelViewMatrix * vec4(position,1.);
    view = -p.xyz;
    norm = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * p;
  }
`;

// A procedural environment of windows, warm wall panels and pin lights. Their
// reflections follow the actual surface normals as the camera moves.
const surfaceFragment = /* glsl */ `
  uniform int material;
  uniform float intensity;
  uniform float angle;
  varying vec3 local, view, norm;
  float glow(float d, float width) {
    return exp(-pow(abs(d)/width, 2.));
  }
  float hash(vec2 p) {
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  void main() {
    vec3 n = normalize(norm);
    vec3 v = normalize(view);
    vec3 r = reflect(-v,n);
    float f = 1. - clamp(dot(n,v),0.,1.);
    float grain = hash(floor(gl_FragCoord.xy)) - .5;
    float a = atan(r.x,r.z) + angle;
    float b = r.y;
    float y = local.y;
    float key = glow(length(r-vec3(-.873,.44,.213)),.52);
    float strip = glow(a-1.71,.20) * glow(b-.05,.78) * smoothstep(.03,.48,length(r.xz));
    vec3 color;
    if (material == 3) {
      // Washi is brightest through the thinner paper between the cane ribs.
      float height = (y - 1.075)/.75;
      float az = atan(local.x,local.z);
      float warp = sin(az*5.+height*6.)*.13 + sin(az*11.-height*14.)*.065;
      float row = (height*10. + warp*.17);
      float ring = abs(fract(row)-.5);
      float weave = glow(ring,.069) * .155 + glow(ring-.087,.018)*.056;
      float fibre = glow(abs(fract(az*1.91+.085+height*.06)-.5), .012)*.095;
      float linen = sin(az*124.+warp*11.)*sin(height*215.-az*18.)*.016;
      float radial = length(vec2(local.x*.98+.11,height+.01));
      float heat = exp(-radial*radial*1.56) * intensity;
      color = mix(vec3(.96,.58,.255), vec3(1.12,1.04,.88), sqrt(heat));
      color += vec3(.06,.11,.105)*heat;
      color -= vec3(.095,.20,.19) * f;
      color *= 1. - weave - fibre + linen + grain*.058;
      color *= .78 + .22*intensity;
    } else if (material == 4) {
      color = vec3(1.35,1.09,.83)*intensity + vec3(.0,.0,.09)*(1.-f);
    } else if (material == 2) {
      // Brushing follows the cylinder's local axis, including the tilted head.
      float scratch = hash(vec2(floor(y*1620.), floor(local.x*15.))) - .5;
      float sheen = .31 + .52*key + .29*strip + .18*cos(a*2.-1.);
      sheen += .66*glow(a+.84,.34) + .53*glow(a-2.72,.24);
      sheen += .32*glow(a-1.12,.07) + .5*glow(a+2.6,.06);
      sheen += (.19 + .17*glow(local.x+.13,.09))*smoothstep(.5,.91,n.y);
      color = mix(vec3(.18,.105,.049),vec3(.94,.71,.366),sheen);
      color += vec3(.136,.228,.336)*smoothstep(.58,1.17,sheen);
      color += vec3(.18,.11,.058)*f*f + scratch*.025 + grain*.027;
      color += vec3(.15,.104,.04)*glow(y,.038)*intensity;
      // A narrow window reflection keeps the slender stem legible at phone size.
      if (length(local.xz)<.03 && y>.12) {
        color += vec3(.43,.37,.28)*glow(a+.17,.56);
      }
    } else {
      float warm = pow(f,2.) * (.52 + .45*n.y);
      float grainWeight = .026;
      color = vec3(.045,.04,.042) + vec3(.092,.077,.058)*max(n.y+.06,0.);
      color += vec3(.29,.30,.315)*key + vec3(.105,.135,.189)*strip;
      color += vec3(.44,.32,.22)*warm;
      if (material == 1) {
        float neck = exp(-max(0.,1.18-y)*3.8);
        color *= .78;
        color += vec3(.89,.43,.11) * intensity * (neck*.52 + .7*f*f + .23*glow(y-.02,.1));
        color *= .32 + .68*smoothstep(.0,.085,y);
      } else if (material == 0) {
        float window = max(0.,dot(n,normalize(vec3(-.58,.54,.78))));
        color += vec3(.13,.18,.244) * pow(window,24.);
        color += vec3(.19,.164,.115) * smoothstep(.76,1.,n.y);
        color += vec3(.57,.29,.058) * glow(y-1.18,.015) * intensity;
      } else {
        color = color*.66 + vec3(.21,.124,.048)*f;
      }
      color += grain*grainWeight;
    }
    gl_FragColor = vec4(color,1.);
  }
`;

// Draw the soft light and the object-specific contact shadow behind the opaque
// surfaces. This lets the underlying wood texture show through the falloff.
const atmosphereFragment = /* glsl */ `
  uniform int model;
  uniform float intensity;
  uniform vec2 source;
  uniform vec2 feet[3];
  varying vec2 point;
  float falloff(vec2 p, vec2 r) {
    vec2 q = p/r;
    return exp(-dot(q,q));
  }
  void main() {
    vec2 p = point - vec2(.5,.18);
    vec2 s = point-source;
    float dusk = smoothstep(.0,.085,min(min(point.x,point.y),min(1.-point.x,1.-point.y)));
    float pool = falloff(p, vec2(.385,.084));
    float lamp = 0.;
    float shadow = 0.;
    if (model == 0) {
      lamp = .73*falloff(s,vec2(.226,.021)) + .41*falloff(s,vec2(.213,.17));
      lamp += .23*falloff(s+vec2(0.,.16),vec2(.28,.15));
      shadow = .98*falloff(p,vec2(.14,.028)) + .86*(1.-smoothstep(.117,.156,length(p*vec2(1.,6.5))));
    } else if (model == 1) {
      lamp = .74*falloff(s,vec2(.297,.266));
      for (int i=0; i<3; i++) {
        vec2 leg = point-feet[i];
        shadow += .73*falloff(leg,vec2(.015,.005)) + .22*falloff(leg,vec2(.049,.01));
      }
      pool *= .77;
    } else {
      vec2 axis = s + vec2(.0,.19);
      axis.x -= axis.y*.48;
      lamp = .67*falloff(s,vec2(.077,.063)) + .2*falloff(axis,vec2(.13,.21));
      pool = .86*falloff(p+vec2(.24,.0),vec2(.33,.073));
      shadow = .74*falloff(p,vec2(.128,.018)) + .51*(1.-smoothstep(.097,.132,length(p*vec2(1.,8.))));
    }
    float radiance = min(.9,lamp + .58*pool) * intensity;
    vec3 hue = mix(vec3(1.,.54,.158),vec3(1.,.81,.5),lamp*.85);
    shadow = min(.94,shadow);
    float alpha = shadow + radiance*(1.-shadow);
    vec3 color = mix(hue,vec3(.019,.009,.005),shadow/max(.001,alpha));
    gl_FragColor = vec4(color,alpha*dusk);
  }
`;

function buildLights(materials:THREE.Material[]) {
  const models = [new THREE.Group(),new THREE.Group(),new THREE.Group()];
  function shape(parent:THREE.Group, geometry:THREE.BufferGeometry, finish:number) {
    const mesh = new THREE.Mesh(geometry,materials[finish]);
    parent.add(mesh);
    return mesh;
  }
  function lathe(parent:THREE.Group, profile:Section[], finish:number, steps=96) {
    return shape(parent,new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),steps),finish);
  }
  function pipe(parent:THREE.Group, path:THREE.Vector3[], radius:number) {
    return shape(parent,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),path.length*6,radius,10),trim);
  }

  const [dome,lantern,pivot] = models;
  lathe(dome,[[.399,0],[.41,.011],[.41,.026],[.145,1.18],[.143,1.19]],pedestal);
  const shade:Section[] = [[.802,1.182],[.812,1.184]];
  for (let i=0;i<=52;i++) {
    const a=i*tau/208;
    shade.push([.812*Math.cos(a),1.19+.823*Math.sin(a)]);
  }
  lathe(dome,shade,steel,144);
  lathe(dome,[[0,1.151],[.47,1.153],[.74,1.162],[.801,1.179]],light);
  lathe(dome,[[.796,1.174],[.806,1.174],[.812,1.183],[.812,1.188]],brass);

  // Rounded paper profile with slight scallops over its internal hoops.
  const skin:Section[] = [];
  for (let i=0; i<=220; i++) {
    const h=(i/220)*2-1;
    const r=.842*Math.pow(1-.896*Math.pow(Math.abs(h),2.12),.51);
    skin.push([r+.007*Math.cos(h*10*tau),1.075+h*.75]);
  }
  lathe(lantern,skin,paper);
  for (const y of [.32,1.828]) {
    const rim=shape(lantern,new THREE.TorusGeometry(.273,.011,8,72),trim);
    rim.rotation.x=Math.PI/2;
    rim.position.y=y;
  }
  pipe(lantern,[
    new THREE.Vector3(-.2,1.825,0),new THREE.Vector3(-.159,1.96,0),
    new THREE.Vector3(0,1.99,0),new THREE.Vector3(.159,1.96,0),new THREE.Vector3(.2,1.825,0)
  ],.009);
  const feet:THREE.Vector3[]=[];
  for (let i=0;i<3;i++) {
    const a=i*tau/3;
    const foot = new THREE.Vector3(.54*Math.sin(a),.012,-.54*Math.cos(a));
    feet.push(foot);
    pipe(lantern,[foot,new THREE.Vector3(.27*Math.sin(a),.344,-.27*Math.cos(a))],.011);
    shape(lantern,new THREE.SphereGeometry(.022,12,8),trim).position.copy(foot);
  }

  lathe(pivot,[[.325,.0],[.33,.012],[.33,.025]],trim);
  lathe(pivot,[[.332,.016],[.349,.019],[.35,.024],[.35,.091],[.349,.096],[.342,.1],[.32,.101],[0,.101]],brass);
  lathe(pivot,[[.044,.101],[.044,.12],[.042,.122],[.028,.123],[.026,.136],[.026,1.937],[.024,1.94],[0,1.94]],brass,40);
  const joint = lathe(pivot,[[0,-.29],[.028,-.29],[.028,.025],[0,.025]],brass,40);
  joint.rotation.z=-Math.PI/2;
  joint.position.y=1.91;
  const cap = shape(pivot,new THREE.CylinderGeometry(.044,.044,.068,36),brass);
  cap.position.y=1.91;
  cap.rotation.x=Math.PI/2;
  const head = new THREE.Group();
  head.position.set(-.34,1.835,0);
  head.rotation.set(-.21,0,-.5);
  pivot.add(head);
  lathe(head,[[.135,0],[.146,0],[.149,.005],[.149,.022],[.149,.57],[.148,.574],[.139,.58],[.126,.58],[0,.58]],brass);
  lathe(head,[[0,-.001],[.121,-.001],[.14,.003]],light);
  head.translateY(-.29);

  const sources = [
    new THREE.Vector3(0,1.16,0),
    new THREE.Vector3(0,1.075,0),
    head.position.clone(),
  ];
  return { models, sources, feet };
}

export function createLampScene(canvas:HTMLCanvasElement, initial:number, onReady:()=>void) {
  const context = canvas.getContext("webgl2",{ alpha:true, antialias:true });
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha:true, antialias:true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(25,1,.1,20);
  const angle={value:0};
  const intensity={value:1};
  const materials = [steel,pedestal,brass,paper,light,trim].map(material =>
    new THREE.ShaderMaterial({
      vertexShader:surfaceVertex, fragmentShader:surfaceFragment, side:THREE.DoubleSide,
      uniforms:{material:{value:material}, angle, intensity},
    })
  );
  const {models,sources,feet} = buildLights(materials);
  scene.add(...models);
  const origin = new THREE.Vector2();
  const ends = feet.map(()=>new THREE.Vector2());
  const model = {value:initial};
  const atmosphere = new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
    transparent:true, depthWrite:false,
    uniforms:{model, intensity, source:{value:origin}, feet:{value:ends}},
    vertexShader:`varying vec2 point; void main(){ point=uv; gl_Position=vec4(position.xy,.999,1.); }`,
    fragmentShader:atmosphereFragment,
  }));
  atmosphere.frustumCulled=false;
  scene.add(atmosphere);
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  const point=new THREE.Vector3();
  let frame=0;
  let visible=false;
  let last=0;
  let loaded=false;
  let distance=0;
  let transition=0;
  let scroll=0;
  function schedule() {
    if (visible && !frame) frame=requestAnimationFrame(render);
  }
  function track() {
    if (!visible || motion.matches) return;
    const b = canvas.getBoundingClientRect();
    distance = THREE.MathUtils.clamp((b.top + b.height/2)/innerHeight-.5,-.65,.65);
    schedule();
  }
  function render(now:number) {
    frame=0;
    const dt=Math.min((now-last)*.001,.065);
    last=now;
    const reduced=motion.matches;
    transition = reduced ? 0 : transition*Math.exp(-dt*6.5);
    scroll = reduced ? 0 : THREE.MathUtils.lerp(scroll,distance,1-Math.exp(-dt*8));
    const i=model.value;
    const lamp=models[i];
    models.forEach((m,index)=>{m.visible=index===i;});
    const yaw = scroll*.52+transition*.55;
    lamp.rotation.y=yaw;
    lamp.scale.setScalar(1-transition*.07);
    intensity.value=1-transition*.69;
    angle.value=yaw*.52;
    camera.position.set(0,.73+scroll*.24,6.8);
    camera.lookAt(0,.96,0);
    camera.updateMatrixWorld();
    lamp.updateMatrixWorld();
    function project(p:THREE.Vector3, target:THREE.Vector2) {
      point.copy(p).applyMatrix4(lamp.matrixWorld).project(camera);
      target.set(.5+.5*point.x,.5+.5*point.y);
    }
    project(sources[i],origin);
    if (i===1) feet.forEach((foot,n)=>project(foot,ends[n]));
    renderer.render(scene,camera);
    if (!loaded) { loaded=true; onReady(); }
    if (!reduced && (Math.abs(distance-scroll)>.0005 || transition>.0005)) schedule();
  }
  function resize() {
    if (canvas.clientWidth && canvas.clientHeight) {
      renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
      schedule();
    }
  }
  const size=new ResizeObserver(resize);
  size.observe(canvas);
  const viewport=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if (visible) { track(); schedule(); }
  });
  viewport.observe(canvas);
  resize();
  window.addEventListener("scroll",track,{passive:true});
  motion.addEventListener("change",schedule);

  return {
    select(i:number) {
      if (model.value===i) return;
      model.value=i;
      transition=1;
      schedule();
    },
    dispose() {
      cancelAnimationFrame(frame);
      size.disconnect();
      viewport.disconnect();
      window.removeEventListener("scroll",track);
      motion.removeEventListener("change",schedule);
      scene.traverse(o=>{ if(o instanceof THREE.Mesh)o.geometry.dispose(); });
      materials.forEach(m=>m.dispose());
      atmosphere.material.dispose();
      renderer.dispose();
    },
  };
}
