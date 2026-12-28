"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { SHOP } from "@/data/site";

const LINKS = [["#sell", "Products"], ["#work", "How it works"], ["#agent", "Agents"], ["#showroom", "Showroom"], ["#contact", "Contact"]];

// On phones and tablets the links open from the menu button.
export default function Header() {
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !bar.current?.contains(e.target as Node)) setOpen(false);
    };
    addEventListener("keydown", away);
    addEventListener("pointerdown", away);
    return () => { removeEventListener("keydown", away); removeEventListener("pointerdown", away); };
  }, [open]);

  return (
    <header className="top" ref={bar}>
      <a className="logo" href="#top"><Image src="/mark.svg" alt="" width={39} height={32} />Ebee</a>
      <nav id="nav" className={open ? "open" : undefined} aria-label="Main" onClick={() => setOpen(false)}>
        {LINKS.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
      </nav>
      <div className="top-end">
        <a className="btn small" href={SHOP}>Shop now</a>
        <button type="button" className="menu" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}><i /><i /><i /></button>
      </div>
    </header>
  );
}
