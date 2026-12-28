"use client";
import { useEffect, useState } from "react";

// The header links on phones and tablets, where there is no room to show them in a row.
export default function Menu({ links, onNavigate }: { links: [href: string, label: string][]; onNavigate?: () => void }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !(e.target as Element).closest(".menu")) setOpen(false);
    };
    addEventListener("keydown", away);
    addEventListener("pointerdown", away);
    return () => { removeEventListener("keydown", away); removeEventListener("pointerdown", away); };
  }, [open]);
  return (
    <div className="menu">
      <button type="button" aria-expanded={open} aria-controls="menu-links" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
        <i /><i /><i />
      </button>
      <nav id="menu-links" aria-label="Sections" hidden={!open}>
        {links.map(([href, label]) => <a key={href} href={href} onClick={() => { setOpen(false); onNavigate?.(); }}>{label}</a>)}
      </nav>
    </div>
  );
}
