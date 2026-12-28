"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

// All of the page's motion outside the hero scene and "How we work". Each section moves in a way that suits what it shows.
export default function Motion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const mm = gsap.matchMedia();
    mm.add({ wide: "(min-width: 861px)", calm: "(prefers-reduced-motion: reduce)", all: "(min-width: 0px)" }, (context) => {
      const { wide, calm } = context.conditions as { wide: boolean; calm: boolean };
      if (calm) return;
      const once = (trigger: Element | string, start = "top 82%") => ({ trigger, start, once: true });
      // Moves with the scroll, both ways, while its section crosses the screen.
      const drift = (target: gsap.TweenTarget, trigger: Element, from: gsap.TweenVars, to: gsap.TweenVars) =>
        gsap.fromTo(target, from, { ...to, ease: "none", scrollTrigger: { trigger, start: "top bottom", end: "bottom top", scrub: 0.6 } });

      // Headlines rise line by line from behind their own baseline.
      const lines = (el: Element, vars: gsap.TweenVars) =>
        SplitText.create(el, { type: "lines", mask: "lines", linesClass: "ln", autoSplit: true, onSplit: (s) => gsap.from(s.lines, { yPercent: 110, duration: 1, ease: "power4.out", stagger: 0.09, ...vars }) });
      // Skipped on a slow load, where hiding words already on screen would look like a fault.
      if (performance.now() < 2500) {
        lines(document.querySelector(".hero h1")!, { delay: 0.1 });
        gsap.from(".hero .sub, .hero .cta, .hero .count", { y: 24, autoAlpha: 0, duration: 0.8, ease: "power3.out", stagger: 0.12, delay: 0.45 });
      }
      gsap.utils.toArray<Element>("main section:not(.who):not(.steps) h2").forEach((h) => lines(h, { scrollTrigger: once(h, "top 88%") }));

      // The hero words leave a little faster than the page.
      gsap.to(".hero-copy", { y: wide ? -90 : -40, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

      // Categories and photographs open like shutters.
      const open = (targets: string, trigger: string) =>
        gsap.fromTo(targets, { clipPath: "inset(100% 0% 0% 0% round 20px)" }, { clipPath: "inset(0% 0% 0% 0% round 20px)", duration: 1.1, ease: "power4.inOut", stagger: 0.1, scrollTrigger: once(trigger), clearProps: "clipPath" });
      open(".range-list > *, .range-preview", ".range");
      open(".shot", ".shots");

      // Each photograph slides inside its frame, so the showroom has depth.
      gsap.utils.toArray<Element>(".shot").forEach((shot) => drift(shot.querySelector("img"), shot, { yPercent: -7 }, { yPercent: 7 }));

      // The two phones travel at different speeds.
      gsap.utils.toArray<Element>(".phones").forEach((pair) => {
        const [a, b] = pair.children;
        drift(a, pair, { y: wide ? 70 : 30 }, { y: wide ? -50 : -20 });
        drift(b, pair, { y: wide ? 150 : 60 }, { y: wide ? -100 : -40 });
      });

      // "Who we are" lights up word by word as it is read, while the mascot floats up.
      SplitText.create(".who h2", { type: "words", autoSplit: true, onSplit: (s) => gsap.from(s.words, { opacity: 0.14, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ".who", start: "top 75%", end: "center 55%", scrub: true } }) });
      drift(".buzz", document.querySelector(".who")!, { y: 80, rotation: -6 }, { y: -60, rotation: 6 });

      // The order records are filed one after another; contact rows slide in.
      gsap.from(".why > div", { y: 70, autoAlpha: 0, rotationX: -35, transformPerspective: 800, transformOrigin: "50% 0%", duration: 0.9, ease: "back.out(1.3)", stagger: 0.14, scrollTrigger: once(".why"), clearProps: "all" });
      gsap.from(".ways li", { x: -40, autoAlpha: 0, duration: 0.7, ease: "power3.out", stagger: 0.1, scrollTrigger: once(".ways", "top 85%") });
    });
    return () => mm.revert();
  }, []);
  return null;
}
