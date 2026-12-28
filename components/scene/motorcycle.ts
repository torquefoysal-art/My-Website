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
  motorcycle.name = "Electric roadster";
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
  const headlight = light(0xfffdf2);
  const reflector = paint(0xc4d4df, .78, .18);
  reflector.emissive.setHex(0x6c7982);
  const amber = light(0xff962f);
  const fork = paint(0xcf9950, .77, .26);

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

  // A round, fork-mounted headlamp. All profiles share the tilt of the bucket.
  const lensCenter = new THREE.Vector3(-1.32, 1.604, 0);
  const rake = -.14;
  function headlamp(finish: Finish, ...profile: [radius: number, depth: number][]) {
    const points = profile.map(([radius, depth]) => new THREE.Vector2(radius, depth));
    const part = new THREE.LatheGeometry(points, 64);
    part.rotateZ(Math.PI / 2 + rake).translate(...lensCenter.toArray());
    add(finish, part);
  }
  headlamp(onyx, [0, -.233], [.095, -.22], [.164, -.18], [.202, -.119],
    [.214, -.063], [.215, -.018], [.211, -.006], [.191, -.005]);
  headlamp(steel, [.209, -.029], [.218, -.025], [.222, -.014], [.222, .009],
    [.214, .022], [.2, .028], [.19, .022]);
  headlamp(carbon, [.2, .024], [.194, .029], [.153, .026], [.153, .008]);
  headlamp(headlight, [.187, .027], [.185, .033], [.168, .033], [.164, .027]);
  headlamp(steel, [.162, .025], [.155, .028], [.151, .023], [.147, .016]);
  // The fluted reflector catches light across the full width of the lens.
  const lensAxis = new THREE.Vector3(0, 0, 1);
  patch(reflector, 84, 16, (u, v) => {
    const z = .153 * Math.cos(Math.PI * u);
    const y = .153 * Math.sin(Math.PI * u) * (2 * v - 1);
    const depth = .045 - 1.12 * (z*z + y*y) + .0016 * Math.cos(42 * Math.PI * u);
    return new THREE.Vector3(-depth, y, z)
      .applyAxisAngle(lensAxis, rake).add(lensCenter);
  });

  // Steering head, upper and lower triple clamps, and the compact speedometer.
  rod(onyx, [-1.049, 1.31, 0], [-.869, 1.722, 0], .10, 24);
  rod(carbon, [-1.021, 1.37, 0], [-.561, 1.444, 0], .124, 22);
  rod(alloy, [-.9, 1.622, 0], [-.55, 1.497, 0], .078, 20);
  rod(graphite, [-1.028, 1.378, -.196], [-1.028, 1.378, .196], .063, 16);
  rod(onyx, [-.891, 1.685, -.197], [-.891, 1.685, .197], .061, 20);
  rod(onyx, [-.945, 1.685, 0], [-1.069, 1.852, 0], .039);
  rod(carbon, [-1.106, 1.824, 0], [-1.065, 1.888, 0], .122, 40);
  rod(alloy, [-1.066, 1.887, 0], [-1.059, 1.9, 0], .124, 40);
  rod(glass, [-1.06, 1.899, 0], [-1.055, 1.907, 0], .109, 40);

  // Fine radiator vanes behind the fork, recessed between the fairings.
  for (let i = 0; i < 22; i++) {
    const y = .54 + i * .032;
    const x = -.722 - .19 * (y - .54);
    rod(graphite, [x, y, -.277], [x, y, .277], .014, 6);
  }

  for (const s of [-1, 1]) {
    const p = (x: number, y: number, z: number): Point => [x, y, z * s];
    const bolt = (x: number, y: number, z: number, r = 0.015) =>
      rod(steel, p(x, y, z), p(x, y, z + 0.008), r, 6);

    // Mounts wrap around the fork tubes and bolt to the headlight bucket.
    for (const h of [1.378, 1.685]) {
      const x = -.86 + (h - 1.75) * .462;
      rod(onyx, p(x-.019,h-.043,.185), p(x+.019,h+.043,.185), .083, 24);
      bolt(x, h, .263, .022);
      rod(graphite, p(x,h,.218), p(-1.228,1.599,.22), .026, 12);
    }
    rod(onyx, p(-1.232,1.601,.169), p(-1.232,1.601,.241), .047, 24);
    bolt(-1.232, 1.601, .241, .026);
    rod(rubber, p(-1.06,1.402,.192), p(-1.06,1.402,.332), .02);
    oval(onyx, p(-1.065,1.402,.37), [.044,.033,.075]);
    oval(amber, p(-1.093,1.402,.37), [.021,.023,.062]);
    wire(rubber, .014, p(-1.157,1.611,.078), p(-1.13,1.497,.13), p(-.979,1.523,.18), p(-.813,1.574,.123));

    // Upside-down forks with separate sliders and brake lines.
    rod(steel, p(-1.393, 0.595, 0.185), p(-1.178, 1.06, 0.185), 0.044);
    rod(carbon, p(-1.392, 0.595, 0.185), p(-1.338, 0.712, 0.185), 0.064);
    rod(fork, p(-1.22, 0.97, 0.185), p(-0.86, 1.75, 0.185), 0.064, 24);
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
    wire(rubber, .011, p(-1.1,.686,.179), p(-1.07,.91,.234), p(-1.093,1.25,.237),
      p(-.916,1.593,.238), p(-.818,1.855,.357));
    // Tubular handlebar on short risers, with low mirrors and brake levers.
    rod(onyx, p(-.891,1.699,.091), p(-.841,1.805,.091), .037, 16);
    wire(alloy, .029, p(-.841,1.805,0), p(-.841,1.805,.155), p(-.826,1.841,.283),
      p(-.766,1.866,.404), p(-.681,1.841,.622));
    rod(carbon, p(-.838,1.806,.058), p(-.838,1.806,.125), .045, 16);
    rod(rubber, p(-.766,1.866,.402), p(-.681,1.841,.606), .041, 16);
    rod(alloy, p(-.681,1.841,.606), p(-.674,1.837,.624), .045);
    rod(carbon, p(-.814,1.858,.344), p(-.764,1.87,.414), .064, 12);
    wire(alloy, .013, p(-.813,1.888,.377), p(-.871,1.895,.446), p(-.804,1.867,.606));
    oval(steel, p(-.804,1.867,.606), [.018,.018,.018]);
    rod(brass, p(-.786,1.86,.397), p(-.778,1.86,.411), .058);
    rod(onyx, p(-.686,1.842,.597), p(-.679,1.841,.61), .049);
    rod(brass, p(-.674,1.837,.624), p(-.67,1.836,.634), .028, 8);
    oval(stop, p(-.756,1.894,.376), [.018,.021,.014]);
    wire(rubber, .011, p(-.774,1.864,.403), p(-.946,1.888,.343),
      p(-.987,1.71,.217), p(-.792,1.614,.219));
    wire(onyx, .018, p(-.675,1.839,.612), p(-.701,1.875,.672), p(-.78,1.91,.699));
    oval(onyx, p(-.798,1.935,.681), [.055,.071,.097], 0, s*.22);
    oval(alloy, p(-.769,1.935,.677), [.034,.063,.088], 0, s*.22);
    oval(glass, p(-.757,1.935,.675), [.03,.06,.084], 0, s*.22);
    for (let i = 0; i < 9; i++) {
      const z = .421 + i * .02, x = -.76 + i * .0083, y = 1.864 - i * .0025;
      rod(tread, p(x,y,z), p(x+.001,y,z+.005), .043);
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

    // A short tank shroud leaves the fork, cooler and frame in view.
    const cowl = panel(lacquer, [
      [p(-.796,1.417,.25), p(-.818,1.336,.323), p(-.783,1.281,.307)],
      [p(-.597,1.54,.329), p(-.629,1.417,.428), p(-.558,1.154,.391)],
      [p(-.31,1.628,.386), p(-.364,1.46,.461), p(-.262,1.213,.393)],
      [p(-.058,1.599,.408), p(-.107,1.502,.443), p(-.099,1.323,.373)],
      [p(.183,1.438,.31), p(.152,1.399,.334), p(.111,1.335,.31)],
    ]);
    seam(brass, cowl, s, [.002,.64,.03], [.238,.93,.038], [.542,.924,.029], [.996,.7,.008]);
    const foil = (x: number, y: number) => {
      const point = cowl(.475 + (x-25)*s*.0044, .322 + y*.0076);
      point.z += s*.005;
      return point;
    };
    patch(brass, 12, 3, (u,v) => foil(12 - 7*v + (42-v)*u, v*10));
    patch(brass, 12, 3, (u,v) => foil(13 - v*5 + (30-3*v)*u, 14+v*10));
    patch(brass, 6, 4, (u,v) => foil(8 - 8*v + (13-2*v)*u, 24+v*14));

    // Finned battery casing, side rails and coolant hoses.
    rod(onyx, p(-.842,1.248,.288), p(-.655,.49,.288), .028);
    rod(graphite, p(-.692,1.32,.32), p(-.392,.395,.344), .052, 14);
    rod(alloy, p(-.651,1.25,.322), p(-.23,1.016,.317), .034, 14);
    for (let i=0; i<15; i++) {
      const y = .515 + .041*i;
      rod(graphite, p(-.441-.013*i,y,.318), p(-.238,y,.319), .017, 8);
    }
    wire(onyx, .035, p(-.721,1.095,.292), p(-.702,.918,.322), p(-.587,.601,.355), p(-.324,.452,.295));
    wire(alloy, .019, p(-.756,1.044,.262), p(-.739,.877,.294), p(-.652,.549,.337), p(-.353,.399,.295));
    for (const y of [.578,.821,1.091]) bolt(-.392-(y-.395)*.33, y, .389, .021);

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
