import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

type Point = [x: number, y: number, z: number];
type Station = [x: number, floor: number, shoulder: number, crown: number, halfWidth: number];
type Finish = THREE.MeshStandardMaterial | THREE.MeshBasicMaterial;
const tau = Math.PI * 2;
const vector = (point: Point) => new THREE.Vector3(...point);

/** A static, full-rotation model. X runs from nose to tail, Y starts at the road. */
export function createMotorcycle() {
  const motorcycle = new THREE.Group();
  motorcycle.name = "Electric supersport";
  const batches = new Map<Finish, THREE.BufferGeometry[]>();
  const paint = (color: number, metalness: number, roughness: number) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness, side: THREE.DoubleSide });
  const light = (color: number) =>
    new THREE.MeshBasicMaterial({ color, toneMapped: false, side: THREE.DoubleSide });

  const lacquer = paint(0x191d23, 0.74, 0.22);
  const alloy = paint(0x60646a, 0.83, 0.32);
  const steel = paint(0xb9baba, 0.87, 0.22);
  const carbon = paint(0x212328, 0.52, 0.43);
  const graphite = paint(0x393c40, 0.72, 0.3);
  const copper = paint(0xc47946, 0.81, 0.28);
  const rubber = paint(0x121214, 0.05, 0.77);
  const tread = paint(0x060607, 0.02, 0.85);
  const glass = paint(0x0b121a, 0.42, 0.095);
  const signal = light(0xff571e);
  const stop = light(0xff200a);
  const headlight = light(0xf0f9ff);

  function add(finish: Finish, geo: THREE.BufferGeometry) {
    const group = batches.get(finish) ?? [];
    geo.deleteAttribute("uv");
    group.push(geo);
    batches.set(finish, group);
  }

  function rod(finish: Finish, start: Point, end: Point, radius: number, sides = 12) {
    const a = vector(start), b = vector(end);
    const axis = b.clone().sub(a);
    const geo = new THREE.CylinderGeometry(radius, radius, axis.length(), sides);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize()));
    const center = a.lerp(b, 0.5);
    add(finish, geo.translate(center.x, center.y, center.z));
  }

  function wire(finish: Finish, radius: number, ...points: Point[]) {
    const spline = new THREE.CatmullRomCurve3(points.map(vector));
    add(finish, new THREE.TubeGeometry(spline, points.length * 4, radius, 6));
  }

  function hoop(finish: Finish, point: Point, radius: number, width: number, segments = 64) {
    add(finish, new THREE.TorusGeometry(radius, width, 6, segments).translate(...point));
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

  // Connect cross sections along the chassis. Each ridge catches a separate studio highlight.
  function loft(finish: Finish, ...stations: Station[]) {
    const sections = stations.map(([x, floor, shoulder, crown, w]) => {
      const edge = (sign: number): Point[] => [
        [x, floor, sign * w * 0.56],
        [x, floor * 0.68 + shoulder * 0.32, sign * w * 0.89],
        [x, shoulder, sign * w],
        [x, crown * 0.83 + shoulder * 0.17, sign * w * 0.62],
        [x, crown, sign * w * 0.28],
      ];
      return [...edge(1), ...edge(-1).reverse()];
    });
    const edges = sections[0].map((_, i) =>
      new THREE.CatmullRomCurve3(sections.map((section) => vector(section[i]))).getPoints(4 * (sections.length - 1))
    );
    edges.forEach((edge, i) => strip(finish, edge, edges[(i + 1) % edges.length]));
    face(finish, ...sections[0]);
    face(finish, ...sections[sections.length - 1].reverse());
  }

  // Turn a radial profile around the axle, preserving the curved tire shoulders.
  function lathe(finish: Finish, x: number, y: number, ...profile: [number, number][]) {
    const geo = new THREE.LatheGeometry(profile.map(([r, z]) => new THREE.Vector2(r, z)), 80);
    add(finish, geo.rotateX(Math.PI / 2).translate(x, y, 0));
  }

  function wheel(x: number, radius: number, width: number, front: boolean) {
    const rim = 0.425;
    const disc = front ? 0.31 : 0.245;
    const shoulder = radius - 0.09;
    const sidewall: [number, number][] = [
      [rim - 0.008, width * 0.81], [rim + 0.02, width * 0.91], [shoulder, width],
      [radius - 0.052, width * 0.91], [radius - 0.022, width * 0.65],
      [radius - 0.006, width * 0.33],
    ];
    lathe(rubber, x, radius, ...sidewall, [radius, 0], ...sidewall.slice().reverse().map(([r, z]): [number, number] => [r, -z]));
    const rimWidth = width * 0.87;
    lathe(lacquer, x, radius, [rim, -rimWidth], [0.392, -rimWidth], [0.387, 0], [0.392, rimWidth], [rim, rimWidth]);
    rod(graphite, [x, radius, -width], [x, radius, width], 0.108, 36);
    for (const s of [-1, 1]) {
      const polar = (angle: number, r: number, z: number): Point =>
        [x + Math.cos(angle) * r, radius + Math.sin(angle) * r, z * s];
      const ring = (finish: Finish, z: number, r: number, band: number) =>
        hoop(finish, [x, radius, z * s], r, band, 80);
      ring(graphite, rimWidth, rim, 0.009);
      ring(signal, rimWidth + 0.004, 0.407, 0.005);
      ring(tread, width - 0.005, shoulder - 0.015, 0.003);
      ring(rubber, width - 0.006, shoulder - 0.009, 0.003);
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

      // Split, swept forged spokes and ventilated floating rotors.
      const drive = !front && s === 1;
      const dz = front ? width + 0.009 : width * 0.88;
      for (let i = 0; i < 7; i++) {
        const a = (tau * i) / 7;
        face(carbon, polar(a, 0.088, 0.052), polar(a + 0.36, 0.397, 0.052),
          polar(a + 0.47, 0.397, 0.03), polar(a + 0.65, 0.09, 0.06));
        rod(carbon, polar(a + 0.35, 0.088, 0.04), polar(a + 0.69, 0.401, rimWidth * 0.7), 0.018, 6);
        rod(drive ? graphite : alloy, polar(a, 0.092, dz), polar(a + 0.35, disc - 0.03, dz), 0.018, 6);
        rod(copper, polar(a + 0.35, disc - 0.055, dz), polar(a + 0.35, disc - 0.055, dz + 0.012), 0.014, 10);
      }
      lathe(drive ? graphite : alloy, x, radius, [disc - 0.057, dz * s], [disc, dz * s], [disc, (dz + 0.01) * s],
        [disc - 0.057, (dz + 0.01) * s], [disc - 0.057, dz * s]);
      ring(steel, dz + 0.01, disc - 0.004, 0.003);
      ring(steel, dz + 0.01, disc - 0.048, 0.002);
      const end = front ? 0.233 : 0.351;
      rod(alloy, polar(0, 0, width), polar(0, 0, end), 0.078, 24);
      rod(steel, polar(0, 0, end), polar(0, 0, end + 0.014), 0.045, 6);
      rod(tread, polar(0, 0, end + 0.014), polar(0, 0, end + 0.016), 0.024);
      if (drive) {
        // Belt passes inside the swingarm to the motor behind the foot controls.
        const arc = (z: number, r: number) => Array.from({ length: 37 }, (_, i) =>
          vector(polar((i / 36 - 0.5) * Math.PI, r, z))
        );
        strip(rubber, arc(0.194, disc), arc(0.222, disc));
        strip(carbon, arc(0.222, disc), arc(0.222, disc - 0.018));
        for (const side of [-1, 1]) {
          const y = radius + side * disc, start = 0.726 + side * 0.158;
          face(rubber, [x, y, 0.194], [x, y, 0.222], [0.213, start, 0.222], [0.213, start, 0.194]);
          face(carbon, [x, y, 0.222], [x, y - side * 0.018, 0.222],
            [0.213, start - side * 0.018, 0.222], [0.213, start, 0.222]);
        }
        continue;
      }
      for (let i = 0; i < 54; i++) {
        const a = (tau * i) / 54;
        const r = disc - (i % 2 ? 0.034 : 0.017);
        const hole: Point[] = [];
        for (let j = 0; j < 6; j++) hole.push(polar(a + 0.007 * Math.sin((j * tau) / 6) / r,
          r + 0.007 * Math.cos((j * tau) / 6), dz + 0.011));
        face(tread, ...hole);
      }
      const caliper = front ? 0.23 : 2.85;
      rod(carbon, polar(caliper - 0.29, disc, dz + 0.015), polar(caliper + 0.29, disc, dz + 0.015), 0.056, 8);
      for (let i = -1; i <= 1; i++) {
        const a = caliper + i * 0.16;
        rod(copper, polar(a, disc - 0.008, dz + 0.068), polar(a, disc - 0.008, dz + 0.077), 0.018);
      }
    }
  }
  wheel(-1.39, 0.595, 0.141, true);
  wheel(1.325, 0.645, 0.203, false);

  // Carbon mudguard and a cantilevered rear hugger.
  function fender(x: number, y: number, width: number, from: number, to: number) {
    for (const s of [-1, 1]) {
      const edge = (z: number, r: number) => Array.from({ length: 36 }, (_, i) => {
        const a = from + (to - from) * i / 35 - z * (i / 35) ** 4 * 0.14;
        return new THREE.Vector3(x + Math.cos(a) * r, y + Math.sin(a) * r, width * s * z);
      });
      const ridge = edge(0.86, y + 0.02), lip = edge(1, y - 0.047);
      strip(lacquer, edge(0, y + 0.062), ridge);
      strip(carbon, ridge, lip);
      strip(graphite, lip, edge(0.95, y - 0.052));
    }
  }
  fender(-1.39, 0.595, 0.17, 0.46, 2.28);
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
  loft(lacquer, [-0.715, 0.34, 0.4, 0.48, 0.22], [-0.56, 0.26, 0.37, 0.63, 0.357],
    [0.045, 0.255, 0.31, 0.45, 0.32], [0.52, 0.36, 0.38, 0.401, 0.235]);
  loft(lacquer, [-0.725, 1.15, 1.51, 1.64, 0.235], [-0.465, 1.1, 1.66, 1.82, 0.382],
    [-0.18, 1.14, 1.685, 1.875, 0.418], [0.045, 1.184, 1.614, 1.81, 0.385],
    [0.27, 1.21, 1.41, 1.52, 0.265], [0.34, 1.28, 1.34, 1.42, 0.23]);
  rod(alloy, [-0.18, 1.852, 0], [-0.18, 1.881, 0], 0.082, 32);
  rod(carbon, [-0.18, 1.881, 0], [-0.18, 1.885, 0], 0.062, 32);

  // The split tail floats clear of the rear tire.
  loft(carbon, [0.07, 1.135, 1.29, 1.41, 0.235], [0.59, 1.18, 1.35, 1.4, 0.264],
    [0.98, 1.392, 1.54, 1.57, 0.247], [1.52, 1.61, 1.65, 1.68, 0.14]);
  loft(rubber, [0.18, 1.379, 1.424, 1.482, 0.22], [0.36, 1.302, 1.401, 1.434, 0.245],
    [0.64, 1.32, 1.423, 1.445, 0.291], [0.91, 1.489, 1.606, 1.637, 0.24]);
  loft(lacquer, [0.61, 1.24, 1.284, 1.321, 0.27], [0.982, 1.412, 1.578, 1.68, 0.304],
    [1.22, 1.518, 1.664, 1.728, 0.244], [1.775, 1.724, 1.749, 1.773, 0.098]);
  loft(stop, [1.476, 1.596, 1.63, 1.65, 0.131], [1.755, 1.691, 1.716, 1.735, 0.1]);

  // Nose, ram air intake, instrument cluster and smoked screen.
  loft(carbon, [-1.746, 1.38, 1.39, 1.407, 0.107], [-1.32, 1.278, 1.441, 1.611, 0.347],
    [-0.94, 1.229, 1.48, 1.687, 0.359], [-0.73, 1.101, 1.409, 1.62, 0.265]);
  loft(lacquer, [-1.808, 1.44, 1.456, 1.475, 0.079], [-1.474, 1.43, 1.556, 1.712, 0.303],
    [-1.19, 1.472, 1.633, 1.78, 0.376], [-0.898, 1.454, 1.602, 1.661, 0.337]);
  loft(glass, [-1.544, 1.617, 1.644, 1.675, 0.112], [-1.274, 1.65, 1.777, 1.888, 0.237],
    [-1.062, 1.731, 1.915, 1.994, 0.239], [-0.915, 1.927, 1.994, 2.029, 0.208]);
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
    face(lacquer, p(-1.446, 1.148, 0.164), p(-1.164, 1.022, 0.254),
      p(-1.299, 0.700, 0.246), p(-1.412, 0.64, 0.241));
    face(signal, p(-1.402, 1.114, 0.201), p(-1.325, 0.758, 0.249), p(-1.377, 0.917, 0.231));
    bolt(-1.276, 0.93, 0.24);
    bolt(-1.31, 0.764, 0.242);
    wire(rubber, 0.011, p(-1.1, 0.686, 0.179), p(-1.07, 0.91, 0.234), p(-1.093, 1.25, 0.237), p(-0.82, 1.7, 0.316));
    rod(graphite, p(-0.912, 1.69, 0.019), p(-0.766, 1.706, 0.413), 0.041);
    rod(rubber, p(-0.766, 1.706, 0.402), p(-0.681, 1.681, 0.606), 0.041);
    rod(alloy, p(-0.681, 1.681, 0.606), p(-0.674, 1.677, 0.624), 0.045);
    rod(carbon, p(-0.814, 1.71, 0.344), p(-0.764, 1.71, 0.414), 0.064, 8);
    wire(alloy, 0.013, p(-0.813, 1.728, 0.377), p(-0.857, 1.735, 0.446), p(-0.804, 1.707, 0.606));
    // Low-slung folding mirrors with slim indicators and polished backs.
    rod(carbon, p(-1.233, 1.718, 0.207), p(-1.117, 1.841, 0.532), 0.024, 6);
    const mount = p(-1.158, 1.822, 0.441), shell = p(-1.175, 1.89, 0.55);
    const outer = p(-1.022, 1.957, 0.667), top = p(-1.105, 1.939, 0.541);
    const inner = p(-1.054, 1.841, 0.523), base = p(-1.012, 1.855, 0.641);
    face(lacquer, shell, mount, inner, base);
    face(lacquer, shell, base, outer, top);
    face(lacquer, shell, top, inner, mount);
    face(steel, inner, top, outer, base);
    face(signal, p(-1.18, 1.885, 0.551), p(-1.048, 1.949, 0.659), p(-1.127, 1.895, 0.604));
    for (let i = 0; i < 9; i++) {
      const z = 0.421 + i * 0.02, x = -0.76 + i * 0.0083, y = 1.704 - i * 0.0025;
      rod(tread, p(x, y, z), p(x + 0.001, y, z + 0.005), 0.043);
    }

    // Swingarm, torque pivot, frame spars and foot controls.
    rod(carbon, p(0.286, 0.741, 0.24), p(1.325, 0.645, 0.255), 0.087, 8);
    rod(graphite, p(0.32, 0.674, 0.263), p(0.805, 0.502, 0.264), 0.054, 6);
    rod(graphite, p(0.805, 0.502, 0.264), p(1.33, 0.642, 0.251), 0.054, 6);
    rod(alloy, p(0.51, 0.724, 0.269), p(0.806, 0.503, 0.264), 0.039, 6);
    face(carbon, p(0.324, 0.777, 0.341), p(0.796, 0.489, 0.312), p(1.353, 0.627, 0.31), p(1.338, 0.68, 0.31));
    rod(graphite, p(0.19, 0.678, 0.235), p(0.97, 1.517, 0.218), 0.052, 8);
    rod(alloy, p(0.36, 0.8, 0.237), p(0.221, 1.29, 0.271), 0.037, 8);
    rod(carbon, p(-0.628, 1.462, 0.247), p(0.36, 0.811, 0.281), 0.084, 8);
    rod(steel, p(0.535, 0.662, 0.292), p(0.535, 0.662, 0.42), 0.028);
    rod(alloy, p(0.32, 0.749, 0.287), p(0.535, 0.662, 0.307), 0.032, 6);
    rod(graphite, p(0.533, 0.665, 0.33), p(0.413, 0.843, 0.247), 0.021);

    // Radial motor housing and cooling fins.
    const motor = (finish: Finish, z: number, depth: number, r: number) =>
      rod(finish, p(0.075, 0.717, z), p(0.075, 0.717, z + depth), r, 48);
    motor(graphite, 0.21, 0.113, 0.274);
    motor(carbon, 0.323, 0.047, 0.242);
    motor(lacquer, 0.37, 0.026, 0.163);
    hoop(alloy, p(0.075, 0.717, 0.396), 0.138, 0.006);
    hoop(signal, p(0.075, 0.717, 0.397), 0.109, 0.004);
    // Match the two strokes of the masthead F, readable from either side.
    const badge = (x: number, y: number): Point =>
      p(0.075 + s * (x - 24) * 0.0022, 0.717 + (19 - y) * 0.0022, 0.398);
    face(steel, badge(12, 0), badge(54, 0), badge(46, 10), badge(5, 10));
    face(steel, badge(13, 14), badge(43, 14), badge(35, 24), badge(21, 24));
    face(steel, badge(13, 14), badge(21, 24), badge(11, 38), badge(0, 38));
    for (let i = 0; i < 10; i++) {
      const a = tau * i / 10;
      bolt(0.075 + 0.209 * Math.cos(a), 0.717 + 0.209 * Math.sin(a), 0.37);
      rod(alloy, p(-0.135, 0.944 + i * 0.029, 0.315), p(0.075 + i * 0.024, 0.944 + i * 0.029, 0.318), 0.009, 6);
    }
    wire(copper, 0.023, p(0.054, 0.451, 0.3), p(0.325, 0.467, 0.29), p(0.46, 0.663, 0.251), p(0.386, 0.892, 0.27));

    // Layered cheek panels, vents and razor-thin running lights.
    const chin = p(-1.694, 1.378, 0.132), wing = p(-0.699, 1.366, 0.476);
    const ridge = p(-1.166, 1.63, 0.387), keel = p(-0.592, 0.445, 0.389);
    const tip = p(-0.035, 1.581, 0.399), crease = p(-0.719, 1.161, 0.441);
    face(lacquer, chin, ridge, wing, p(-1.033, 1.291, 0.335));
    face(graphite, ridge, p(-0.668, 1.554, 0.371), wing);
    face(lacquer, p(-0.668, 1.554, 0.371), tip, wing);
    face(carbon, wing, tip, crease, p(-0.949, 1.303, 0.369));
    face(carbon, p(-0.949, 1.303, 0.369), p(-0.803, 1.164, 0.228), p(-0.696, 0.458, 0.204), keel);
    face(graphite, keel, p(-0.696, 0.458, 0.204), p(-0.592, 0.343, 0.326), p(-0.592, 0.388, 0.38));
    face(carbon, keel, p(-0.592, 0.388, 0.38), p(0.051, 0.343, 0.326), p(-0.266, 0.454, 0.314));
    face(carbon, p(-0.592, 0.388, 0.38), p(-0.592, 0.343, 0.326), p(0.051, 0.343, 0.326));
    face(lacquer, crease, p(-0.949, 1.303, 0.369), keel);
    face(lacquer, crease, keel, p(-0.266, 0.454, 0.314), p(-0.189, 0.93, 0.367));
    face(graphite, crease, p(-0.189, 0.93, 0.367), p(0.018, 1.328, 0.372));
    face(signal, p(-0.949, 1.307, 0.374), p(-0.724, 1.164, 0.449), p(-0.711, 1.205, 0.462));
    face(signal, p(-0.724, 1.164, 0.449), p(0.017, 1.499, 0.421), p(-0.711, 1.205, 0.462));
    face(signal, p(-0.592, 0.439, 0.394), p(-0.284, 0.709, 0.384), p(-0.272, 0.679, 0.384));
    face(signal, p(-0.284, 0.709, 0.384), p(-0.272, 0.679, 0.384), p(-0.213, 0.92, 0.378));
    face(signal, p(-0.592, 0.403, 0.385), p(-0.586, 0.385, 0.382), p(0.051, 0.343, 0.329));
    for (let i = 0; i < 3; i++) {
      const x = -0.582 + i * 0.091;
      face(tread, p(x, 1.065 + i * 0.024, 0.441 - i * 0.01),
        p(x + 0.059, 1.089 + i * 0.024, 0.433 - i * 0.01),
        p(x - 0.068, 0.722 + i * 0.089, 0.425 - i * 0.006));
    }
    face(tread, p(-1.81, 1.451, 0.075), p(-1.492, 1.578, 0.321), ridge, p(-1.394, 1.441, 0.341));
    face(headlight, p(-1.797, 1.463, 0.114), p(-1.525, 1.557, 0.333), p(-1.524, 1.521, 0.337), p(-1.793, 1.439, 0.119));
    face(headlight, p(-1.525, 1.557, 0.333), p(-1.2, 1.627, 0.4), p(-1.524, 1.521, 0.337));
    face(steel, p(-1.695, 1.381, 0.167), p(-1.519, 1.404, 0.32), p(-1.386, 1.455, 0.365));
    face(signal, p(0.704, 1.348, 0.305), p(0.976, 1.563, 0.313), p(0.986, 1.531, 0.314));
    face(signal, p(0.976, 1.563, 0.313), p(1.664, 1.734, 0.153), p(0.986, 1.531, 0.314));
  }

  // Consolidate by finish so all mechanical detail costs one draw call per material.
  for (const [finish, parts] of batches) {
    const geometry = mergeGeometries(parts);
    const mesh = new THREE.Mesh(geometry, finish);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    motorcycle.add(mesh);
  }
  return motorcycle;
}
