import * as T from "three";

// The lights reflected in the curved fairings sit in the same direction as
// the eclipse. Narrow luminous bands give the metal a cold, sharp silhouette.
export function nightSky(renderer: T.WebGLRenderer) {
  const rig = new T.Scene();
  rig.background = new T.Color(0x020610);
  const plane = new T.PlaneGeometry();
  const sources: T.Material[] = [];
  function softbox(x:number, y:number, z:number, w:number, h:number, tilt:number, color:number, brightness:number) {
    const source = new T.MeshBasicMaterial({ color:new T.Color(color).multiplyScalar(brightness) });
    sources.push(source);
    const lamp = new T.Mesh(plane,source);
    lamp.position.set(x,y,z);
    lamp.lookAt(0,0,0);
    lamp.rotateZ(tilt);
    lamp.scale.set(w,h,1);
    rig.add(lamp);
  }
  softbox(0,3,-4, 13,1.45, .18,0x86cbff, 13);
  softbox(-1.8,2,-4, 5,.28, .15,0xffffff, 32);
  softbox(3,.8,-2.5, 6,1, .29,0x287fff, 17);
  softbox(-5,1.7,.5, 8,.32, -.36,0xb2dfff, 8);
  softbox(-3,3,4, 4,.45, .4,0x69afff, 6);
  softbox(1,4,.2, 5,.9, .75,0xc1d6ff, 3);
  softbox(3,0,3, 1.6,6, -.3,0x478adb, 2.4);
  softbox(-.4,.82,4.3, 5.4,2, .08,0x89aee3,.87);
  softbox(.4,-4,0, 9,6, .3,0x327bcd,.27);
  const pmrem = new T.PMREMGenerator(renderer);
  const map = pmrem.fromScene(rig,.015);
  pmrem.dispose();
  plane.dispose();
  sources.forEach(source=>source.dispose());
  return map;
}

// Reflect the silhouette into the wet ground with a cheap second pass using
// shared geometry. Break up the reflection on the ripples between the wheels.
export function createReflection(bike:T.Group) {
  const mirror = bike.clone();
  const ink = new T.ShaderMaterial({
    transparent:true,
    side:T.DoubleSide,
    depthWrite:true,
    vertexShader:`
      varying float height, edge;
      void main() {
        vec4 world = modelMatrix * vec4(position,1.);
        height = max(0.,-world.y);
        vec4 pos = viewMatrix * world;
        edge = pow(1.-abs(dot(normalize(normalMatrix*normal), normalize(-pos.xyz))),3.);
        gl_Position = projectionMatrix * pos;
      }
    `,
    fragmentShader:`
      varying float height, edge;
      void main(){
        float grain = fract(sin(dot(floor(gl_FragCoord.xy*vec2(.072,.89)), vec2(52.19,38.42)))*1463.2);
        float fade = (1. - smoothstep(.0,1.5,height))*(.59-grain*.42);
        if(fade<.09 || grain<height*.14) discard;
        gl_FragColor = vec4(mix(vec3(.0,.018,.044),vec3(.19,.49,.88),edge*grain*.85),fade);
      }
    `,
  });
  mirror.traverse(child=>{
    if (child instanceof T.Mesh) {
      child.material=ink;
      child.renderOrder=-3;
    }
  });
  mirror.scale.y=-.72;
  return mirror;
}
