import content from "@/data/site";

export default function Faq() {
  return (
    <section className="faq" id="faq">
      <h2>Quick answers</h2>
      <div>{content.faq.map(({ q, a }, i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}</div>
    </section>
  );
}
