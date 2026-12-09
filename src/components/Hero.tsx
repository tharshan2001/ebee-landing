"use client";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import Image from "next/image";
import { CATALOGUE, HERO_PIECES, img, productsOver, text } from "@/data/site";

const Showroom3D = dynamic(() => import("./Showroom3D"), { ssr: false });

export default function Hero() {
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  return (
    <section className="hero" id="top">
      <div className="hero-copy">
        <p className="eyebrow">Ebee · Sri Lanka</p>
        <h1>{text("headline")}</h1>
        <p className="sub">{text("intro")}</p>
        <div className="cta">
          <a className="btn" href={CATALOGUE}>View catalogue</a>
          <a className="btn ghost" href="#agent">Become an agent</a>
        </div>
        <p className="count"><b>{productsOver}+</b> products, prices online</p>
      </div>
      <div className={`scene${ready ? " ready" : ""}`}>
        {/* Plain photos show until the 3D scene has loaded, and stay for visitors without WebGL. */}
        <div className="fallback" aria-hidden={ready}>
          {HERO_PIECES.slice(0, 4).map((p) => <Image key={p.id} src={img(p.id)} alt={p.name} width={300} height={225} priority />)}
        </div>
        <Showroom3D pieces={HERO_PIECES} onReady={onReady} />
      </div>
      <a className="scrollcue" href="#sell" aria-label="Scroll to what we sell">Scroll</a>
    </section>
  );
}
