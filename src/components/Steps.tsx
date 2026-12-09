"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { STEPS, text } from "@/data/site";

// On a laptop the section pins and scroll moves through the four steps. On a phone it is a plain list.
export default function Steps() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current!;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 861px) and (prefers-reduced-motion: no-preference)", () => {
      const items = gsap.utils.toArray<HTMLElement>(".step", el);
      gsap.set(items, { opacity: 0, y: 40 });
      gsap.set(items[0], { opacity: 1, y: 0 });
      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: { trigger: el, start: "top top", end: () => `+=${innerHeight * 3}`, pin: true, scrub: 0.6, anticipatePin: 1 },
      });
      items.forEach((it, i) => {
        if (i === 0) return;
        tl.to(items[i - 1], { opacity: 0, y: -40, duration: 1 }, i)
          .to(it, { opacity: 1, y: 0, duration: 1 }, i)
          .to(".bar i", { scaleX: (i + 1) / items.length, duration: 1, ease: "none" }, i);
      });
      gsap.set(".bar i", { scaleX: 1 / items.length });
    });
    return () => mm.revert();
  }, []);
  return (
    <section className="steps" id="work" ref={root}>
      <div className="steps-in">
        <p className="eyebrow">How we work</p>
        <h2>{text("service_intro") || "From the first message to your doorstep."}</h2>
        <div className="steplist">
          {STEPS.map((s, i) => (
            <div className="step" key={i}><span className="num">0{i + 1}</span><p>{s}</p></div>
          ))}
        </div>
        <div className="bar" aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}
