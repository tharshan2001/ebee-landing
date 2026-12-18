"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useState } from "react";
import { HERO_PIECES, SHOP, img, productsOver, text } from "@/data/site";

const Showroom3D = dynamic(() => import("./Showroom3D"), { ssr: false });

export default function Hero() {
  const [show3d, setShow3d] = useState(false);
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = matchMedia("(pointer: coarse)");
    const update = () => setShow3d(!reduce.matches && !coarse.matches);
    update();
    reduce.addEventListener("change", update);
    coarse.addEventListener("change", update);
    return () => { reduce.removeEventListener("change", update); coarse.removeEventListener("change", update); };
  }, []);

  return (
    <section className="hero" id="top">
      <div className="hero-copy">
        <p className="eyebrow">Ebee Sri Lanka</p>
        <h1>{text("headline")}</h1>
        <p className="sub">{text("intro")}</p>
        <div className="cta">
          <a className="btn" href={SHOP}>Shop now</a>
          <a className="btn ghost" href="#work">How it works</a>
        </div>
        <p className="count"><b>{productsOver}+</b> products, prices online</p>
      </div>
      <div className="scene">
        {!show3d ? (
          <div className="scene-fallback">
            <Image src={img(HERO_PIECES[0].id)} alt="Ebee household products" width={900} height={900} priority sizes="(max-width: 860px) 92vw, 46vw" />
          </div>
        ) : (
          <Showroom3D pieces={HERO_PIECES} />
        )}
      </div>
    </section>
  );
}
