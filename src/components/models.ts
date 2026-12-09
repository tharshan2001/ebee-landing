import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

// Product models for the hero, built from the real proportions and parts of what Ebee sells.
// Each one is a THREE.Group sitting on y = 0. A real .glb listed in GLB below replaces the built one.

export type ModelKey = "washer" | "fridge" | "tv" | "cookware" | "pump" | "drill";

type Phys = THREE.MeshPhysicalMaterialParameters;
const phys = (color: number | string, o: Phys = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.4, metalness: 0, ...o });
const V = (x: number, y: number) => new THREE.Vector2(x, y);
const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---- Shared surface detail -------------------------------------------------------------------------------------

let brushed: THREE.CanvasTexture | null = null;
// Fine horizontal streaks, used as roughness and bump on brushed steel.
function brushedTex() {
  if (brushed) return brushed;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d")!;
  x.fillStyle = "#c8c8c8";
  x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    const v = Math.random() < 0.5 ? 255 : 0;
    x.strokeStyle = `rgba(${v},${v},${v},${Math.random() * 0.22})`;
    const y = Math.random() * 256, l = 20 + Math.random() * 120, s = Math.random() * 256;
    x.beginPath(); x.moveTo(s, y); x.lineTo(s + l, y); x.stroke();
  }
  brushed = new THREE.CanvasTexture(c);
  brushed.wrapS = brushed.wrapT = THREE.RepeatWrapping;
  return brushed;
}
const steel = (color = "#d9dde1", roughness = 0.32): THREE.MeshPhysicalMaterial =>
  phys(color, { metalness: 1, roughness, roughnessMap: brushedTex(), bumpMap: brushedTex(), bumpScale: 0.3, clearcoat: 0.15 });

// Small printed label, drawn on a canvas.
function label(text: string, w: number, h: number, fg: string, bg: string | null, font: string) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = Math.round((512 * h) / w);
  const x = c.getContext("2d")!;
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); }
  x.fillStyle = fg; x.font = font; x.textAlign = "center"; x.textBaseline = "middle";
  x.fillText(text, c.width / 2, c.height / 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
}

const rbox = (w: number, h: number, d: number, m: THREE.Material, r = 0.02, seg = 5) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, r), m);
const cyl = (r1: number, r2: number, l: number, m: THREE.Material, seg = 48) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, l, seg), m);
const lathe = (pts: [number, number][], m: THREE.Material, seg = 72) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a, b]) => V(a, b)), seg), m);
const at = <T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0) => (o.position.set(x, y, z), o);
const alongX = <T extends THREE.Object3D>(o: T) => ((o.rotation.z = Math.PI / 2), o);
// Quarter-circle corner points for lathe profiles.
const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n = 6): [number, number][] =>
  Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });

// ---- Washing machine: top-load, fully automatic --------------------------------------------------------------

function washer() {
  const g = new THREE.Group();
  const enamel = phys("#f2f4f6", { roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 });
  const trim = phys("#9aa3ab", { roughness: 0.4, metalness: 0.3 });
  const dark = phys("#1c2126", { roughness: 0.55 });

  for (const x of [-0.4, 0.4]) for (const z of [-0.4, 0.4]) g.add(at(cyl(0.05, 0.06, 0.05, dark, 24), x, 0.025, z));
  g.add(at(rbox(0.94, 0.07, 0.94, dark, 0.02), 0, 0.085)); // plinth
  g.add(at(rbox(1, 1.04, 1, enamel, 0.07, 6), 0, 0.12 + 0.52)); // cabinet
  // A fine seam line across the front.
  g.add(at(rbox(0.9, 0.004, 0.004, dark, 0.001, 1), 0, 0.36, 0.5));

  // Console: a wedge across the back, sloping toward the front.
  const prof = new THREE.Shape([V(-0.16, 0), V(0.16, 0), V(0.16, 0.24), V(-0.16, 0.13)]);
  const consoleGeo = new THREE.ExtrudeGeometry(prof, { depth: 0.96, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 4 });
  consoleGeo.translate(0, 0, -0.48);
  consoleGeo.rotateY(Math.PI / 2);
  g.add(at(new THREE.Mesh(consoleGeo, enamel), 0, 1.16, -0.33));
  // Controls on the sloped face.
  const face = new THREE.Group();
  const slope = Math.atan2(0.11, 0.32);
  face.rotation.x = -slope;
  face.position.set(0, 1.16 + 0.19, -0.33 + 0.03);
  const dc = document.createElement("canvas"); dc.width = 256; dc.height = 96;
  const dx = dc.getContext("2d")!;
  dx.fillStyle = "#05121c"; dx.fillRect(0, 0, 256, 96);
  dx.fillStyle = "#58c4ff"; dx.font = "bold 56px monospace"; dx.textAlign = "center"; dx.textBaseline = "middle"; dx.fillText("0:42", 128, 52);
  dx.fillRect(16, 82, 224, 4);
  const dt = new THREE.CanvasTexture(dc); dt.colorSpace = THREE.SRGBColorSpace;
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.11), new THREE.MeshBasicMaterial({ map: dt, toneMapped: false }));
  face.add(at(rbox(0.34, 0.15, 0.012, dark, 0.01, 3), -0.12, 0, 0.012));
  face.add(at(disp, -0.12, 0.0, 0.02));
  const dial = cyl(0.062, 0.058, 0.04, steel("#c9ced3", 0.22), 40); dial.rotation.x = Math.PI / 2;
  face.add(at(dial, 0.3, 0.005, 0.03));
  face.add(at(rbox(0.008, 0.04, 0.006, dark, 0.002, 1), 0.3, 0.035, 0.052));
  for (let i = 0; i < 3; i++) face.add(at(rbox(0.07, 0.04, 0.014, trim, 0.012, 3), 0.01 + i * 0.09, -0.065, 0.02));
  face.add(at(label("INNOVEX", 0.26, 0.05, "#5a6670", null, "700 78px sans-serif"), -0.14, 0.095, 0.026));
  g.add(face);

  // Lid: white frame with a smoked glass panel, over a stainless tub.
  g.add(at(rbox(0.9, 0.055, 0.66, enamel, 0.025, 5), 0, 1.16 + 0.015, 0.2));
  const glass = rbox(0.74, 0.02, 0.5, phys("#27333c", { roughness: 0.05, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.72 }), 0.012, 3);
  g.add(at(glass, 0, 1.16 + 0.05, 0.2));
  g.add(at(cyl(0.34, 0.34, 0.01, steel("#8e979f", 0.35), 56), 0, 1.16 + 0.002, 0.2)); // tub
  g.add(at(cyl(0.12, 0.12, 0.012, steel("#7c858d", 0.3), 40), 0, 1.16 + 0.005, 0.2)); // agitator
  for (const sx of [-0.3, 0.3]) g.add(at(rbox(0.1, 0.035, 0.05, trim, 0.012, 3), sx, 1.16 + 0.03, -0.14)); // hinges
  return g;
}

// ---- Refrigerator: double door, top freezer --------------------------------------------------------------------

function fridge() {
  const g = new THREE.Group();
  const door = phys("#0c1a3d", { roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.06 });
  const body = phys("#09142e", { roughness: 0.45, clearcoat: 0.3 });
  const dark = phys("#070b14", { roughness: 0.6 });
  const chrome = steel("#eef1f3", 0.14);
  const W = 0.86, H = 1.9, D = 0.78, lift = 0.07;

  for (const sx of [-0.36, 0.36]) g.add(at(cyl(0.035, 0.045, 0.05, dark, 20), sx, 0.025, 0.28));
  g.add(at(rbox(W, H - lift, D, body, 0.04, 5), 0, lift + (H - lift) / 2));
  // Two doors, each a slightly proud slab with a gasket gap between.
  const split = 1.4; // height where freezer meets fridge
  const dT = H - split - 0.012, dB = split - lift - 0.012;
  g.add(at(rbox(W - 0.012, dT, 0.05, door, 0.03, 5), 0, split + 0.012 + dT / 2, D / 2 + 0.012)); // freezer
  g.add(at(rbox(W - 0.012, dB, 0.05, door, 0.03, 5), 0, lift + dB / 2, D / 2 + 0.012)); // fridge
  g.add(at(rbox(W - 0.02, 0.014, 0.04, dark, 0.004, 1), 0, split + 0.003, D / 2)); // gap
  // Vertical bar handles on stand-offs, and hinge caps on the other side.
  for (const [y, len] of [[split + dT * 0.42, 0.34], [split - dB * 0.3, 0.55]] as const) {
    g.add(at(new THREE.Mesh(new THREE.CapsuleGeometry(0.016, len, 8, 16), chrome), -W / 2 + 0.09, y, D / 2 + 0.075));
    for (const dy of [-len / 2, len / 2]) {
      const standoff = cyl(0.011, 0.011, 0.05, chrome, 12);
      standoff.rotation.x = Math.PI / 2;
      g.add(at(standoff, -W / 2 + 0.09, y + dy, D / 2 + 0.05));
    }
  }
  const hinge = phys("#8d959b", { roughness: 0.4, metalness: 0.5 });
  for (const y of [split + 0.14, split - 0.14, lift + 0.22, H - 0.12]) g.add(at(cyl(0.03, 0.03, 0.025, hinge, 20), W / 2 - 0.03, y, D / 2 + 0.04));
  // Bottom vent grille and brand label.
  for (let i = 0; i < 8; i++) g.add(at(rbox(0.5, 0.008, 0.01, dark, 0.003, 1), 0, lift + 0.025 + i * 0.016, D / 2 + 0.04));
  g.add(at(label("INNOVEX", 0.2, 0.04, "#aebbd6", null, "700 70px sans-serif"), 0.2, split - 0.07, D / 2 + 0.04));
  return g;
}

// ---- LED TV, 32 inch -----------------------------------------------------------------------------------------------

function tv() {
  const g = new THREE.Group();
  const black = phys("#0a0c0f", { roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.15 });
  const plastic = phys("#1a1d21", { roughness: 0.6 });
  const W = 1.9, H = 1.07, ty = 0.4;

  // A bright, saturated picture, so the screen reads as switched on.
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 576;
  const x = c.getContext("2d")!;
  const bg = x.createLinearGradient(0, 0, 1024, 576);
  bg.addColorStop(0, "#0a1050"); bg.addColorStop(0.55, "#4a1fb0"); bg.addColorStop(1, "#c13a85");
  x.fillStyle = bg; x.fillRect(0, 0, 1024, 576);
  x.globalCompositeOperation = "lighter";
  for (const [cx, cy, r, col] of [[260, 400, 380, "rgba(40,170,255,.75)"], [760, 150, 300, "rgba(255,90,170,.55)"], [880, 460, 260, "rgba(255,170,60,.4)"]] as const) {
    const gr = x.createRadialGradient(cx, cy, 10, cx, cy, r);
    gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = gr; x.fillRect(0, 0, 1024, 576);
  }
  x.lineWidth = 22; x.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    x.strokeStyle = `rgba(255,255,255,${0.05 + i * 0.03})`;
    x.beginPath(); x.moveTo(-20, 120 + i * 60);
    x.bezierCurveTo(300, 20 + i * 90, 600, 520 - i * 30, 1060, 160 + i * 70); x.stroke();
  }
  const pic = new THREE.CanvasTexture(c);
  pic.colorSpace = THREE.SRGBColorSpace; pic.anisotropy = 8;

  g.add(at(rbox(W, H, 0.045, black, 0.012, 4), 0, ty + H / 2)); // front frame
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(W - 0.05, H - 0.05),
    new THREE.MeshPhysicalMaterial({ color: "#000000", emissive: "#ffffff", emissiveMap: pic, emissiveIntensity: 0.85, roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03 }),
  );
  g.add(at(screen, 0, ty + H / 2, 0.0235));
  g.add(at(rbox(W - 0.5, H - 0.3, 0.06, plastic, 0.03, 4), 0, ty + H / 2 + 0.02, -0.05)); // slim rear housing
  g.add(at(rbox(0.2, 0.3, 0.05, plastic, 0.02, 3), 0, ty + 0.2, -0.09)); // neck
  g.add(at(rbox(0.012, 0.012, 0.004, phys("#ff3b30", { emissive: "#ff3b30", emissiveIntensity: 2 }), 0.004, 1), W / 2 - 0.12, ty + 0.02, 0.025)); // power LED
  for (const sx of [-1, 1]) {
    const foot = rbox(0.66, 0.025, 0.28, steel("#b8bec4", 0.28), 0.01, 3);
    foot.rotation.y = sx * 0.3;
    g.add(at(foot, sx * 0.52, 0.0125, -0.02));
  }
  g.add(at(rbox(0.5, 0.025, 0.26, steel("#9aa1a8", 0.3), 0.01, 3), 0, 0.02, -0.07));
  return g;
}

// ---- Cookware: stainless pots with a copper base --------------------------------------------------------------

function pot(rb: number, rt: number, h: number) {
  const g = new THREE.Group();
  const outer = steel("#dfe3e6", 0.22); outer.side = THREE.DoubleSide;
  const copper = phys("#b9703f", { metalness: 1, roughness: 0.3, roughnessMap: brushedTex(), clearcoat: 0.2 }); copper.side = THREE.DoubleSide;
  const band = h * 0.34;
  const wall = (y: number) => rb + ((rt - rb) * y) / h; // wall radius at height y
  // Copper base: bottom disc with a rounded edge, rising up the wall.
  g.add(lathe([[0, 0], [rb - 0.05, 0], ...arc(rb - 0.05, 0.05, 0.05, -Math.PI / 2, 0, 6), [wall(band), band]], copper));
  // Steel wall, a wide rolled flange, then the inside back down.
  const fl = rt * 1.16;
  g.add(lathe([[wall(band), band], [rt, h], [fl, h], ...arc(fl, h + 0.012, 0.012, -Math.PI / 2, Math.PI / 2, 5), [rt * 0.985, h + 0.024], [rt * 0.98, h * 0.2], [rb * 0.96, 0.04], [0, 0.04]], outer));
  return g;
}

function cookware() {
  const g = new THREE.Group();
  g.add(at(pot(0.46, 0.52, 0.56), -0.38, 0, 0));
  g.add(at(pot(0.39, 0.44, 0.47), 0.5, 0, 0.14));
  g.add(at(pot(0.32, 0.36, 0.38), -0.02, 0, 0.64));
  g.add(at(pot(0.37, 0.42, 0.44), -0.38, 0.56, 0)); // stacked on the large pot
  return g;
}

// ---- Water pump, 1 HP: motor, volute casing and flanges -------------------------------------------------------------

function pump() {
  const g = new THREE.Group();
  const green = phys("#27904a", { roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  const greenDark = phys("#1d6e38", { roughness: 0.4, clearcoat: 0.6 });
  const iron = phys("#7e868d", { metalness: 0.8, roughness: 0.5, roughnessMap: brushedTex() });
  const bolt = steel("#c5cacf", 0.3);
  const dark = phys("#22282d", { roughness: 0.55, metalness: 0.4 });
  const cy = 0.42;

  g.add(at(rbox(1.5, 0.04, 0.56, dark, 0.012, 3), 0, 0.02)); // base plate
  for (const x of [-0.2, 0.46]) g.add(at(rbox(0.12, cy - 0.15, 0.42, dark, 0.02, 3), x, 0.04 + (cy - 0.15) / 2, 0));
  // Motor barrel with cooling fins.
  g.add(at(alongX(cyl(0.27, 0.27, 0.72, green, 64)), 0.22, cy));
  for (let i = 0; i < 9; i++) g.add(at(alongX(cyl(0.285, 0.285, 0.016, green, 64)), -0.04 + i * 0.072, cy));
  g.add(at(alongX(cyl(0.3, 0.3, 0.06, greenDark, 64)), -0.12, cy)); // drive-end bell
  // Fan cover with ribs and a centre cap.
  g.add(at(alongX(cyl(0.28, 0.255, 0.16, greenDark, 64)), 0.64, cy));
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06 + i * 0.07, 0.009, 8, 48), dark);
    ring.rotation.y = Math.PI / 2;
    g.add(at(ring, 0.725, cy));
  }
  g.add(at(alongX(cyl(0.03, 0.03, 0.03, bolt, 20)), 0.73, cy));
  // Terminal box with screws.
  g.add(at(rbox(0.22, 0.12, 0.22, green, 0.02, 4), 0.2, cy + 0.3, 0));
  for (const [dx, dz] of [[-0.08, -0.08], [0.08, -0.08], [-0.08, 0.08], [0.08, 0.08]] as const) g.add(at(cyl(0.014, 0.014, 0.012, bolt, 12), 0.2 + dx, cy + 0.364, dz));
  // Nameplate.
  g.add(at(label("1 HP · 230 V", 0.24, 0.1, "#2a3138", "#cfd4d8", "700 90px sans-serif"), 0.2, cy + 0.02, 0.274));
  // Volute casing, front cover and bolts.
  g.add(at(alongX(cyl(0.34, 0.34, 0.26, iron, 64)), -0.36, cy));
  g.add(at(alongX(cyl(0.36, 0.36, 0.05, iron, 64)), -0.5, cy));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    g.add(at(alongX(cyl(0.022, 0.022, 0.03, bolt, 6)), -0.53, cy + Math.cos(a) * 0.3, Math.sin(a) * 0.3));
  }
  g.add(at(alongX(cyl(0.07, 0.07, 0.03, dark, 24)), -0.545, cy));
  // Outlet pipe up, with flange and bolts; inlet pipe sideways.
  g.add(at(cyl(0.1, 0.1, 0.34, iron, 40), -0.36, cy + 0.42));
  g.add(at(cyl(0.16, 0.16, 0.04, iron, 40), -0.36, cy + 0.6));
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4; g.add(at(cyl(0.017, 0.017, 0.03, bolt, 8), -0.36 + Math.cos(a) * 0.12, cy + 0.625, Math.sin(a) * 0.12)); }
  g.add(at(alongX(cyl(0.1, 0.1, 0.3, iron, 40)), -0.7, cy - 0.12));
  g.add(at(alongX(cyl(0.16, 0.16, 0.04, iron, 40)), -0.86, cy - 0.12));
  return g;
}

// ---- Impact drill, 13 mm ------------------------------------------------------------------------------------------

function drill() {
  const g = new THREE.Group();
  const orange = phys("#e8590c", { roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const black = phys("#16181b", { roughness: 0.62 });
  const rubber = phys("#101215", { roughness: 0.85 });
  const chrome = steel("#d6dadd", 0.2);
  const cy = 0.64;
  // Lathes stand on y; lay them along +x.
  const turn = <T extends THREE.Object3D>(o: T) => ((o.rotation.z = -Math.PI / 2), o);

  // Main housing: a smooth tapered shell, orange, with a black motor cap at the back.
  const shell: [number, number][] = [[0, -0.28], [0.15, -0.28], [0.19, -0.2], [0.2, -0.05], [0.185, 0.2], [0.15, 0.4], [0.125, 0.48], [0.1, 0.5]];
  g.add(at(turn(lathe(shell, orange, 64)), 0, cy));
  const cap: [number, number][] = [[0, -0.56], [0.12, -0.56], [0.17, -0.5], [0.185, -0.4], [0.19, -0.3], [0.15, -0.28], [0, -0.28]];
  g.add(at(turn(lathe(cap, black, 64)), 0, cy));
  for (let i = 0; i < 6; i++) g.add(at(rbox(0.03, 0.016, 0.34, black, 0.006, 1), -0.4 + i * 0.035, cy, 0)); // vent slots
  g.add(at(turn(lathe([[0.121, 0], [0.19, 0], [0.19, 0.045], [0.121, 0.045]], rubber, 48)), 0.2, cy)); // rubber band
  // Pistol grip with ribbed rubber, a trigger and a direction switch.
  const grip = rbox(0.21, 0.58, 0.2, rubber, 0.08, 6);
  grip.rotation.z = 0.12;
  g.add(at(grip, -0.04, cy - 0.45));
  g.add(at(rbox(0.07, 0.15, 0.06, black, 0.02, 3), 0.09, cy - 0.26, 0));
  g.add(at(rbox(0.01, 0.1, 0.062, orange, 0.003, 1), 0.122, cy - 0.26, 0));
  g.add(at(rbox(0.05, 0.035, 0.07, orange, 0.012, 3), 0, cy - 0.15, 0.13));
  // Mains cord from the foot of the grip.
  const curve = new THREE.CatmullRomCurve3([V3(-0.09, cy - 0.76, 0), V3(-0.14, cy - 0.86, 0.02), V3(-0.28, cy - 0.9, 0.1), V3(-0.5, cy - 0.9, 0.24)]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.018, 8), rubber));
  // Keyed chuck: steel body, geared collar, jaws, and a bit with a spiral flute.
  g.add(at(turn(lathe([[0, 0], [0.11, 0], [0.125, 0.03], [0.125, 0.16], [0.1, 0.2], [0.05, 0.2]], chrome, 48)), 0.5, cy));
  g.add(at(alongX(cyl(0.128, 0.128, 0.05, phys("#3a3f45", { metalness: 0.9, roughness: 0.35 }), 28)), 0.545, cy));
  g.add(at(alongX(cyl(0.048, 0.048, 0.1, chrome, 24)), 0.69, cy));
  g.add(at(alongX(cyl(0.022, 0.022, 0.5, steel("#a7adb3", 0.25), 24)), 0.88, cy));
  const helix: THREE.Vector3[] = [];
  for (let i = 0; i <= 60; i++) { const t = i / 60, a = t * Math.PI * 9; helix.push(V3(0.7 + t * 0.4, cy + Math.cos(a) * 0.022, Math.sin(a) * 0.022)); }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix), 120, 0.009, 6), steel("#c2c8cd", 0.2)));
  // Side handle with a clamp ring.
  g.add(at(turn(lathe([[0.16, 0], [0.2, 0], [0.2, 0.05], [0.16, 0.05]], black, 40)), 0.36, cy));
  const side = cyl(0.036, 0.04, 0.36, rubber, 24);
  side.rotation.x = Math.PI / 2 + 0.5;
  g.add(at(side, 0.36, cy - 0.1, 0.27));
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
    try {
      const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); // Blender exports can be meshopt-compressed
      const scene = (await loader.loadAsync(`/models/${key}.glb`)).scene;
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        const mat = m.material as THREE.MeshStandardMaterial;
        if (mat.map) { mat.map.anisotropy = 8; mat.map.colorSpace = THREE.SRGBColorSpace; }
        mat.side = THREE.FrontSide;
      });
      return scene;
    } catch { /* use the built model */ }
  }
  return BUILD[key]();
}
