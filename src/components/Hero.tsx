"use client";
import dynamic from "next/dynamic";
import { CATALOGUE, HERO_PIECES, productsOver, text } from "@/data/site";

const Showroom3D = dynamic(() => import("./Showroom3D"), { ssr: false });

export default function Hero() {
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
      <div className="scene">
        <Showroom3D pieces={HERO_PIECES} />
      </div>
    </section>
  );
}
