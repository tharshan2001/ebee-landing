"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HERO_PIECES, STEPS, img, text } from "@/data/site";

const TITLES = ["Pick", "Confirm", "Deliver", "Pay"];
const ROUTE = "M50 262 C 170 262, 190 110, 310 140 S 470 240, 550 78";

// Four steps, each with its own picture. On a laptop the section pins and scroll plays the pictures; on a phone it is a plain list.
export default function Steps() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current!;
    const q = <T extends Element = HTMLElement>(s: string) => gsap.utils.toArray<T>(s, el);

    // The truck sits on its route; scrolling drives it along.
    const path = el.querySelector<SVGPathElement>(".route-line")!;
    const truck = el.querySelector<SVGGElement>(".truck")!;
    const len = path.getTotalLength();
    const place = (p: number) => {
      const a = path.getPointAtLength(len * p), b = path.getPointAtLength(Math.min(len, len * p + 2));
      truck.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${(Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI})`);
    };
    place(0.55);

    const mm = gsap.matchMedia();
    mm.add("(min-width: 861px) and (prefers-reduced-motion: no-preference)", () => {
      const steps = q(".step");
      gsap.set(steps, { autoAlpha: 0 });
      gsap.set(steps[0], { autoAlpha: 1 });

      // Starting states for the pictures.
      gsap.set(".chat > *", { autoAlpha: 0, y: 18 });
      gsap.set(".tick path", { strokeDashoffset: 30 });
      gsap.set(".ledger li", { autoAlpha: 0, x: 24 });
      gsap.set(".pick-ring", { autoAlpha: 0, scale: 0.9 });
      gsap.set(".pick-chip", { autoAlpha: 0, y: 8 });
      gsap.set(".arrive", { autoAlpha: 0, scale: 0.8 });
      const progress = { p: 0 };
      place(0);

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
      // Step 3: the truck drives the route and arrives.
      tl.to(progress, { p: 1, duration: 0.85, ease: "none", onUpdate: () => place(progress.p) }, 2.1)
        .to(".arrive", { autoAlpha: 1, scale: 1, duration: 0.2, ease: "back.out(2)" }, 2.9);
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

  const pieces = HERO_PIECES.slice(0, 6);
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
                {pieces.map((p, i) => (
                  <div key={p.id} className={`pcard${i === 0 ? " chosen" : ""}`}>
                    <Image src={img(p.id)} alt="" width={240} height={180} />
                    {i === 0 && <><i className="pick-ring" /><em className="pick-chip">Selected</em></>}
                  </div>
                ))}
              </div>
              <svg className="cursor" width="30" height="30" viewBox="0 0 24 24"><path d="M5 3l14 8-6 2 4 7-3 1.5-4-7-5 4z" fill="#fff" stroke="#102a3f" strokeWidth="1.4" strokeLinejoin="round" /></svg>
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
              <svg className="map" viewBox="0 0 600 340">
                <defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="rgba(255,255,255,.07)" /></pattern></defs>
                <rect width="600" height="340" rx="22" fill="url(#grid)" />
                <path className="route-bed" d={ROUTE} />
                <path className="route-line" d={ROUTE} />
                <g transform="translate(50 262)"><circle r="16" fill="#fff" /><path d="M-7 4V-3l7-6 7 6V4z" fill="#102a3f" /></g>
                <g className="home" transform="translate(550 78)"><circle r="20" fill="#ffc61a" /><path d="M-9 6V-3l9-8 9 8V6z" fill="#102a3f" /><rect x="-3" y="-1" width="6" height="7" fill="#ffc61a" /></g>
                <g className="arrive" transform="translate(550 38)"><rect x="-62" y="-16" width="124" height="28" rx="14" fill="#fff" /><text textAnchor="middle" y="3" fontSize="13" fontWeight="700" fill="#102a3f">Delivered</text></g>
                <g className="truck">
                  <rect x="-22" y="-15" width="30" height="22" rx="4" fill="#fff" />
                  <path d="M8 -9h10l8 8v8H8z" fill="#ffc61a" />
                  <circle cx="-10" cy="9" r="5" fill="#102a3f" stroke="#fff" strokeWidth="2" /><circle cx="16" cy="9" r="5" fill="#102a3f" stroke="#fff" strokeWidth="2" />
                </g>
              </svg>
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
                      <svg className="tick" width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="12" fill="#ffc61a" /><path d="M7 13.5l4 4 8-9" fill="none" stroke="#102a3f" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="30" /></svg>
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
