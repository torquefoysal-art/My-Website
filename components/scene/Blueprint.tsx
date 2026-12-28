"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const count = 4800;
type Point = [number, number];
function sketch(index: number) {
  const path = new THREE.CurvePath<THREE.Vector3>();
  function stroke(...points: Point[]) {
    for (let i = 1; i < points.length; i++) {
      path.add(new THREE.LineCurve3(new THREE.Vector3(...points[i - 1], 0), new THREE.Vector3(...points[i], 0)));
    }
  }
  function rect(x: number, y: number, w: number, h: number) {
    stroke([x,y], [x+w,y], [x+w,y+h], [x,y+h], [x,y]);
  }
  function circle(x: number, y: number, r: number) {
    stroke(...Array.from({ length: 89 }, (_, i): Point => [
      x + Math.cos(Math.PI * i / 44) * r, y + Math.sin(Math.PI * i / 44) * r,
    ]));
  }
  switch (index) {
    case 1:
      rect(-.62, -1.14, 1.24, 2.28);
      stroke([-.2,.98], [.2,.98]);
      stroke([-.16,-.98], [.16,-.98]);
      rect(-.44, -.15, .88, .82);
      stroke([-.44, -.4], [.44,-.4]);
      stroke([-.44, -.6], [.12,-.6]);
      break;
    case 2:
      circle(-.25, .22, .82);
      circle(-.25, .22, .74);
      stroke([.25, -.44], [.94,-1.13], [1.1,-.97], [.41,-.28]);
      stroke([-.72, .04], [-.42, .34], [-.21, .14], [.16,.51]);
      stroke([-.1,.51], [.16,.51], [.16,.25]);
      break;
    case 3:
      rect(-1.29, -.88, 2.58, 1.76);
      stroke([-.58,-.88], [-.58,.88]);
      for (let i = 0; i < 3; i++) {
        stroke([-1.11,.52-.28*i], [-.8,.52-.28*i]);
        rect(-.31 + i * .49, -.59, .28, .42 + .35*i);
      }
      break;
    case 4:
      circle(0, 0, .45);
      const edge: Point[] = [];
      for (let i = 0; i < 10; i++) {
        for (const [angle,r] of [[0,.9],[.1,.9],[.16,1.14],[.46,1.14],[.52,.9]]) {
          const a = i * Math.PI / 5 + angle;
          edge.push([Math.cos(a)*r, Math.sin(a)*r]);
        }
      }
      stroke(...edge, edge[0]);
      break;
    case 5:
      stroke([-.9,-1.1],[-.6,.35],[.57,.92],[1.06,.38],[.4,-.74],[-.9,-1.1],[-.06,-.18]);
      circle(.04,-.1,.13);
      stroke([.44,1.06],[1.2,.26]);
      break;
    default:
      rect(-1.35, -.85, 2.7, 1.7);
      stroke([-1.35,.56], [1.35,.56]);
      for (let n = 0; n < 3; n++) circle(-1.17 + n * .14,.70,.025);
      stroke([-.42, .16], [-.75,-.14], [-.42,-.44]);
      stroke([.42, .16], [.75,-.14], [.42,-.44]);
      stroke([.15,.26], [-.15,-.54]);
  }
  const vertices = new Float32Array(count * 3);
  // Keep each point on the same depth layer as the outline changes.
  for (let i = 0; i < count; i++) {
    const point = path.getPoint((i % 600) / 600);
    point.z = (Math.floor(i / 600) - 3.5) * .038;
    point.toArray(vertices, i * 3);
  }
  return vertices;
}

function Drawing({ index }: { index: number }) {
  const targets = useMemo(() => sketch(index), [index]);
  const points = useRef<THREE.Points>(null);
  const invalidate = useThree(state => state.invalidate);
  const motion = useRef(true);
  const positions = useMemo(() => new THREE.BufferAttribute(new Float32Array(count * 3), 3), []);
  const time = useRef(0);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function update() {
      motion.current = !media.matches;
      invalidate();
    }
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [invalidate, targets]);

  useFrame(({pointer}, dt) => {
    const model = points.current!;
    const positions = model.geometry.getAttribute("position");
    const animate = motion.current;
    const factor = animate ? 1 - Math.exp(-9 * dt) : 1;
    for (let i = 0; i < targets.length; i++) {
      positions.array[i] += (targets[i] - positions.array[i]) * factor;
    }
    positions.needsUpdate = true;
    time.current += dt;
    const t = time.current;
    model.rotation.y = -.34 + (animate ? .29 * Math.sin(t * .58) + pointer.x * .36 : 0);
    model.rotation.x = .16 + (animate ? .06 * Math.cos(t * .75) - pointer.y * .24 : 0);
    if (animate) invalidate();
  });
  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry><primitive object={positions} attach="attributes-position" /></bufferGeometry>
      <pointsMaterial color="#639aff" size={.037} opacity={.76} transparent blending={THREE.NormalBlending} depthWrite={false} toneMapped={false}/>
    </points>
  );
}

export default function Blueprint({ index }: { index: number }) {
  return <Canvas camera={{ position: [0, 0, 5], fov: 31 }} dpr={[1,1.5]}
    gl={{ antialias: false, powerPreference: "low-power" }}
    frameloop="demand" fallback={<span />}>
    <Drawing index={index}/>
  </Canvas>;
}
