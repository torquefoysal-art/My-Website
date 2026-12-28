import * as T from "three";

// Match the overhang, concrete floor and open sea side of the terrace.
// Use broad light sources so the bodywork reflects the architecture.
export function terraceLighting(renderer: T.WebGLRenderer) {
  const room = new T.Scene();
  room.background = new T.Color(0x25364a);
  const panel = new T.PlaneGeometry();
  function surface(x: number, y: number, z: number, width: number, height: number, color: number, intensity: number) {
    const finish = new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(intensity) });
    const wall = new T.Mesh(panel, finish);
    wall.position.set(x, y, z);
    wall.lookAt(0, 0, 0);
    wall.scale.set(width, height, 1);
    room.add(wall);
  }
  surface(0, -3, 0, 18, 18, 0xcacac9, .45);
  surface(0, 4, 0, 20, 16, 0x9eb6d0, .60);
  surface(0, 1, -5, 20, 3.6, 0xd6edff, 4.8);
  surface(4, 2, 0, 10, 4, 0xfff3df, 3.8);
  surface(-4, 1.6, 2, 5, 2, 0xe1ecff, 2.3);
  surface(0, 1.2, 5, 10, 1.8, 0xacc7e0, .92);
  const pmrem = new T.PMREMGenerator(renderer);
  const map = pmrem.fromScene(room, .025);
  pmrem.dispose();
  panel.dispose();
  for (const wall of room.children) (wall as T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>).material.dispose();
  return map;
}
