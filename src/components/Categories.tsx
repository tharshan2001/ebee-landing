"use client";
import { useState } from "react";
import Image from "next/image";
import { SHOP, CATEGORIES, img, productsOver } from "@/data/site";

export default function Categories() {
  const [active, setActive] = useState(0);
  const current = CATEGORIES[active];

  return (
    <section className="block" id="sell">
      <div className="head">
        <p className="eyebrow">The range</p>
        <h2>Everything for the home, in one place.</h2>
        <p className="lead">Over {productsOver} products. Prices are in our online shop.</p>
      </div>
      <div className="range">
        <div className="range-list" role="tablist" aria-label="Product ranges" aria-orientation="vertical">
          {CATEGORIES.map((c, i) => (
            <button
              key={c.key}
              type="button"
              role="tab"
              aria-selected={active === i}
              aria-controls="range-preview"
              id={`range-tab-${c.key}`}
              className={`range-item${active === i ? " on" : ""}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
            >
              <span className="range-num">0{i + 1}</span>
              <span className="range-name">{c.title}</span>
              <span className="range-mark" aria-hidden="true" />
            </button>
          ))}
        </div>
        <a className="range-preview" id="range-preview" role="tabpanel" aria-labelledby={`range-tab-${current.key}`} href={SHOP}>
          <div className="range-frame">
            {CATEGORIES.map((c, i) => (
              <div className={`range-shot${active === i ? " on" : ""}`} key={c.key} aria-hidden={active !== i}>
                <Image src={img(c.piece.id)} alt={c.piece.name} width={900} height={900} sizes="(max-width: 860px) 92vw, 46vw" />
              </div>
            ))}
          </div>
          <div className="range-copy">
            <p className="range-kicker"><span className="range-kicker-num">0{active + 1}</span><span className="range-kicker-rule" aria-hidden="true" /><span>{current.title}</span></p>
            <p className="range-desc">{current.text}</p>
            <span className="range-cta">See products and prices <span aria-hidden="true">→</span></span>
          </div>
        </a>
      </div>
    </section>
  );
}
