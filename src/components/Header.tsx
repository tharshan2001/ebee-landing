"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AGENT_PORTAL } from "@/data/site";
import HeaderShop from "./HeaderShop";
import Menu from "./Menu";

const LINKS: [string, string][] = [
  ["#sell", "What we sell"],
  ["#work", "How it works"],
  ["#portal", "Agents"],
  ["#about", "About"],
  ["#contact", "Contact"],
];

export default function Header() {
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState("");
  const [dark, setDark] = useState(false);
  const lastY = useRef(0);
  const lock = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY;
    const syncTone = () => {
      const sections = Array.from(document.querySelectorAll<HTMLElement>("main section"));
      const underBar = sections.find((section) => {
        const rect = section.getBoundingClientRect();
        return rect.top <= 1 && rect.bottom > 1;
      });
      setDark(underBar?.classList.contains("dark") ?? false);
    };
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastY.current;
      lastY.current = y;
      syncTone();
      if (Date.now() < lock.current) return;
      const bar = document.querySelector<HTMLElement>(".top");
      if (bar && bar.contains(document.activeElement)) { setHidden(false); return; }
      if (y < 80 || dy < -8) setHidden(false);
      else if (dy > 8 && y > 160) setHidden(true);
    };
    const onHash = () => { lock.current = Date.now() + 700; setHidden(false); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", syncTone);
    window.addEventListener("hashchange", onHash);
    syncTone();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", syncTone);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  useEffect(() => {
    const ids = LINKS.map(([href]) => href.slice(1));
    const sections = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!sections.length) return;
    const seen = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        setActive(id);
      });
    }, { rootMargin: "-20% 0px -55% 0px", threshold: 0 });
    sections.forEach((s) => seen.observe(s));
    const top = () => {
      if (window.scrollY < 120) { setActive(""); setDark(false); }
    };
    window.addEventListener("scroll", top, { passive: true });
    top();
    return () => { seen.disconnect(); window.removeEventListener("scroll", top); };
  }, []);

  return (
    <header className={`top${hidden ? " is-hidden" : ""}${dark ? " is-dark" : ""}`}>
      <a className="logo" href="#top" onClick={() => { lock.current = Date.now() + 700; setHidden(false); }}>
        <Image src="/mark.svg" alt="" width={44} height={36} />
        Ebee
      </a>
      <nav aria-label="Main">
        {LINKS.map(([href, label]) => {
          const id = href.slice(1);
          return (
            <a key={href} href={href} aria-current={active === id ? "true" : undefined} className={active === id ? "is-active" : undefined} onClick={() => { lock.current = Date.now() + 700; setHidden(false); }}>
              {label}
            </a>
          );
        })}
      </nav>
      <div className="top-end">
        <HeaderShop />
        <Menu links={[...LINKS, [AGENT_PORTAL, "Agent sign in"]]} onNavigate={() => { lock.current = Date.now() + 700; setHidden(false); }} />
      </div>
    </header>
  );
}
