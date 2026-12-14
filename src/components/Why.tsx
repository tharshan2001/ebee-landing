import { WHY } from "@/data/site";

export default function Why() {
  return (
    <section className="block dark" id="why">
      <div className="head">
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
