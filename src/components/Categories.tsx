"use client";
import { useState } from "react";
import Image from "next/image";
import { SHOP, CATEGORIES, img, productsOver } from "@/data/site";

// Photo strips: one is open wide, the rest are narrow. Hover (or tap) opens another.
export default function Categories() {
  const [open, setOpen] = useState(0);
  return (
    <section className="block" id="sell">
      <div className="head">
        <h2>Everything for the home, in one place.</h2>
        <p className="lead">Over {productsOver} products. Prices are in our online shop.</p>
      </div>
      <div className="strips">
        {CATEGORIES.map((c, i) => (
          <a key={c.key} href={SHOP} className={`strip${open === i ? " open" : ""}`}
            onMouseEnter={() => setOpen(i)} onFocus={() => setOpen(i)} onClick={(e) => { if (open !== i) { e.preventDefault(); setOpen(i); } }}>
            <Image src={img(c.piece.id)} alt="" width={640} height={480} sizes="(max-width: 800px) 90vw, 40vw" />
            <span className="strip-label">{c.title}</span>
            <span className="strip-body"><b>{c.title}</b><span>{c.text}</span><em>See products and prices →</em></span>
          </a>
        ))}
      </div>
    </section>
  );
}
