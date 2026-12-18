import { WHY } from "@/data/site";
import EbeeShader from "./EbeeShader";

export default function Why() {
  return (
    <section className="block dark why-sec" id="why">
      <div className="why-shader" aria-hidden="true">
        <EbeeShader speed={0.7} maxDpr={1.5} />
      </div>
      <div className="head">
        <p className="eyebrow">Trust, on record</p>
        <h2>Every order is recorded, from our hands to yours.</h2>
      </div>
      <div className="why">
        {WHY.map((w, i) => (
          <div key={i}><h3>{w.title}</h3><p>{w.text}</p></div>
        ))}
      </div>
    </section>
  );
}
