"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { STEPS, text } from "@/data/site";
import DeliveryScene, { drawDelivery } from "./DeliveryScene";

const TITLES = ["Pick", "Confirm", "Deliver", "Pay"];
// Everyday products that are not shown in the hero, so the page does not repeat itself.
const PICKS = [
  { key: "mixer", name: "Mixer grinder" },
  { key: "kettle", name: "Whistling kettle" },
  { key: "induction", name: "Induction cooker" },
  { key: "iron", name: "Iron" },
];

// Four steps, each with its own picture. The section pins while the scroll moves between steps; without motion it is a plain list.
export default function Steps() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true }); // the phone address bar sliding away must not restart the pin
    const el = root.current!;
    const q = <T extends Element = HTMLElement>(s: string) => gsap.utils.toArray<T>(s, el);

    // The street scene is drawn from one number; without motion it rests on its final frame (van parked, parcel at the door).
    const scene = el.querySelector<SVGSVGElement>(".map")!;
    drawDelivery(scene, 1);

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const steps = q(".step");
      const dots = q<HTMLElement>(".step-dot");
      const count = el.querySelector<HTMLElement>(".step-count-now");
      const fill = el.querySelector<HTMLElement>(".step-progress-fill");
      gsap.set(steps, { autoAlpha: 0 });
      gsap.set(steps[0], { autoAlpha: 1 });

      // Starting states for the pictures.
      gsap.set(".chat > *", { autoAlpha: 0, y: 18 });
      gsap.set(".tick path", { strokeDashoffset: 30 });
      gsap.set(".ledger li", { autoAlpha: 0, x: 24 });
      gsap.set(".pick-ring", { autoAlpha: 0, scale: 0.9 });
      gsap.set(".pick-chip", { autoAlpha: 0, y: 8 });
      const progress = { p: 0 };
      drawDelivery(scene, 0);

      // Move the cursor onto the chosen product card.
      const stage = el.querySelector<HTMLElement>(".pick-stage")!;
      const chosen = el.querySelector<HTMLElement>(".pcard.chosen")!;
      const cursor = el.querySelector<HTMLElement>(".cursor")!;
      const sr = stage.getBoundingClientRect(), cr = chosen.getBoundingClientRect();
      const tx = cr.left - sr.left + cr.width * 0.55, ty = cr.top - sr.top + cr.height * 0.55;
      gsap.set(cursor, { x: sr.width * 0.9, y: sr.height * 0.95 });

      // Each step's picture is its own short animation, played on the clock so it always finishes.
      const art = steps.map(() => gsap.timeline({ paused: true, defaults: { ease: "power2.inOut" } }));
      // Step 1: browse the catalogue, tap a product.
      art[0].to(cursor, { x: tx, y: ty, duration: 0.6 }, 0.2)
        .to(".pick-ring", { autoAlpha: 1, scale: 1, duration: 0.25 }, 0.75)
        .to(".pick-chip", { autoAlpha: 1, y: 0, duration: 0.25 }, 0.85)
        .to(cursor, { autoAlpha: 0, duration: 0.2 }, 1.15);
      // Step 2: a short conversation.
      art[1].to(".chat > *", { autoAlpha: 1, y: 0, duration: 0.25, stagger: 0.28 }, 0.25);
      // Step 3: the van drives in, stops at the house, and the courier takes the parcel to the door.
      art[2].to(progress, { p: 1, duration: 1.4, ease: "none", onUpdate: () => drawDelivery(scene, progress.p) }, 0.2);
      // Step 4: the record is filled in, line by line.
      art[3].to(".ledger li", { autoAlpha: 1, x: 0, duration: 0.25, stagger: 0.28 }, 0.25)
        .to(".tick path", { strokeDashoffset: 0, duration: 0.25, stagger: 0.28 }, 0.4);

      // The scroll only chooses the step: the old one leaves, then the new one arrives and plays.
      let current = 0;
      const sync = (i: number, p: number) => {
        if (count) count.textContent = `0${i + 1}`;
        gsap.to(fill, { scaleX: Math.max(0.08, p), duration: 0.25, overwrite: true });
        dots.forEach((dot, k) => {
          dot.dataset.active = k === i ? "1" : "0";
          dot.dataset.done = k < i ? "1" : "0";
        });
      };
      const show = (i: number, p: number) => {
        sync(i, p);
        if (i === current) return;
        const back = i < current;
        current = i;
        steps.forEach((step, k) => {
          if (k === i) gsap.fromTo(step, { y: back ? -24 : 24 }, { autoAlpha: 1, y: 0, duration: 0.3, delay: 0.15, overwrite: true });
          else gsap.to(step, { autoAlpha: 0, duration: 0.15, overwrite: true });
        });
        art[i].restart();
      };
      sync(0, 0.08);

      const last = steps.length - 1;
      ScrollTrigger.create({ trigger: el, start: "top 55%", once: true, onEnter: () => { if (current === 0) art[0].play(); } });
      ScrollTrigger.create({
        trigger: el, start: "top top", end: () => `+=${innerHeight * 0.5 * last}`, pin: true, anticipatePin: 1,
        onUpdate: (self) => show(Math.round(self.progress * last), self.progress),
      });
    });
    return () => { gsap.killTweensOf(el.querySelectorAll(".step, .step-progress-fill")); mm.revert(); };
  }, []);

  return (
    <section className="steps" id="work" ref={root}>
      <div className="steps-in">
        <div className="steps-top">
          <p className="eyebrow">How it works</p>
          <h2>{text("service_intro") || "From the first message to your doorstep."}</h2>
          <div className="step-rail" aria-hidden="true">
            <span className="step-count"><span className="step-count-now">01</span> / 04</span>
            <div className="step-progress"><i className="step-progress-fill" /></div>
            <div className="step-dots">{TITLES.map((t, i) => <span key={t} className="step-dot" data-active={i === 0 ? "1" : "0"}>{t}</span>)}</div>
          </div>
        </div>
        <div className="steplist">
          {/* 1. Pick */}
          <div className="step">
            <div className="step-text"><span className="num">01</span><b className="chip">{TITLES[0]}</b><p>{STEPS[0]}</p></div>
            <div className="vis pick-stage" aria-hidden="true">
              <div className="pgrid">
                {PICKS.map((p, i) => (
                  <div key={p.key} className={`pcard${i === 0 ? " chosen" : ""}`}>
                    <Image src={`/products/more/${p.key}.webp`} alt="" width={320} height={240} />
                    {i === 0 && <><i className="pick-ring" /><em className="pick-chip">Selected</em></>}
                  </div>
                ))}
              </div>
              <svg className="cursor" width="30" height="30" viewBox="0 0 24 24"><path d="M5 3l14 8-6 2 4 7-3 1.5-4-7-5 4z" fill="#E0E3E8" stroke="#1E2329" strokeWidth="1.4" strokeLinejoin="round" /></svg>
            </div>
          </div>
          {/* 2. Confirm */}
          <div className="step">
            <div className="step-text"><span className="num">02</span><b className="chip">{TITLES[1]}</b><p>{STEPS[1]}</p></div>
            <div className="vis" aria-hidden="true">
              <div className="chat">
                <div className="bubble you"><small>You</small>I would like this one.</div>
                <div className="bubble agent"><small>Ebee agent</small>Confirmed. Here are the price and terms.</div>
                <div className="bubble you"><small>You</small>That works for me.</div>
                <div className="bubble agent"><small>Ebee agent</small>Our team will bring it to you.</div>
              </div>
            </div>
          </div>
          {/* 3. Deliver */}
          <div className="step">
            <div className="step-text"><span className="num">03</span><b className="chip">{TITLES[2]}</b><p>{STEPS[2]}</p></div>
            <div className="vis" aria-hidden="true">
              <DeliveryScene />
            </div>
          </div>
          {/* 4. Pay */}
          <div className="step">
            <div className="step-text"><span className="num">04</span><b className="chip">{TITLES[3]}</b><p>{STEPS[3]}</p></div>
            <div className="vis" aria-hidden="true">
              <div className="receipt">
                <header><b>Your order record</b><span>Kept by Ebee</span></header>
                <ul className="ledger">
                  {["Photo of the items", "Your signature", "Payment recorded"].map((t) => (
                    <li key={t}>
                      <svg className="tick" width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="12" fill="#FDC101" /><path d="M7 13.5l4 4 8-9" fill="none" stroke="#1E2329" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="30" /></svg>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
        <div className="bar" aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}
