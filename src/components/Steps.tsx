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

// Four steps, each with its own picture. On a laptop the section pins and scroll plays the pictures; on a phone it is a plain list.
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

      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: { trigger: el, start: "top top", end: () => `+=${innerHeight * 3.4}`, pin: true, scrub: 0.6, anticipatePin: 1 },
      });

      // Step 1: browse the catalogue, tap a product.
      tl.to(cursor, { x: tx, y: ty, duration: 0.5 }, 0.15)
        .to(".pick-ring", { autoAlpha: 1, scale: 1, duration: 0.2 }, 0.6)
        .to(".pick-chip", { autoAlpha: 1, y: 0, duration: 0.2 }, 0.68)
        .to(cursor, { autoAlpha: 0, duration: 0.1 }, 0.9);
      // Step 2: a short conversation.
      tl.to(".chat > *", { autoAlpha: 1, y: 0, duration: 0.18, stagger: 0.2 }, 1.15);
      // Step 3: the van drives in, stops at the house, and the courier takes the parcel to the door.
      tl.to(progress, { p: 1, duration: 0.72, ease: "none", onUpdate: () => drawDelivery(scene, progress.p) }, 2.05);
      // Step 4: the record is filled in, line by line.
      tl.to(".ledger li", { autoAlpha: 1, x: 0, duration: 0.2, stagger: 0.22 }, 3.1)
        .to(".tick path", { strokeDashoffset: 0, duration: 0.2, stagger: 0.22 }, 3.2);

      // Cross-fade between steps, and fill the progress bar.
      steps.forEach((s, i) => {
        if (i > 0) {
          tl.to(steps[i - 1], { autoAlpha: 0, y: -30, duration: 0.3 }, i - 0.15)
            .fromTo(s, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.3 }, i - 0.05);
        }
        tl.to(".bar i", { scaleX: (i + 1) / steps.length, duration: 1, ease: "none" }, i);
      });
      gsap.set(".bar i", { scaleX: 1 / steps.length });
      tl.set({}, {}, 4); // timeline lasts exactly four steps
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="steps" id="work" ref={root}>
      <div className="steps-in">
        <p className="eyebrow">How we work</p>
        <h2>{text("service_intro") || "From the first message to your doorstep."}</h2>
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
