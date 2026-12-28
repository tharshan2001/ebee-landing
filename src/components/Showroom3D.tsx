"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import type { Piece } from "@/data/site";
import { fit, loadModel } from "./models";

// x/y/z in scene units (further back = smaller and slower), size = largest side of the model, sway = turn range.
const SLOTS = [
  { x: -1.2, y: 1.1, z: -0.6, size: 1.9, ry: 0.5 },
  { x: 1.0, y: 2.0, z: -2.0, size: 1.5, ry: -0.3 },
  { x: 2.7, y: 0.9, z: -0.8, size: 1.8, ry: -0.6 },
  { x: -0.9, y: -1.4, z: 1.0, size: 2.3, ry: 0.15 },
  { x: 2.8, y: -1.5, z: 0.4, size: 1.9, ry: -0.5 },
  { x: 0.9, y: -0.4, z: -0.4, size: 2.1, ry: -0.35 },
];

// On phones the same arrangement is pulled in sideways and stretched upwards, to suit a tall screen.
const phone = () => matchMedia("(max-width: 600px)").matches;
const place = (s: { x: number; y: number }) => (phone() ? { x: (s.x - 0.8) * 0.82, y: s.y * 1.2 } : { x: s.x, y: s.y });

// A small photo studio used only for reflections: a bright top softbox and two side strips, so glossy parts get long, clean highlights.
function studio() {
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.BoxGeometry(60, 40, 60), new THREE.MeshBasicMaterial({ color: "#b9c1c8", side: THREE.BackSide })));
  const panel = (w: number, h: number, power: number, pos: [number, number, number], look: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide, toneMapped: false }));
    m.position.set(...pos); m.lookAt(...look); env.add(m);
  };
  panel(22, 16, 9, [0, 18, 4], [0, 0, 0]);   // top softbox
  panel(4, 26, 12, [-20, 6, 6], [0, 0, 0]);  // left strip
  panel(4, 22, 6, [20, 4, 4], [0, 0, 0]);    // right strip
  panel(30, 4, 3, [0, 3, 22], [0, 0, 0]);    // front fill
  return env;
}

const NAMES = { washer: "Washing machine", fridge: "Refrigerator", tv: "LED TV", cookware: "Cookware set", pump: "Water pump", drill: "Power drill" };

// Real 3D products, lit by a soft studio environment. They drift gently, rise with the scroll, and the one under the cursor grows.
export default function Showroom3D({ pieces }: { pieces: Piece[] }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch { return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.domElement.setAttribute("aria-hidden", "true");
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envMap = pmrem.fromScene(studio(), 0.03).texture;
    scene.environment = envMap;
    const key = new THREE.DirectionalLight("#ffffff", 1.4);
    key.position.set(-2.5, 12, 5);
    scene.add(key);

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
    const world = new THREE.Group();
    scene.add(world);

    // Soft contact shadow under each model.
    const sc = document.createElement("canvas");
    sc.width = sc.height = 128;
    const sx = sc.getContext("2d")!;
    const g = sx.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, "rgba(16,34,49,.42)"); g.addColorStop(1, "rgba(16,34,49,0)");
    sx.fillStyle = g; sx.fillRect(0, 0, 128, 128);
    const shadowTex = new THREE.CanvasTexture(sc);

    const items: { name: string; group: THREE.Group; lift: THREE.Group; base: { x: number; y: number; z: number }; slot: (typeof SLOTS)[number]; ry: number; phase: number; t: number; hot: number }[] = [];
    let cancelled = false, built = 0;
    const total = Math.min(pieces.length, SLOTS.length);

    pieces.slice(0, total).forEach((piece, i) => {
      const s = SLOTS[i];
      if (!piece.model) { built++; return; }
      loadModel(piece.model).then((model) => {
        if (cancelled) return;
        const holder = fit(model, s.size);
        const group = new THREE.Group();
        const lift = new THREE.Group(); // scaled on hover, so the entrance tween on the group is left alone
        lift.add(holder);
        group.add(lift);
        const shadow = new THREE.Mesh(
          new THREE.PlaneGeometry(s.size * 1.5, s.size * 1.1),
          new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
        );
        shadow.rotation.x = -Math.PI / 2;
        shadow.position.y = 0.005;
        group.add(shadow);
        // The pump sits low and dark on its base, so it gets a wider, deeper shadow with a tight dark core.
        if (piece.model === "pump") {
          shadow.scale.set(1.5, 1.5, 1);
          for (const [k, y] of [[0.95, 0.007], [0.65, 0.009]] as const) {
            const core = shadow.clone();
            core.scale.set(k, k * 0.8, 1);
            core.position.y = y;
            group.add(core);
          }
        }
        const at = place(s);
        group.position.set(at.x, at.y, s.z);
        world.add(group);
        items.push({ name: NAMES[piece.model as keyof typeof NAMES] ?? "", group, lift, base: { ...at, z: s.z }, slot: s, ry: s.ry, phase: i * 1.7, t: 0, hot: 0 });
        if (!still) {
          gsap.from(group.position, { y: at.y - 3, z: s.z - 5, duration: 1.6, delay: 0.14 * i, ease: "power3.out" });
          gsap.from(group.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 1.4, delay: 0.14 * i, ease: "back.out(1.4)" });
        }
        if (++built === total && still) render();
      });
    });

    const size = () => {
      const { width, height } = el.getBoundingClientRect();
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      // On phones the camera backs off just far enough for the widest pair of products to fit.
      camera.position.z = phone()
        ? Math.max(11.5, 10.6 / camera.aspect)
        : camera.aspect < 0.8 ? 18 : camera.aspect < 1.2 ? 13.5 : 12.5;
      for (const it of items) {
        Object.assign(it.base, place(it.slot));
        it.group.position.x = it.base.x;
        if (still) it.group.position.y = it.base.y;
      }
      camera.updateProjectionMatrix();
    };
    size();
    const ro = new ResizeObserver(() => { size(); if (still) render(); });
    ro.observe(el);

        // Which product is under the cursor. Only the product itself counts, not its floor shadow.
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    let hovered: (typeof items)[number] | null = null;
    const pick = (cx: number, cy: number) => {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((cx - r.left) / r.width) * 2 - 1, -(((cy - r.top) / r.height) * 2 - 1));
      ray.setFromCamera(ndc, camera);
      let best: (typeof items)[number] | null = null, bestD = Infinity;
      for (const it of items) {
        const hit = ray.intersectObject(it.lift, true)[0];
        if (hit && hit.distance < bestD) { bestD = hit.distance; best = it; }
      }
      hovered = best;
    };
    const onMove = (e: PointerEvent) => pick(e.clientX, e.clientY);

    // Name tag over the product under the cursor.
    const tag = document.createElement("div");
    tag.className = "ptag";
    tag.setAttribute("aria-hidden", "true");
    el.appendChild(tag);
    const box = new THREE.Box3(), top = new THREE.Vector3();
    let tagShown = false;
    const placeTag = () => {
      const it = hovered;
      if (!it || !it.name) { if (tagShown) { tag.classList.remove("on"); tagShown = false; } return; }
      box.setFromObject(it.lift);
      top.set((box.min.x + box.max.x) / 2, box.max.y, (box.min.z + box.max.z) / 2).project(camera);
      const r = renderer.domElement.getBoundingClientRect(), h = el.getBoundingClientRect();
      tag.style.transform = `translate(${(top.x * 0.5 + 0.5) * r.width + r.left - h.left}px, ${(-top.y * 0.5 + 0.5) * r.height + r.top - h.top - 10}px) translate(-50%, -100%)`;
      if (tag.textContent !== it.name) tag.textContent = it.name;
      if (!tagShown) { tag.classList.add("on"); tagShown = true; }
    };
    if (!still) { addEventListener("pointermove", onMove, { passive: true }); addEventListener("pointerdown", onMove, { passive: true }); }

    function render() {
      camera.lookAt(0, 0.2, 0);
      renderer.render(scene, camera);
    }
    let visible = true, raf = 0;
    const clock = new THREE.Clock();
    let last = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const t = clock.getElapsedTime();
      const scroll = Math.min(scrollY / innerHeight, 1.2);
      camera.position.y = 1.9 - scroll * 1.2;
      const dt = Math.min(t - last, 0.05); last = t;
      for (const it of items) {
        // The product under the cursor holds still and grows; the others keep drifting.
        const on = it === hovered;
        it.hot += ((on ? 1 : 0) - it.hot) * 0.14;
        if (!on) it.t += dt;
        it.lift.scale.setScalar(1 + it.hot * 0.22);
        it.group.rotation.y = it.ry + Math.sin(it.t * 0.45 + it.phase) * 0.45;
        it.group.position.x = it.base.x;
        it.group.position.y += (it.base.y + Math.sin(t * 0.7 + it.phase) * 0.08 - scroll * it.base.z * 0.5 - it.group.position.y) * 0.1;
      }
      placeTag();
      render();
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);
    if (!still) tick();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf); removeEventListener("pointermove", onMove); removeEventListener("pointerdown", onMove); tag.remove();
      ro.disconnect(); io.disconnect();
      items.forEach((it) => { gsap.killTweensOf(it.group.position); gsap.killTweensOf(it.group.scale); });
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => {
          const t = x as THREE.MeshPhysicalMaterial;
          [t.map, t.roughnessMap, t.bumpMap, t.emissiveMap].forEach((tx) => tx?.dispose());
          x.dispose();
        });
      });
      shadowTex.dispose(); envMap.dispose(); pmrem.dispose(); renderer.dispose(); renderer.domElement.remove();
    };
  }, [pieces]);

  return <div ref={host} className="stage" />;
}
