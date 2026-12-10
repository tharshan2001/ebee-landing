"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import settle from "./settle";

// Lenis makes the scroll one weighted motion; GSAP's ticker drives it so ScrollTrigger stays in step.
export default function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Wheel and touch are handled in settle(), so Lenis only animates the moves.
    const lenis = new Lenis({ lerp: 0.1, anchors: true, virtualScroll: () => false });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    const stopSettling = settle(lenis);
    return () => { stopSettling(); gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);
  return null;
}
