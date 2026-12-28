"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { CATEGORIES, PRODUCTS, SHOP, type Category } from "@/data/site";

// The shop's price now. An old or missing price is never shown; the card then says to see it in the shop.
async function fetchPrice(id: string): Promise<number | null> {
  try {
    const response = await fetch(`/api/products/${id}`, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) return null;
    const { data } = await response.json();
    const price = data?.effectivePrice ?? data?.price;
    return typeof price === "number" && price > 0 && data.isActive !== false && data.notForSelling !== true ? price : null;
  } catch {
    return null;
  }
}

export default function Products() {
  const [category, setCategory] = useState<Category | null>(null);
  const [prices, setPrices] = useState<Record<string, number | null>>({});

  useEffect(() => {
    let gone = false;
    PRODUCTS.forEach(async ({ id }) => {
      const price = await fetchPrice(id);
      if (!gone) setPrices((now) => ({ ...now, [id]: price }));
    });
    return () => { gone = true; };
  }, []);

  const label = (id: string) => {
    if (!(id in prices)) return "\u00a0"; // still loading: keeps the line's height
    const price = prices[id];
    return price === null ? "See price" : `Rs. ${price.toLocaleString("en-LK")}`;
  };

  return (
    <section id="sell">
      <div className="row">
        <div>
          <h2>Real prices before you click.</h2>
          <p className="lead">A few picks from the shop. The full range is on buy.ebee.lk.</p>
        </div>
        <div className="tabs" role="group" aria-label="Filter products">
          <button type="button" aria-pressed={!category} onClick={() => setCategory(null)}>All</button>
          {CATEGORIES.map((c) => <button key={c.key} type="button" aria-pressed={category === c.key} onClick={() => setCategory(c.key)}>{c.label}</button>)}
        </div>
      </div>
      <div className="grid">
        {PRODUCTS.map((p) => (
          <a key={p.id} className="product" href={`${SHOP}product/${p.id}`} hidden={category !== null && category !== p.category}>
            <div className="product-photo" style={{ background: p.tint }}>
              <Image src={`/products/${p.id}.webp`} alt="" fill sizes="(max-width: 980px) 50vw, 300px" style={{ objectFit: p.cover ? "cover" : "contain" }} />
            </div>
            <div className="product-text"><h3>{p.name}</h3><b>{label(p.id)}</b></div>
          </a>
        ))}
      </div>
      <a className="btn more" href={SHOP}>See all products</a>
    </section>
  );
}
