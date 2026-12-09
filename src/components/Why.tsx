import { WHY } from "@/data/site";
import Reveal from "./Reveal";

export default function Why() {
  return (
    <section className="block dark" id="why">
      <Reveal className="head">
        <p className="eyebrow">Why Ebee</p>
        <h2>Every order is recorded, from our hands to yours.</h2>
      </Reveal>
      <Reveal className="why">
        {WHY.map((w, i) => (
          <div key={i}><span className="num">0{i + 1}</span><h3>{w.title}</h3><p>{w.text}</p></div>
        ))}
      </Reveal>
    </section>
  );
}
