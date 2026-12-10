import { text } from "@/data/site";
import Reveal from "./Reveal";

// Contact details and common questions. Every value lives in content.json; the ones there now are samples.
export default function Contact() {
  const rows = [
    ["Phone and WhatsApp", text("contact_phone")],
    ["Email", text("contact_email")],
    ["Address", text("contact_address")],
  ];
  return (
    // Samples are kept out of search-result snippets.
    <section className="block contact" id="contact" data-nosnippet={text("contact_sample") ? "" : undefined}>
      <Reveal className="head">
        <p className="eyebrow">Contact</p>
        <h2>{text("contact_intro")}</h2>
        {text("contact_sample") && <p className="sample">{text("contact_sample")}</p>}
        <dl>
          {rows.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      </Reveal>
      <Reveal className="faq">
        {[1, 2, 3, 4, 5].map((n) => (
          <details key={n}>
            <summary>{text(`faq${n}_q`)}</summary>
            <p>{text(`faq${n}_a`)}</p>
          </details>
        ))}
      </Reveal>
    </section>
  );
}
