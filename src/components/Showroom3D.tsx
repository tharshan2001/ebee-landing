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

// Real 3D products, lit by a soft studio environment. They sway with the pointer and rise with the scroll.
export default function Showroom3D({ pieces, onReady }: { pieces: Piece[]; onReady: () => void }) {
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

    const items: { group: THREE.Group; base: { x: number; y: number; z: number }; ry: number; phase: number }[] = [];
    let cancelled = false, built = 0;
    const total = Math.min(pieces.length, SLOTS.length);

    pieces.slice(0, total).forEach((piece, i) => {
      const s = SLOTS[i];
      if (!piece.model) { if (++built === total) onReady(); return; }
      loadModel(piece.model).then((model) => {
        if (cancelled) return;
        const holder = fit(model, s.size);
        const group = new THREE.Group();
        group.add(holder);
        const shadow = new THREE.Mesh(
          new THREE.PlaneGeometry(s.size * 1.5, s.size * 1.1),
          new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
        );
        shadow.rotation.x = -Math.PI / 2;
        shadow.position.y = 0.005;
        group.add(shadow);
        group.position.set(s.x, s.y, s.z);
        world.add(group);
        items.push({ group, base: { x: s.x, y: s.y, z: s.z }, ry: s.ry, phase: i * 1.7 });
        if (!still) {
          gsap.from(group.position, { y: s.y - 3, z: s.z - 5, duration: 1.6, delay: 0.14 * i, ease: "power3.out" });
          gsap.from(group.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 1.4, delay: 0.14 * i, ease: "back.out(1.4)" });
        }
        if (++built === total) { onReady(); if (still) render(); }
      });
    });

    const size = () => {
      const { width, height } = el.getBoundingClientRect();
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      camera.position.z = camera.aspect < 0.8 ? 18 : camera.aspect < 1.2 ? 13.5 : 12.5;
      camera.updateProjectionMatrix();
    };
    size();
    const ro = new ResizeObserver(() => { size(); if (still) render(); });
    ro.observe(el);

    const pointer = { x: 0, y: 0 }, eased = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => { pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1; };
    if (!still) addEventListener("pointermove", onMove, { passive: true });

    function render() {
      camera.lookAt(0, 0.2, 0);
      renderer.render(scene, camera);
    }
    let visible = true, raf = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const t = clock.getElapsedTime();
      eased.x += (pointer.x - eased.x) * 0.06; eased.y += (pointer.y - eased.y) * 0.06;
      const scroll = Math.min(scrollY / innerHeight, 1.2);
      camera.position.y = 1.9 - scroll * 1.2;
      world.rotation.y = eased.x * 0.18;
      for (const it of items) {
        it.group.rotation.y = it.ry + Math.sin(t * 0.45 + it.phase) * 0.45 + eased.x * 0.5;
        it.group.position.x = it.base.x + eased.x * 0.3 * (it.base.z + 2.5);
        it.group.position.y += (it.base.y + Math.sin(t * 0.7 + it.phase) * 0.08 - scroll * it.base.z * 0.5 - it.group.position.y) * 0.1;
      }
      render();
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);
    if (!still) tick();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf); removeEventListener("pointermove", onMove);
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
  }, [pieces, onReady]);

  return <div ref={host} className="stage" />;
}
