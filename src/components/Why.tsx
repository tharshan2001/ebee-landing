import content from "@/data/site";

export default function Why() {
  return (
    <section className="why" id="why">
      <h2>Trust, on record.</h2>
      <ul>{content.why.map((w) => <li key={w.title}><h3>{w.title}</h3><p>{w.text}</p></li>)}</ul>
    </section>
  );
}
