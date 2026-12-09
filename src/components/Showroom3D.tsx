"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { img, type Piece } from "@/data/site";

// x/y/z in scene units (further back = smaller and slower), w = card width, ry = tilt.
const SLOTS = [
  { x: -2.3, y: 1.15, z: -0.2, w: 2.3, ry: 0.24 },
  { x: 0.9, y: 1.55, z: -1.2, w: 1.7, ry: -0.1 },
  { x: 2.9, y: 0.7, z: -0.6, w: 1.9, ry: -0.22 },
  { x: -1.1, y: -1.15, z: 0.7, w: 2.1, ry: 0.16 },
  { x: 1.9, y: -1.35, z: 0.3, w: 2.2, ry: -0.2 },
  { x: -3.6, y: -0.5, z: -1.6, w: 1.5, ry: 0.28 },
];

// Real product photos on floating cards. The camera follows the pointer and the scroll.
export default function Showroom3D({ pieces, onReady }: { pieces: Piece[]; onReady: () => void }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
    } catch { return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.domElement.setAttribute("aria-hidden", "true");
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
    const world = new THREE.Group();
    scene.add(world);

    const canvas2d = (draw: (c: CanvasRenderingContext2D) => void) => {
      const c = document.createElement("canvas"); c.width = c.height = 128;
      draw(c.getContext("2d")!); return new THREE.CanvasTexture(c);
    };
    const alphaMap = canvas2d((x) => { x.fillStyle = "#000"; x.fillRect(0, 0, 128, 128); x.fillStyle = "#fff"; x.beginPath(); x.roundRect(2, 2, 124, 124, 16); x.fill(); });
    const shadowMap = canvas2d((x) => { const g = x.createRadialGradient(64, 64, 6, 64, 64, 64); g.addColorStop(0, "rgba(16,34,49,.32)"); g.addColorStop(1, "rgba(16,34,49,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
    const disposables: { dispose(): void }[] = [alphaMap, shadowMap];

    const cards: { group: THREE.Group; base: { x: number; y: number; z: number }; phase: number }[] = [];
    let cancelled = false, loaded = 0;
    const loader = new THREE.TextureLoader();
    const total = Math.min(pieces.length, SLOTS.length);

    pieces.slice(0, total).forEach((piece, i) => {
      const s = SLOTS[i];
      loader.load(img(piece.id), (tex) => {
        if (cancelled) { tex.dispose(); return; }
        tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
        const ratio = tex.image.height / tex.image.width;
        const group = new THREE.Group();
        const card = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.w * ratio), new THREE.MeshBasicMaterial({ map: tex, alphaMap, transparent: true }));
        const shadow = new THREE.Mesh(new THREE.PlaneGeometry(s.w * 1.5, s.w * ratio * 1.5), new THREE.MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false }));
        shadow.position.set(0.14, -0.2, -0.05);
        group.add(shadow, card);
        group.position.set(s.x, s.y, s.z); group.rotation.y = s.ry;
        world.add(group);
        cards.push({ group, base: { x: s.x, y: s.y, z: s.z }, phase: i * 1.7 });
        disposables.push(tex, card.geometry, card.material, shadow.geometry, shadow.material);
        // Cards arrive from deep in the scene, one after another.
        if (!still) gsap.from(group.position, { z: s.z - 6, y: s.y - 1.2, duration: 1.6, delay: 0.15 * i, ease: "power3.out" });
        if (!still) gsap.from(group.scale, { x: 0.4, y: 0.4, duration: 1.4, delay: 0.15 * i, ease: "power3.out" });
        if (++loaded === total) onReady();
        if (still) render();
      });
    });

    const size = () => {
      const { width, height } = el.getBoundingClientRect();
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      camera.position.z = camera.aspect < 0.8 ? 17 : camera.aspect < 1.2 ? 12.5 : 12.5;
      camera.updateProjectionMatrix();
    };
    size();
    const ro = new ResizeObserver(() => { size(); if (still) render(); });
    ro.observe(el);

    const pointer = { x: 0, y: 0 }, eased = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => { pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1; };
    if (!still) addEventListener("pointermove", onMove, { passive: true });

    function render() { renderer.render(scene, camera); }
    let visible = true, raf = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const t = clock.getElapsedTime();
      eased.x += (pointer.x - eased.x) * 0.06; eased.y += (pointer.y - eased.y) * 0.06;
      const scroll = Math.min(scrollY / innerHeight, 1.2);
      world.rotation.y = eased.x * 0.2; world.rotation.x = eased.y * 0.1;
      camera.position.y = -scroll * 1.1;
      for (const c of cards) {
        c.group.position.x = c.base.x + eased.x * 0.35 * (c.base.z + 2.5);
        c.group.rotation.x = Math.sin(t * 0.5 + c.phase) * 0.035;
        c.group.position.y += (c.base.y + Math.sin(t * 0.7 + c.phase) * 0.1 - scroll * c.base.z * 0.6 - c.group.position.y) * 0.1;
      }
      render();
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);
    if (!still) tick();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf); removeEventListener("pointermove", onMove);
      ro.disconnect(); io.disconnect(); gsap.killTweensOf(world);
      cards.forEach((c) => { gsap.killTweensOf(c.group.position); gsap.killTweensOf(c.group.scale); });
      disposables.forEach((d) => d.dispose()); renderer.dispose(); renderer.domElement.remove();
    };
  }, [pieces, onReady]);

  return <div ref={host} className="stage" />;
}
