import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

// Product models for the hero, built from real proportions of what Ebee sells.
// Each one is a THREE.Group sitting on y = 0. A real .glb listed in GLB below replaces the built one.

export type ModelKey = "washer" | "fridge" | "tv" | "cookware" | "pump" | "drill";

const std = (color: number | string, o: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0, ...o });
const box = (w: number, h: number, d: number, m: THREE.Material, r = 0.02) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), m);
const at = <T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0) => (o.position.set(x, y, z), o);

function washer() {
  const g = new THREE.Group();
  const white = std("#f4f6f8", { roughness: 0.22, metalness: 0.05 });
  const grey = std("#aeb6bd", { roughness: 0.4, metalness: 0.4 });
  g.add(at(box(0.9, 0.07, 0.9, std("#59636b", { roughness: 0.6 }), 0.02), 0, 0.035));
  g.add(at(box(1, 1.1, 1, white, 0.07), 0, 0.62));
  // Control panel across the back, with a lit display and two dials.
  g.add(at(box(0.96, 0.16, 0.22, grey, 0.03), 0, 1.24, -0.38));
  const display = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.07), new THREE.MeshBasicMaterial({ color: "#4fa8e8" }));
  g.add(at(display, 0, 1.25, -0.267));
  for (const x of [-0.34, 0.34]) {
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 24), std("#2a3036", { roughness: 0.3, metalness: 0.5 }));
    dial.rotation.x = Math.PI / 2;
    g.add(at(dial, x, 1.25, -0.275));
  }
  // Glass lid over a steel drum.
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.02, 40), std("#8a949c", { metalness: 0.9, roughness: 0.3 }));
  g.add(at(drum, 0, 1.175, 0.1));
  const lid = box(0.86, 0.05, 0.62, new THREE.MeshPhysicalMaterial({ color: "#cfe2ee", roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.62 }), 0.02);
  g.add(at(lid, 0, 1.21, 0.1));
  return g;
}

function fridge() {
  const g = new THREE.Group();
  const steel = std("#c6ccd2", { metalness: 0.7, roughness: 0.32 });
  const dark = std("#1c2227", { roughness: 0.6 });
  g.add(at(box(0.88, 1.9, 0.8, steel, 0.05), 0, 0.98));
  g.add(at(box(0.885, 0.012, 0.805, dark, 0.004), 0, 0.62)); // door split
  const chrome = std("#eef1f3", { metalness: 1, roughness: 0.12 });
  for (const [y, len] of [[1.35, 0.5], [0.3, 0.3]] as const) {
    const h = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, len, 6, 12), chrome);
    g.add(at(h, -0.32, y, 0.42));
  }
  for (const x of [-0.36, 0.36]) g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.04, 16), dark), x, 0.02, 0.3));
  return g;
}

function tv() {
  const g = new THREE.Group();
  const black = std("#0b0d10", { roughness: 0.35, metalness: 0.4 });
  g.add(at(box(1.9, 1.08, 0.06, black, 0.012), 0, 0.64));
  // A bright, saturated picture so the screen reads as switched on.
  const c = document.createElement("canvas");
  c.width = 512; c.height = 288;
  const x = c.getContext("2d")!;
  const bg = x.createLinearGradient(0, 0, 512, 288);
  bg.addColorStop(0, "#14185a"); bg.addColorStop(0.5, "#6a2bd0"); bg.addColorStop(1, "#e8508a");
  x.fillStyle = bg; x.fillRect(0, 0, 512, 288);
  const glow = x.createRadialGradient(150, 200, 10, 150, 200, 220);
  glow.addColorStop(0, "rgba(80,200,255,.9)"); glow.addColorStop(1, "rgba(80,200,255,0)");
  x.fillStyle = glow; x.fillRect(0, 0, 512, 288);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 1.02), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  g.add(at(screen, 0, 0.64, 0.032));
  for (const sx of [-0.62, 0.62]) g.add(at(box(0.22, 0.05, 0.3, std("#2c3238", { metalness: 0.8, roughness: 0.3 }), 0.01), sx, 0.025, 0));
  g.add(at(box(0.22, 0.12, 0.02, black, 0.005), 0, 0.14, -0.03));
  return g;
}

// A lathe pot: steel body with a copper base band and a wide rim.
function pot(r: number, h: number) {
  const g = new THREE.Group();
  const steel = std("#dde1e5", { metalness: 1, roughness: 0.2, side: THREE.DoubleSide });
  const copper = std("#b86f45", { metalness: 1, roughness: 0.28, side: THREE.DoubleSide });
  const p = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 40);
  const band = h * 0.3;
  g.add(new THREE.Mesh(p([[0, 0], [r * 0.9, 0], [r, 0.03], [r, band]]), copper));
  g.add(new THREE.Mesh(p([[r, band], [r, h], [r * 1.16, h], [r * 1.16, h + 0.022], [r * 0.96, h + 0.022], [r * 0.96, h - 0.02]]), steel));
  return g;
}

function cookware() {
  const g = new THREE.Group();
  g.add(at(pot(0.5, 0.58), -0.35, 0, 0));
  g.add(at(pot(0.42, 0.48), 0.5, 0, 0.1));
  g.add(at(pot(0.34, 0.4), -0.05, 0, 0.62));
  g.add(at(pot(0.4, 0.46), -0.35, 0.6, 0));
  return g;
}

function pump() {
  const g = new THREE.Group();
  const green = std("#2f9a4a", { roughness: 0.42, metalness: 0.25 });
  const iron = std("#8d969d", { metalness: 0.85, roughness: 0.38 });
  const cyl = (r: number, l: number, m: THREE.Material) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 40), m);
    o.rotation.z = Math.PI / 2;
    return o;
  };
  g.add(at(box(1.25, 0.05, 0.5, std("#2a3036", { metalness: 0.6, roughness: 0.5 }), 0.01), 0, 0.025));
  g.add(at(cyl(0.27, 0.68, green), 0.22, 0.38));
  g.add(at(cyl(0.285, 0.05, std("#1f7a38", { roughness: 0.4 })), 0.57, 0.38)); // fan cover rim
  g.add(at(cyl(0.3, 0.34, iron), -0.3, 0.38)); // pump head
  const inlet = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 28), iron);
  g.add(at(inlet, -0.3, 0.72));
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 28), iron), -0.3, 0.88));
  g.add(at(cyl(0.075, 0.3, iron), -0.58, 0.38));
  return g;
}

function drill() {
  const g = new THREE.Group();
  const orange = std("#e4570a", { roughness: 0.38, metalness: 0.15 });
  const black = std("#17191c", { roughness: 0.5 });
  const steel = std("#d4d8dc", { metalness: 1, roughness: 0.2 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.52, 8, 24), orange);
  body.rotation.z = Math.PI / 2;
  g.add(at(body, 0, 0.62));
  const rear = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.14, 8, 24), black);
  rear.rotation.z = Math.PI / 2;
  g.add(at(rear, -0.46, 0.62));
  const handle = box(0.2, 0.55, 0.19, black, 0.07);
  handle.rotation.z = 0.12;
  g.add(at(handle, -0.06, 0.2));
  g.add(at(box(0.07, 0.12, 0.05, orange, 0.02), 0.06, 0.4, 0.1)); // trigger
  const chuck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.26, 32), steel);
  chuck.rotation.z = Math.PI / 2;
  g.add(at(chuck, 0.54, 0.62));
  const bit = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 16), std("#9aa0a6", { metalness: 1, roughness: 0.25 }));
  bit.rotation.z = Math.PI / 2;
  g.add(at(bit, 0.82, 0.62));
  const side = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.34, 16), black);
  side.rotation.x = Math.PI / 2;
  g.add(at(side, 0.3, 0.62, 0.2));
  return g;
}

const BUILD: Record<ModelKey, () => THREE.Group> = { washer, fridge, tv, cookware, pump, drill };

// Centre the model on its footprint and scale it so its largest side equals `size`. Its base sits on y = 0.
export function fit(model: THREE.Object3D, size: number) {
  const holder = new THREE.Group();
  holder.add(model);
  const b = new THREE.Box3().setFromObject(model);
  const c = b.getCenter(new THREE.Vector3());
  model.position.set(-c.x, -b.min.y, -c.z);
  holder.scale.setScalar(size / Math.max(...b.getSize(new THREE.Vector3()).toArray()));
  return holder;
}

// Models that have a real file in /public/models (for example from Tripo + Blender). Add a key here once its .glb is added.
const GLB: ModelKey[] = [];

export async function loadModel(key: ModelKey): Promise<THREE.Object3D> {
  if (GLB.includes(key)) {
    try { return (await new GLTFLoader().loadAsync(`/models/${key}.glb`)).scene; } catch { /* use the built model */ }
  }
  return BUILD[key]();
}
