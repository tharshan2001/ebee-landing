"use client";
import { useEffect, useState } from "react";
import { SHOP } from "@/data/site";

// The header's "Shop now" waits until the hero's own button has scrolled away, so the first screen has only one.
export default function HeaderShop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const hero = document.querySelector("#top .cta");
    if (!hero) return;
    const seen = new IntersectionObserver(([entry]) => setShow(!entry.isIntersecting));
    seen.observe(hero);
    return () => seen.disconnect();
  }, []);
  return <a className={`btn small head-shop${show ? " on" : ""}`} href={SHOP}>Shop now</a>;
}
