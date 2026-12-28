import { CONTACT, FAQ, MAP, tel, text } from "@/data/site";

// What the row does, and its icon (drawn on a 24px grid).
const WAYS: Record<string, [string, string]> = {
  Phone: ["Call our mobile", "M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2"],
  Landline: ["Call the shop", "M6 4h3l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v3a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2z"],
  Email: ["Email us", "M4 6h16v12H4zM4 7l8 6 8-6"],
};

// Contact details and common questions. Both come from content.json, and whatever is empty there is left out.
export default function Contact() {
  const reachable = CONTACT.length > 0;
  const address = CONTACT.find(([label]) => label === "Address")?.[1];
  return (
    <section className="block contact" id="contact">
      <div className="head">
        <p className="eyebrow">Contact</p>
        <h2>{reachable ? text("contact_intro") : "Ordering and paying."}</h2>
      </div>
      {reachable && (
        <div className="reach">
          <ul className="ways">
            {CONTACT.filter(([label]) => label in WAYS).map(([label, value]) => (
              <li key={label}>
                <a href={label === "Email" ? `mailto:${value}` : `tel:${tel(value)}`}>
                  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d={WAYS[label][1]} /></svg>
                  <span><small>{WAYS[label][0]}</small>{value}</span>
                  <i aria-hidden="true">→</i>
                </a>
              </li>
            ))}
          </ul>
          {MAP && (
            <div className="place">
              <iframe src={MAP.embed} title="Map showing the Ebee shop in Vavuniya" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              <div className="place-foot">
                <p><small>Visit the showroom</small>{address}</p>
                <a className="btn small" href={MAP.directions} target="_blank" rel="noopener">Get directions</a>
              </div>
            </div>
          )}
        </div>
      )}
      <div className="faq">
        {FAQ.map(({ q, a }) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
