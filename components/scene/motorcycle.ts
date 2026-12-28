import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

type Point = [x: number, y: number, z: number];
type Station = [x: number, floor: number, shoulder: number, crown: number, halfWidth: number];
type Finish = THREE.MeshStandardMaterial | THREE.MeshBasicMaterial;
const tau = Math.PI * 2;
const vector = (point: Point) => new THREE.Vector3(...point);

/** X runs from nose to tail, Y starts at the road. Each wheel rotates about local Z. */
export function createMotorcycle(blueTrim = false) {
  const motorcycle = new THREE.Group();
  motorcycle.name = "Electric supersport";
  const frame = new Map<Finish, THREE.BufferGeometry[]>();
  let batches = frame;
  const paint = (color: number, metalness: number, roughness: number) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness, side: THREE.DoubleSide });
  const light = (color: number) =>
    new THREE.MeshBasicMaterial({ color, toneMapped: false, side: THREE.DoubleSide });

  const lacquer = new THREE.MeshPhysicalMaterial({ color: 0x121417, metalness: 0.8,
    roughness: 0.245, clearcoat: 0.64, clearcoatRoughness: 0.15, side: THREE.DoubleSide });
  lacquer.name = "paint";
  const onyx = paint(0x111318, 0.8, 0.21);
  const alloy = paint(0x505258, 0.86, 0.28);
  const steel = paint(0xb4b5b8, 0.93, 0.2);
  const carbon = paint(0x141519, 0.55, 0.425);
  const graphite = paint(0x26282b, 0.76, 0.32);
  const copper = paint(blueTrim ? 0x647487 : 0xc17a36, 0.85, 0.27);
  const rubber = paint(0x0c0c0e, 0.04, .64);
  const tread = paint(0x030303, 0.02, 0.97);
  const glass = paint(0x090d11, 0.57, 0.095);
  const signal = light(blueTrim ? 0x96c9ef : 0xe5ae4c);
  const brass = paint(blueTrim ? 0xcdddeb : 0xe5ae4c, 0.74, 0.24);
  brass.emissive.setHex(blueTrim ? 0x101823 : 0x311d04);
  const stop = light(0xff200a);
  const headlight = light(0xf0f9ff);

  function add(finish: Finish, geo: THREE.BufferGeometry) {
    const group = batches.get(finish) ?? [];
    geo.deleteAttribute("uv");
    group.push(geo);
    batches.set(finish, group);
  }

  function assemble(parent: THREE.Group, parts: typeof frame) {
    for (const [finish, pieces] of parts) {
      const geometry = mergeGeometries(pieces);
      const { x, y, z } = parent.position;
      geometry.translate(-x, -y, -z);
      const mesh = new THREE.Mesh(geometry, finish);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
    }
    parts.clear();
  }

  function rod(finish: Finish, start: Point, end: Point, radius: number, sides = 10) {
    const a = vector(start), b = vector(end);
    const axis = b.clone().sub(a);
    const geo = new THREE.CylinderGeometry(radius, radius, axis.length(), sides);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize()));
    const center = a.lerp(b, 0.5);
    add(finish, geo.translate(center.x, center.y, center.z));
  }

  function wire(finish: Finish, radius: number, ...points: Point[]) {
    const spline = new THREE.CatmullRomCurve3(points.map(vector));
    add(finish, new THREE.TubeGeometry(spline, points.length * (points.length > 20 ? 1 : 3), radius, 6));
  }

  function hoop(finish: Finish, point: Point, radius: number, width: number, segments = 64) {
    add(finish, new THREE.TorusGeometry(radius, width, 5, segments).translate(...point));
  }

  function face(finish: Finish, ...points: Point[]) {
    const geo = new THREE.BufferGeometry().setFromPoints(points.map(vector));
    const indices: number[] = [];
    for (let i = 2; i < points.length; i++) indices.push(0, i - 1, i);
    geo.setIndex(indices);
    geo.computeVertexNormals();
    add(finish, geo);
  }

  // Smooth along a panel, preserving a sharp crease where two panels meet.
  function strip(finish: Finish, a: THREE.Vector3[], b: THREE.Vector3[]) {
    const indices: number[] = [];
    for (let i = 1; i < a.length; i++) {
      const j = i + a.length;
      indices.push(i - 1, j - 1, i, j - 1, j, i);
    }
    const surface = new THREE.BufferGeometry().setFromPoints(a.concat(b));
    surface.setIndex(indices);
    surface.computeVertexNormals();
    add(finish, surface);
  }

  type Surface = (u: number, v: number) => THREE.Vector3;
  function patch(finish: Finish, uSteps: number, vSteps: number, at: Surface, closed = false) {
    const vertices: THREE.Vector3[] = [];
    const indices: number[] = [];
    const rows = closed ? vSteps : vSteps + 1;
    for (let i = 0; i <= uSteps; i++) {
      for (let j = 0; j < rows; j++) {
        vertices.push(at(i / uSteps, j / vSteps));
        if (i < uSteps && j < vSteps) {
          const a = i * rows + j, b = i * rows + (j + 1) % rows;
          indices.push(a, b, b + rows, a, b + rows, a + rows);
        }
      }
    }
    const geo = new THREE.BufferGeometry().setFromPoints(vertices);
    geo.setIndex(indices);
    geo.computeVertexNormals();
    add(finish, geo);
  }

  function spline(points: Point[], closed = false) {
    return new THREE.CatmullRomCurve3(points.map(vector), closed, "catmullrom", 0.38);
  }

  // Interpolate the longitudinal ribs first, then wrap a curved skin around them.
  function skin(sections: Point[][], closed = false): Surface {
    const ribs = sections[0].map((_, j) => spline(sections.map((section) => section[j])));
    const profile = new THREE.CatmullRomCurve3([], closed, "catmullrom", 0.37);
    let last = -1;
    return (u, v) => {
      if (last !== u) {
        profile.points = ribs.map((rib) => rib.getPoint(u));
        last = u;
      }
      return profile.getPoint(v);
    };
  }

  function loft(finish: Finish, ...stations: Station[]) {
    const sections = stations.map(([x, floor, shoulder, crown, w]) => {
      const edge = (s: number): Point[] => [
        [x, floor, s * w * 0.42],
        [x, floor * 0.82 + shoulder * 0.18, s * w * 0.8],
        [x, floor * 0.27 + shoulder * 0.73, s * w * 0.98],
        [x, shoulder, s * w],
        [x, crown * 0.67 + shoulder * 0.33, s * w * 0.78],
        [x, crown * 0.955 + shoulder * 0.045, s * w * 0.42],
      ];
      return [...edge(1), ...edge(-1).reverse()];
    });
    const at = skin(sections, true);
    patch(finish, 4 * (sections.length - 1), 28, at, true);
    for (const u of [0, 1]) {
      const ring = Array.from({ length: 28 }, (_, i) => at(u, i / 28).toArray());
      face(finish, ...ring);
    }
  }

  function oval(finish: Finish, center: Point, size: Point, pitch = 0, yaw = 0) {
    const geo = new THREE.SphereGeometry(1, size[0] > 0.03 ? 16 : 8, size[0] > 0.03 ? 9 : 5);
    add(finish, geo.scale(...size).rotateX(pitch).rotateY(yaw).translate(...center));
  }

  // A trim line follows the same UV coordinates as the curved panel underneath.
  function seam(finish: Finish, at: Surface, sign: number, ...points: Point[]) {
    const route = spline(points);
    patch(finish, (points.length - 1) * 6, 3, (t, edge) => {
      const { x: u, y: v, z: w } = route.getPoint(t);
      const p = at(u, THREE.MathUtils.clamp(v + w * (edge - 0.5), 0, 1));
      p.z += sign * 0.004;
      return p;
    });
  }

  // Recess the perimeter into the central chassis to give the fairings actual depth.
  function panel(finish: Finish, sections: Point[][]) {
    const at = skin(sections);
    const n = (sections.length - 1) * 5, m = (sections[0].length - 1) * 4;
    patch(finish, n, m, at);
    for (const end of [0, 1]) {
      for (const longitudinal of [true, false]) {
        patch(carbon, longitudinal ? n : m, 1, (t, depth) => {
          const point = longitudinal ? at(t, end) : at(end, t);
          point.z *= 1 - depth * 0.5;
          point.y -= depth * 0.019;
          return point;
        });
      }
    }
    return at;
  }

  // Turn a radial profile around the axle, preserving the curved tire shoulders.
  function lathe(finish: Finish, x: number, y: number, ...profile: [number, number][]) {
    const geo = new THREE.LatheGeometry(profile.map(([r, z]) => new THREE.Vector2(r, z)), 80);
    add(finish, geo.rotateX(Math.PI / 2).translate(x, y, 0));
  }

  function wheel(x: number, radius: number, width: number, front: boolean) {
    const group = new THREE.Group();
    group.name = front ? "front-wheel" : "rear-wheel";
    group.position.set(x, radius, 0);
    motorcycle.add(group);
    const rotating = new Map<Finish, THREE.BufferGeometry[]>();
    batches = rotating;
    const rim = 0.425;
    const disc = front ? 0.315 : 0.245;
    const shoulder = radius - 0.09;
    const sidewall: [number, number][] = [
      [rim - 0.008, width * 0.81], [rim + 0.02, width * 0.935], [shoulder - 0.016, width * 0.992],
      [shoulder, width], [radius - 0.07, width * 0.973],
      [radius - 0.052, width * 0.91], [radius - 0.035, width * 0.79], [radius - 0.022, width * 0.65],
      [radius - 0.006, width * 0.33],
    ];
    lathe(rubber, x, radius, ...sidewall, [radius, 0], ...sidewall.slice().reverse().map(([r, z]): [number, number] => [r, -z]));
    const rimWidth = width * 0.87;
    lathe(onyx, x, radius, [rim, -rimWidth], [0.392, -rimWidth], [0.387, 0], [0.392, rimWidth], [rim, rimWidth]);
    rod(graphite, [x, radius, -width], [x, radius, width], 0.108, 36);
    for (const s of [-1, 1]) {
      batches = rotating;
      const polar = (angle: number, r: number, z: number): Point =>
        [x + Math.cos(angle) * r, radius + Math.sin(angle) * r, z * s];
      const ring = (finish: Finish, z: number, r: number, band: number) =>
        hoop(finish, [x, radius, z * s], r, band, 64);
      ring(graphite, rimWidth, rim, 0.009);
      ring(signal, rimWidth + 0.004, 0.407, 0.004);
      ring(tread, width - 0.001, shoulder - 0.015, 0.003);

      // Repeated, molded sidewall ribbing, with a short gold balance mark at the valve.
      for (let block = 0; block < 5; block++) {
        for (let i = 0; i < 9; i++) {
          const a = block * tau / 5 + 0.039 * i;
          const inner = rim + 0.022, outer = shoulder - 0.023;
          face(block === 0 && i < 2 ? signal : tread,
            polar(a, inner, width * 0.95), polar(a + 0.019, inner, width * 0.95),
            polar(a + 0.057, outer, width * 0.997), polar(a + 0.038, outer, width * 0.997));
        }
      }
      if (s === 1) rod(graphite, polar(0.036, 0.362, 0.061), polar(0.036, 0.399, 0.061), 0.008, 8);
      for (let i = 0; i < 24; i++) {
        const a = (tau * i) / 24 + s * 0.046;
        const groove = (spread: number) => [
          polar(a, radius, width * 0.08),
          polar(a + 0.036 + spread * 0.7, radius - 0.004, width * 0.33),
          polar(a + 0.082 + spread, radius - 0.02, width * 0.65),
          polar(a + 0.139 + spread, radius - 0.05, width * 0.91),
          polar(a + 0.171, radius - 0.078, width * 0.996),
        ].map(vector);
        strip(tread, groove(0), groove(0.019));
      }

      // Curved hollow-web spokes taper from the hub to the rim.
      const drive = !front && s === 1;
      const dz = front ? width + 0.009 : width * 0.88;
      for (let i = 0; i < 7; i++) {
        const a = (tau * i) / 7;
        const web = (u: number, v: number) => {
          const r = 0.085 + 0.315 * u;
          const angle = a + 0.409 * u - 0.071 * Math.sin(u * Math.PI);
          const w = 0.038 - u * 0.019;
          const span = 0.053 + (rimWidth * 0.43 - 0.053) * u;
          return vector(polar(angle + (w / r) * Math.cos(tau * v), r, span + 0.017 * Math.sin(tau * v)));
        };
        patch(onyx, 7, 7, web, true);
        rod(graphite, polar(a + 0.179, 0.189, 0.061), polar(a + 0.635, 0.4, rimWidth * 0.72), 0.015, 6);
        const attach = a + 0.35;
        face(graphite, polar(a - 0.21, 0.096, dz), polar(a + 0.19, 0.096, dz),
          polar(attach + 0.073, disc - 0.045, dz), polar(attach - 0.073, disc - 0.045, dz));
        rod(graphite, polar(a - 0.23, 0.092, dz), polar(attach, disc - 0.042, dz), 0.011, 5);
        rod(copper, polar(attach, disc - 0.051, dz), polar(attach, disc - 0.051, dz + 0.016), 0.015, 10);
        rod(tread, polar(attach, disc - 0.051, dz + 0.016), polar(attach, disc - 0.051, dz + 0.018), 0.009, 6);
      }
      lathe(drive ? graphite : alloy, x, radius, [disc - 0.067, dz * s], [disc, dz * s], [disc, (dz + 0.01) * s],
        [disc - 0.067, (dz + 0.01) * s], [disc - 0.067, dz * s]);
      ring(steel, dz + 0.01, disc - 0.004, 0.002);
      ring(steel, dz + 0.01, disc - 0.041, 0.002);

      // The axle nut and caliper are supported by the fork, independent of wheel rotation.
      batches = frame;
      const end = front ? 0.24 : 0.347;
      rod(onyx, polar(0, 0, width), polar(0, 0, end), 0.087, 24);
      ring(alloy, end, 0.066, 0.006);
      rod(steel, polar(0, 0, end), polar(0, 0, end + 0.014), 0.045, 6);
      rod(tread, polar(0, 0, end + 0.014), polar(0, 0, end + 0.016), 0.024);
      if (drive) {
        // Paired link plates and roller pins sit outside the rotating rear sprocket.
        const chain = new THREE.CurvePath<THREE.Vector3>();
        const line = (a: Point, b: Point) => chain.add(new THREE.LineCurve3(vector(a), vector(b)));
        const upper: Point = [0.213, 0.884, 0.217], lower: Point = [0.213, 0.568, 0.217];
        const wrap = Array.from({ length: 21 }, (_, i) => polar((0.5 - i / 20) * Math.PI, disc, 0.217));
        line(upper, wrap[0]);
        chain.add(spline(wrap));
        line(wrap[20], lower);
        const links = 74;
        const path = Array.from({ length: links + 1 }, (_, i) => chain.getPoint(i / links));
        const band = (offset: number, z: number) => path.map((point, i) => {
          const tangent = path[Math.min(links, i + 1)].clone().sub(path[Math.max(0, i - 1)]).normalize();
          return new THREE.Vector3(point.x - tangent.y * offset, point.y + tangent.x * offset, z);
        });
        strip(carbon, band(0.009, 0.192), band(0.009, 0.218));
        strip(alloy, band(0.009, 0.218), band(-0.009, 0.218));
        path.forEach(({ x, y }, i) => {
          const z = 0.221 + (i % 2) * 0.003;
          rod(i % 2 ? steel : graphite, [x, y, 0.213], [x, y, z], 0.013, 7);
          rod(i % 2 ? carbon : steel, [x, y, z], [x, y, z + 0.004], 0.006, 6);
        });
        continue;
      }
      batches = rotating;
      for (let i = 0; i < 64; i++) {
        const a = (tau * i) / 64;
        const r = disc - (i % 2 ? 0.031 : 0.016);
        const hole: Point[] = [];
        for (let j = 0; j < 7; j++) hole.push(polar(a + 0.007 * Math.sin((j * tau) / 7) / r,
          r + 0.007 * Math.cos((j * tau) / 7), dz + 0.011));
        face(tread, ...hole);
      }
      batches = frame;
      const caliper = front ? 0.283 : 2.85;
      const cal = (angle: number, r: number, z: number) => polar(caliper + angle, disc + r, dz + z);
      rod(carbon, cal(-0.33, 0, 0.015), cal(0.33, 0, 0.015), 0.056, 8);
      rod(brass, cal(-0.263, -0.008, 0.06), cal(0.263, -0.008, 0.06), 0.04, 8);
      rod(graphite, cal(-0.176, -0.077, 0.034), polar(0, 0.04, 0.19), 0.029, 6);
      for (let i = -1; i <= 1; i++) {
        const a = i * 0.18;
        rod(brass, cal(a, -0.019, 0.068), cal(a, -0.019, 0.095), 0.032, 12);
        rod(graphite, cal(a, -0.019, 0.095), cal(a, -0.019, 0.099), 0.019, 8);
        rod(steel, cal(a, -0.019, 0.099), cal(a, -0.019, 0.103), 0.009, 6);
      }
    }
    assemble(group, rotating);
  }
  wheel(-1.39, 0.595, 0.141, true);
  wheel(1.325, 0.645, 0.203, false);

  // Hug the tire crown and curl the fender edges back in toward the axle.
  function fender(x: number, y: number, width: number, from: number, to: number) {
    const shape = spline([[-1, -0.051, 0], [-0.938, -0.009, 0],
      [-0.692, 0.035, 0], [0, 0.058, 0], [0.692, 0.035, 0],
      [0.938, -0.009, 0], [1, -0.051, 0]]);
    const at: Surface = (u, v) => {
      const profile = shape.getPoint(v);
      const a = from + (to - from) * u - profile.x ** 2 * u ** 4 * 0.19;
      const r = y + profile.y;
      return new THREE.Vector3(x + Math.cos(a) * r, y + Math.sin(a) * r, width * profile.x);
    };
    patch(lacquer, 24, 16, at);
    for (const end of [0, 1]) {
      patch(graphite, 16, 1, (u, v) => {
        const point = at(end, u);
        point.y -= 0.01 * v;
        return point;
      });
    }
  }
  fender(-1.39, 0.595, 0.17, 0.46, 2.32);
  fender(1.325, 0.645, 0.215, 1.69, 2.96);

  // Rear suspension with a central coilover.
  rod(steel, [0.438, 0.733, 0], [0.702, 1.28, 0], 0.045);
  const coil = Array.from({ length: 87 }, (_, i): Point => {
    const a = i / 12 * tau;
    return [0.478 + i * 0.0023 + 0.087 * Math.cos(a),
      0.813 + i * 0.00476 - 0.042 * Math.cos(a), 0.097 * Math.sin(a)];
  });
  wire(copper, 0.015, ...coil);
  rod(carbon, [0.405, 0.768, -0.247], [0.405, 0.768, 0.247], 0.085);

  // Battery, motor cradle, lower cowl and sculpted cover.
  loft(carbon, [-0.77, 0.54, 0.99, 1.25, 0.21], [-0.56, 0.32, 1.1, 1.34, 0.31],
    [0.28, 0.36, 0.92, 1.32, 0.29], [0.6, 0.72, 1.12, 1.23, 0.18]);
  loft(onyx, [-0.715, 0.34, 0.4, 0.48, 0.22], [-0.56, 0.26, 0.37, 0.63, 0.357],
    [0.045, 0.255, 0.31, 0.45, 0.32], [0.52, 0.36, 0.38, 0.401, 0.235]);
  loft(lacquer, [-0.725, 1.31, 1.51, 1.64, 0.235], [-0.465, 1.342, 1.66, 1.82, 0.382],
    [-0.18, 1.386, 1.685, 1.875, 0.418], [0.045, 1.391, 1.614, 1.81, 0.385],
    [0.27, 1.302, 1.41, 1.52, 0.265], [0.34, 1.28, 1.34, 1.42, 0.23]);
  rod(alloy, [-0.18, 1.852, 0], [-0.18, 1.881, 0], 0.082, 32);
  rod(carbon, [-0.18, 1.881, 0], [-0.18, 1.885, 0], 0.062, 32);

  // The split tail floats clear of the rear tire.
  loft(carbon, [0.07, 1.135, 1.29, 1.41, 0.235], [0.59, 1.18, 1.35, 1.4, 0.264],
    [0.98, 1.392, 1.54, 1.57, 0.247], [1.52, 1.61, 1.65, 1.68, 0.14]);
  loft(rubber, [0.18, 1.379, 1.424, 1.482, 0.22], [0.36, 1.302, 1.401, 1.434, 0.245],
    [0.64, 1.32, 1.423, 1.445, 0.291], [0.91, 1.489, 1.606, 1.637, 0.24]);
  loft(lacquer, [0.683, 1.313, 1.358, 1.405, 0.212], [0.982, 1.438, 1.578, 1.68, 0.272],
    [1.22, 1.518, 1.664, 1.728, 0.244], [1.775, 1.724, 1.749, 1.773, 0.098]);
  loft(stop, [1.476, 1.596, 1.63, 1.65, 0.131], [1.755, 1.691, 1.716, 1.735, 0.1]);

  // Nose, ram air intake, instrument cluster and smoked screen.
  loft(carbon, [-1.667, 1.392, 1.409, 1.48, 0.14], [-1.32, 1.278, 1.441, 1.611, 0.347],
    [-0.94, 1.229, 1.48, 1.687, 0.359], [-0.73, 1.101, 1.409, 1.62, 0.265]);
  const bow = (z: number) => -1.815 + 2.16 * z * z;
  const nose = skin(Array.from({ length: 21 }, (_, i): Point[] => {
    const side = (i - 10) / 10;
    const z = side * .325;
    const x = bow(z);
    return [
      [-1.12, 1.323, side * .33], [-1.58 + .11 * side ** 2, 1.37, z],
      [x + .049, 1.399, z], [x + .006, 1.431, z], [x, 1.485, z],
      [x + .006, 1.538, z], [x + .061, 1.59, z],
      [-1.36, 1.74 - .09 * side ** 2, side * .341],
      [-1.15, 1.785 - .142 * side ** 2, side * .36],
      [-.89, 1.662 - .128 * side ** 2, side * .337],
    ];
  }));
  patch(lacquer, 40, 36, nose);
  for (const end of [0, 1]) {
    patch(lacquer, 36, 8, (u, v) => {
      const edge = nose(end, u);
      edge.z += (end * 2 - 1) * .025 * Math.sin(Math.PI * v);
      edge.x += .26 * v;
      edge.y += v * (1.485 - edge.y);
      return edge;
    });
  }

  // A continuous, rounded LED strip wraps around the same bow as the fairing.
  function visor(finish: Finish, width: number, radius: number, offset: number) {
    patch(finish, 60, 12, (u, v) => {
      const t = 2 * u - 1;
      const end = Math.max(0, 5 * Math.abs(t) - 4) * Math.PI / 2;
      const z = Math.sign(t) * ((width - radius) * Math.min(1, Math.abs(t) / .8) + radius * Math.sin(end));
      const r = radius * Math.cos(end);
      return new THREE.Vector3(bow(z) - offset + .012 * (1 - Math.cos(tau * v)),
        1.485 + r * Math.sin(tau * v), z);
    }, true);
  }
  visor(alloy, .31, .054, .003);
  visor(glass, .303, .048, .006);
  visor(headlight, .279, .015, .01);

  // Fine radiator vanes behind the fork, recessed between the fairings.
  for (let i = 0; i < 22; i++) {
    const y = .54 + i * .032;
    const x = -.722 - .19 * (y - .54);
    rod(graphite, [x, y, -.277], [x, y, .277], .014, 6);
  }
  // A thin, convex screen with a swept lip and no flat cap across the cockpit.
  const screen: Surface = (u, v) => {
    const side = 2 * v - 1;
    const rise = Math.sin(u * 1.18) / Math.sin(1.18);
    return new THREE.Vector3(
      -1.67 + u * 0.796 + side * side * (0.113 + 0.048 * u),
      1.591 + 0.44 * rise - side * side * (0.074 + 0.237 * u),
      side * (0.111 + 0.152 * Math.sin(2.17 * u))
    );
  };
  patch(glass, 24, 18, screen);
  const lip = (u: number) => Array.from({ length: 11 }, (_, i) => screen(u, i / 10).toArray());
  wire(onyx, 0.007, ...lip(1));
  wire(graphite, 0.003, ...lip(0.992));
  for (const edge of [0, 1]) {
    const mount = Array.from({ length: 9 }, (_, i) => screen(i / 8, edge).toArray());
    wire(onyx, 0.011, ...mount);
    for (const i of [3, 5, 7]) oval(alloy, mount[i], [0.012, 0.012, 0.012]);
  }

  rod(graphite, [-0.881, 1.708, -0.187], [-0.881, 1.708, 0.187], 0.047);
  oval(onyx, [-0.918, 1.768, 0], [0.083, 0.108, 0.174]);
  face(glass, [-0.829, 1.71, -0.147], [-0.896, 1.846, -0.147], [-0.896, 1.846, 0.147], [-0.829, 1.71, 0.147]);
  for (let i = 0; i < 16; i++) {
    const z = -0.115 + i * 0.015;
    face(i < 6 ? signal : graphite, [-0.878, 1.821, z], [-0.878, 1.821, z + 0.01],
      [-0.872, 1.809, z + 0.01], [-0.872, 1.809, z]);
  }

  for (const s of [-1, 1]) {
    const p = (x: number, y: number, z: number): Point => [x, y, z * s];
    const bolt = (x: number, y: number, z: number, r = 0.015) =>
      rod(steel, p(x, y, z), p(x, y, z + 0.008), r, 6);

    // Upside-down forks with separate sliders, lines, clamps and clip-ons.
    rod(steel, p(-1.393, 0.595, 0.185), p(-1.178, 1.06, 0.185), 0.044);
    rod(carbon, p(-1.392, 0.595, 0.185), p(-1.338, 0.712, 0.185), 0.064);
    rod(copper, p(-1.22, 0.97, 0.185), p(-0.86, 1.75, 0.185), 0.064);
    rod(alloy, p(-0.866, 1.74, 0.185), p(-0.854, 1.767, 0.185), 0.058);
    rod(carbon, p(-0.856, 1.763, 0.185), p(-0.85, 1.778, 0.185), 0.031, 6);
    rod(graphite, p(-1.23, 0.95, 0.185), p(-1.19, 1.04, 0.185), 0.074);
    const guard = panel(onyx, [
      [p(-1.512, 1.169, 0.127), p(-1.402, 1.201, 0.143), p(-1.275, 1.181, 0.146)],
      [p(-1.433, 1.123, 0.187), p(-1.342, 1.081, 0.211), p(-1.153, 1.101, 0.19)],
      [p(-1.399, 0.954, 0.203), p(-1.341, 0.921, 0.252), p(-1.234, 0.921, 0.239)],
      [p(-1.414, 0.681, 0.223), p(-1.349, 0.642, 0.254), p(-1.305, 0.736, 0.243)],
    ]);
    seam(brass, guard, s, [0.315, 0.176, 0.013], [0.724, 0.327, 0.083], [0.945, 0.543, 0.012]);
    bolt(-1.276, 0.93, 0.24);
    bolt(-1.31, 0.764, 0.242);
    wire(rubber, 0.011, p(-1.1, 0.686, 0.179), p(-1.07, 0.91, 0.234), p(-1.093, 1.25, 0.237), p(-0.82, 1.7, 0.316));
    rod(graphite, p(-0.912, 1.69, 0.019), p(-0.766, 1.706, 0.413), 0.041);
    rod(rubber, p(-0.766, 1.706, 0.402), p(-0.681, 1.681, 0.606), 0.041);
    rod(alloy, p(-0.681, 1.681, 0.606), p(-0.674, 1.677, 0.624), 0.045);
    rod(carbon, p(-0.814, 1.71, 0.344), p(-0.764, 1.71, 0.414), 0.064, 8);
    wire(alloy, 0.013, p(-0.813, 1.728, 0.377), p(-0.857, 1.735, 0.446), p(-0.804, 1.707, 0.606));
    oval(steel, p(-0.804, 1.707, 0.606), [0.018, 0.018, 0.018]);
    rod(brass, p(-0.786, 1.7, 0.397), p(-0.778, 1.7, 0.411), 0.058);
    rod(onyx, p(-0.686, 1.682, 0.597), p(-0.679, 1.681, 0.61), 0.049);
    rod(brass, p(-0.674, 1.677, 0.624), p(-0.67, 1.676, 0.634), 0.028, 8);
    oval(stop, p(-0.756, 1.734, 0.376), [0.018, 0.021, 0.014]);
    wire(rubber, 0.009, p(-0.774, 1.704, 0.403), p(-0.922, 1.744, 0.343),
      p(-0.987, 1.678, 0.217), p(-0.792, 1.614, 0.219));
    if (s < 0) {
      rod(alloy, p(-0.804, 1.712, 0.322), p(-0.824, 1.782, 0.318), 0.023);
      rod(graphite, p(-0.824, 1.772, 0.318), p(-0.824, 1.843, 0.318), 0.049, 20);
      rod(onyx, p(-0.824, 1.843, 0.318), p(-0.824, 1.861, 0.318), 0.056, 20);
    }

    // Low bar-end mirrors leave the windscreen silhouette uninterrupted.
    wire(onyx, .019, p(-.675, 1.679, .612), p(-.701, 1.737, .669), p(-.769, 1.758, .675));
    oval(onyx, p(-.795, 1.78, .66), [.058, .055, .102], 0, s * .22);
    oval(alloy, p(-.768, 1.78, .656), [.036, .05, .094], 0, s * .22);
    oval(glass, p(-.757, 1.78, .654), [.03, .046, .089], 0, s * .22);
    for (let i = 0; i < 9; i++) {
      const z = 0.421 + i * 0.02, x = -0.76 + i * 0.0083, y = 1.704 - i * 0.0025;
      rod(tread, p(x, y, z), p(x + 0.001, y, z + 0.005), 0.043);
    }

    // Swingarm, torque pivot, frame spars and foot controls.
    const arm = panel(graphite, [
      [p(0.274, 0.82, 0.25), p(0.293, 0.694, 0.319), p(0.489, 0.572, 0.276)],
      [p(0.611, 0.793, 0.285), p(0.637, 0.725, 0.331), p(0.763, 0.489, 0.293)],
      [p(1.192, 0.721, 0.278), p(1.145, 0.693, 0.327), p(1.184, 0.538, 0.268)],
      [p(1.341, 0.709, 0.263), p(1.373, 0.661, 0.303), p(1.358, 0.597, 0.267)],
    ]);
    seam(onyx, arm, s, [0.226, 0.52, 0.024], [0.419, 0.658, 0.207], [0.816, 0.713, 0.102]);
    seam(alloy, arm, s, [0.207, 0.521, 0.023], [0.394, 0.422, 0.034], [0.885, 0.565, 0.015]);
    rod(graphite, p(0.436, 0.824, 0.281), p(0.509, 0.65, 0.288), 0.055, 8);
    rod(alloy, p(0.509, 0.65, 0.29), p(0.785, 0.876, 0.31), 0.027, 6);
    rod(alloy, p(0.465, 0.814, 0.296), p(0.785, 0.876, 0.31), 0.025, 6);
    rod(alloy, p(0.537, 0.806, 0.303), p(0.569, 0.704, 0.295), 0.021, 6);
    rod(onyx, p(0.391, 0.77, 0.241), p(0.391, 0.77, 0.331), 0.083, 18);
    bolt(0.391, 0.77, 0.331, 0.046);
    hoop(graphite, p(0.391, 0.77, 0.34), 0.042, 0.008, 32);
    bolt(0.761, 0.868, 0.324);
    for (let i = 0; i < 6; i++) {
      const z = 0.343 + i * 0.013;
      rod(graphite, p(0.535, 0.662, z), p(0.535, 0.662, z + 0.007), 0.033, 8);
    }
    rod(graphite, p(0.19, 0.678, 0.235), p(0.97, 1.517, 0.218), 0.052, 8);
    rod(alloy, p(0.36, 0.8, 0.237), p(0.221, 1.29, 0.271), 0.037, 8);
    rod(carbon, p(-0.628, 1.462, 0.247), p(0.36, 0.811, 0.281), 0.084, 8);
    rod(steel, p(0.535, 0.662, 0.292), p(0.535, 0.662, 0.42), 0.028);
    rod(alloy, p(0.32, 0.749, 0.287), p(0.535, 0.662, 0.307), 0.032, 6);
    rod(graphite, p(0.533, 0.665, 0.33), p(0.413, 0.843, 0.247), 0.021);

    // Radial motor housing and cooling fins.
    const motor = (finish: Finish, z: number, depth: number, r: number) =>
      rod(finish, p(0.075, 0.717, z), p(0.075, 0.717, z + depth), r, 48);
    motor(onyx, 0.21, 0.109, 0.275);
    motor(graphite, 0.319, 0.041, 0.253);
    motor(carbon, 0.356, 0.013, 0.24);
    motor(onyx, 0.37, 0.026, 0.163);
    hoop(alloy, p(0.075, 0.717, 0.37), 0.181, 0.007, 48);
    hoop(graphite, p(0.075, 0.717, 0.395), 0.158, 0.011, 48);
    hoop(brass, p(0.075, 0.717, 0.396), 0.138, 0.005, 48);
    hoop(alloy, p(0.075, 0.717, 0.397), 0.109, 0.003, 48);
    // Match the two strokes of the masthead F, readable from either side.
    const badge = (x: number, y: number): Point =>
      p(0.075 + s * (x - 24) * 0.0022, 0.717 + (19 - y) * 0.0022, 0.398);
    face(steel, badge(12, 0), badge(54, 0), badge(46, 10), badge(5, 10));
    face(steel, badge(13, 14), badge(43, 14), badge(35, 24), badge(21, 24));
    face(steel, badge(13, 14), badge(21, 24), badge(11, 38), badge(0, 38));
    for (let i = 0; i < 10; i++) {
      const a = tau * i / 10;
      const x = 0.075 + 0.211 * Math.cos(a), y = 0.717 + 0.211 * Math.sin(a);
      rod(graphite, p(x, y, 0.351), p(x, y, 0.379), 0.026);
      bolt(x, y, 0.379, 0.016);
      rod(tread, p(x, y, 0.387), p(x, y, 0.389), 0.008, 6);
      rod(graphite, p(-0.135, 0.944 + i * 0.029, 0.315), p(0.075 + i * 0.024, 0.944 + i * 0.029, 0.318), 0.012, 6);
    }
    rod(onyx, p(0.287, 0.981, 0.286), p(0.396, 1.226, 0.23), 0.093, 12);
    wire(alloy, 0.012, p(0.331, 0.923, 0.318), p(0.268, 1.089, 0.339),
      p(0.124, 1.203, 0.345), p(-0.034, 1.202, 0.334));
    wire(rubber, 0.024, p(0.238, 0.893, 0.32), p(0.186, 1.085, 0.348),
      p(0.07, 1.157, 0.352), p(-0.034, 1.142, 0.334));
    wire(copper, 0.023, p(0.054, 0.451, 0.3), p(0.325, 0.467, 0.29), p(0.46, 0.663, 0.251), p(0.386, 0.892, 0.27));

    // The upper cowl folds under the light bar and sweeps back around the tank.
    const cowl = panel(lacquer, [
      [p(-1.55, 1.46, 0.295), p(-1.539, 1.431, 0.32), p(-1.543, 1.395, 0.315), p(-1.579, 1.368, 0.232)],
      [p(-1.409, 1.615, 0.309), p(-1.406, 1.484, 0.361), p(-1.395, 1.407, 0.378), p(-1.413, 1.332, 0.272)],
      [p(-1.085, 1.645, 0.347), p(-1.079, 1.513, 0.422), p(-1.063, 1.401, 0.454), p(-1.093, 1.275, 0.316)],
      [p(-0.782, 1.526, 0.339), p(-0.789, 1.471, 0.436), p(-0.741, 1.401, 0.504), p(-0.807, 1.244, 0.394)],
      [p(-0.476, 1.571, 0.382), p(-0.485, 1.531, 0.445), p(-0.446, 1.452, 0.477), p(-0.519, 1.341, 0.359)],
      [p(-0.19, 1.589, 0.406), p(-0.145, 1.541, 0.441), p(-0.116, 1.475, 0.449), p(-0.195, 1.394, 0.389)],
      [p(0.143, 1.423, 0.304), p(0.183, 1.415, 0.345), p(0.179, 1.391, 0.361), p(0.133, 1.361, 0.323)],
    ]);
    seam(brass, cowl, s, [0.285, 0.577, 0.003], [0.54, 0.641, 0.078],
      [0.802, 0.576, 0.102], [0.996, 0.67, 0.018]);
    seam(signal, cowl, s, [0.395, 0.644, 0], [0.564, 0.679, 0.017],
      [0.802, 0.623, 0.023], [0.977, 0.69, 0]);
    const intake = panel(onyx, [
      [p(-0.783, 1.364, 0.48), p(-0.692, 1.284, 0.469), p(-0.693, 1.232, 0.432)],
      [p(-0.407, 1.425, 0.461), p(-0.342, 1.28, 0.345), p(-0.196, 1.107, 0.364)],
      [p(-0.089, 1.462, 0.443), p(-0.084, 1.312, 0.353), p(-0.039, 1.178, 0.348)],
      [p(0.184, 1.396, 0.361), p(0.164, 1.318, 0.361), p(0.138, 1.281, 0.355)],
    ]);
    seam(graphite, intake, s, [0.12, 0.18, 0.03], [0.45, 0.29, 0.105], [0.96, 0.361, 0.014]);
    for (let i = 0; i < 9; i++) {
      const u = 0.295 + i * 0.063;
      seam(graphite, intake, s, [u, 0.39, 0.02], [u - 0.034, 0.578, 0.087], [u - 0.079, 0.935, 0.012]);
    }

    // Curved side blades wrap into the radiator, with the emblem following their surface.
    const blade = panel(lacquer, [
      [p(-0.982, 1.338, 0.421), p(-0.858, 1.014, 0.367), p(-0.788, 0.679, 0.307), p(-0.718, 0.345, 0.254)],
      [p(-0.794, 1.359, 0.49), p(-0.738, 1.012, 0.461), p(-0.661, 0.671, 0.416), p(-0.649, 0.33, 0.328)],
      [p(-0.576, 1.398, 0.48), p(-0.524, 1.047, 0.478), p(-0.499, 0.743, 0.433), p(-0.595, 0.338, 0.36)],
      [p(-0.38, 1.424, 0.458), p(-0.293, 1.102, 0.452), p(-0.305, 0.819, 0.397), p(-0.381, 0.527, 0.361)],
      [p(-0.32, 1.414, 0.44), p(-0.139, 1.122, 0.395), p(-0.187, 0.891, 0.348), p(-0.255, 0.753, 0.363)],
    ]);
    seam(brass, blade, s, [0.389, 0.988, 0.008], [0.564, 0.891, 0.027],
      [0.878, 0.722, 0.045], [0.999, 0.51, 0.008]);
    seam(signal, blade, s, [0.415, 0.97, 0], [0.564, 0.908, 0.01],
      [0.884, 0.74, 0.014], [0.993, 0.551, 0]);
    for (const u of [0.055, 0.099, 0.143]) {
      seam(onyx, blade, s, [u + 0.077, 0.127, 0.02], [u + 0.028, 0.371, 0.118], [u, 0.581, 0.007]);
    }
    const foil = (x: number, y: number) => {
      const point = blade(0.51 + (x - 25) * s * 0.0083, 0.305 + y * 0.0063 - x * s * 0.0008);
      point.z += s * 0.004;
      return point;
    };
    patch(brass, 12, 3, (u, v) => foil(12 - 7 * v + (42 - v) * u, v * 10));
    patch(brass, 12, 3, (u, v) => foil(13 - v * 5 + (30 - 3 * v) * u, 14 + v * 10));
    patch(brass, 6, 4, (u, v) => foil(8 - 8 * v + (13 - 2 * v) * u, 24 + v * 14));

    const keel = panel(onyx, [
      [p(-0.622, 0.435, 0.341), p(-0.601, 0.352, 0.362), p(-0.623, 0.274, 0.228)],
      [p(-0.263, 0.661, 0.365), p(-0.311, 0.412, 0.393), p(-0.303, 0.25, 0.283)],
      [p(0.026, 0.419, 0.319), p(-0.022, 0.373, 0.358), p(-0.043, 0.244, 0.246)],
      [p(0.556, 0.406, 0.229), p(0.525, 0.375, 0.261), p(0.286, 0.309, 0.21)],
    ]);
    seam(brass, keel, s, [0.009, 0.901, 0.007], [0.329, 0.678, 0.076], [0.656, 0.437, 0.083], [0.998, 0.174, 0.014]);
    const tail = panel(lacquer, [
      [p(0.636, 1.411, 0.263), p(0.694, 1.346, 0.287), p(0.603, 1.216, 0.237)],
      [p(0.89, 1.55, 0.288), p(0.942, 1.507, 0.33), p(0.939, 1.388, 0.218)],
      [p(1.153, 1.707, 0.22), p(1.215, 1.653, 0.258), p(1.215, 1.517, 0.18)],
      [p(1.774, 1.762, 0.094), p(1.713, 1.741, 0.132), p(1.598, 1.647, 0.072)],
    ]);
    seam(signal, tail, s, [0.167, 0.685, 0.006], [0.498, 0.511, 0.095], [0.979, 0.37, 0.009]);
  }

  assemble(motorcycle, frame);
  return motorcycle;
}
