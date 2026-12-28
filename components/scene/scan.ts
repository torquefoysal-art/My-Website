import * as T from "three";

// Both shaders measure the same sloping plane in world space. As the plane
// sweeps up through the bike, the exact vertices of each rotating part peel off.
const plane = `
  uniform float height;
  float distanceToScan(vec3 p) {
    float fringe = .09 * sin(p.x * 26. + p.y*13.) * cos(p.z*11.) + .045*sin(p.z*68.+p.x*32.);
    return height - p.y + .42*p.x + fringe;
  }
`;

export function prepareScan(bike:T.Group) {
  const height = {value:-1};
  const scatter = {value:0};
  const pixelRatio = {value:1};
  const points = new T.ShaderMaterial({
    uniforms:{height,scatter,pixelRatio},
    transparent:true,
    depthWrite:false,
    depthTest:true,
    blending:T.AdditiveBlending,
    vertexShader:`
      ${plane}
      uniform float scatter, pixelRatio;
      varying vec4 tint;
      float noise(vec3 p) {
        p = fract(p * vec3(.1031,.11369,.13787));
        p += dot(p, p.yxz + 19.19);
        return fract((p.x + p.y) * p.z);
      }
      void main() {
        vec3 positionWS = (modelMatrix*vec4(position,1.)).xyz;
        float d=distanceToScan(positionWS);
        float id=noise(position*972.12);
        float phase=noise(position.yzx*349.13);
        float f=smoothstep(0.,1., scatter * (.56+id*.51) + .015*d);
        float side=sign(positionWS.x+.08*(phase-.5));
        positionWS.x += side*f*(2.0+phase*3.);
        positionWS.y += f*(id-.48)*5.;
        positionWS.z += f*(phase-.5)*3.;
        vec4 eye=viewMatrix*vec4(positionWS,1.);
        gl_Position = projectionMatrix*eye;
        gl_PointSize = pixelRatio * clamp((.65+phase*1.65)*4.2/max(-eye.z,.4),.85,4.);
        float facing=1.-abs(dot(normalize(normalMatrix*normal),normalize(-eye.xyz)));
        float edge=1.-smoothstep(.0,.28,d);
        vec3 light=mix(vec3(.05,.37,1.),vec3(.46,.91,1.),edge + .18*facing);
        tint=vec4(light,step(-.01,d) * (.21+.55*id+.34*facing) * (1.-smoothstep(.18,.92,f)));
      }
    `,
    fragmentShader:`
      varying vec4 tint;
      void main(){
        if (tint.a < .01) discard;
        gl_FragColor = vec4(tint.rgb, tint.a * (1.-smoothstep(.16,.53,length(gl_PointCoord-.5))));
      }
    `,
  });
  const surfaces:T.Mesh[]=[];
  bike.traverse(child=>{ if (child instanceof T.Mesh) surfaces.push(child); });
  const cloud = surfaces.map(mesh=>{
    const material = mesh.material as T.Material;
    material.onBeforeCompile = shader=>{
      shader.uniforms.height=height;
      shader.vertexShader = plane + "varying float scan;\n" + shader.vertexShader.replace(
        "#include <project_vertex>",
        `#include <project_vertex>
         scan = distanceToScan((modelMatrix * vec4(transformed, 1.)).xyz);`
      );
      shader.fragmentShader = "varying float scan;\n" + shader.fragmentShader.replace(
        "#include <clipping_planes_fragment>",
        `#include <clipping_planes_fragment>
         if (scan > 0.) discard;`
      ).replace(
        "#include <opaque_fragment>",
        `outgoingLight += (vec3(.05,.39,1.) * exp(41.*scan) + vec3(.26, .77, 1.) * exp(160.*scan)) * 3.;
         #include <opaque_fragment>`
      );
    };
    const stars = new T.Points(mesh.geometry,points);
    stars.visible=false;
    mesh.add(stars);
    return stars;
  });
  return {
    update(progress:number, ratio:number) {
      height.value = -.75 + 4.*T.MathUtils.smoothstep(progress,.291,.482);
      scatter.value=T.MathUtils.smoothstep(progress,.426,.59);
      pixelRatio.value=ratio;
      for (const stars of cloud) stars.visible = progress>.32 && progress<.6;
    },
    dispose() { points.dispose(); },
  };
}
