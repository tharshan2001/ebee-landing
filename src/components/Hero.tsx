import Image from "next/image";
import content, { SHOP } from "@/data/site";

export default function Hero() {
  return (
    <section className="hero">
      <div>
        <h1>{content.headline}</h1>
        <p className="lead">{content.intro}</p>
        <div className="cta">
          <a className="btn" href={SHOP}>Shop now</a>
          <a className="btn ghost" href="#work">How it works</a>
        </div>
        <ul className="facts">{content.facts.map((f) => <li key={f.title}><b>{f.title}</b>{f.text}</li>)}</ul>
      </div>
      <div className="shot">
        <Image src="/hero.webp" alt="A teal 3+2+1 sofa set in a bright living room" width={1200} height={900} preload />
        <div className="proof">
          <h2>Recorded at your door</h2>
          <ul>
            {content.proof.map((p) => (
              <li key={p}><span className="tick"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6" /></svg></span>{p}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
