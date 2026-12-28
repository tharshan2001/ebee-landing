import content, { MAP, tel } from "@/data/site";

export default function Contact() {
  const { mobile, landline, email, address } = content.contact;
  return (
    <section className="contact" id="contact">
      <div className="ways">
        <h2>Call or visit</h2>
        <a href={tel(mobile)}><small>Mobile</small>{mobile}</a>
        <a href={tel(landline)}><small>Shop</small>{landline}</a>
        <a href={`mailto:${email}`}><small>Email</small>{email}</a>
        <p><small>Address</small>{address}</p>
        <div><a className="btn" href={MAP.directions} target="_blank" rel="noopener">Get directions</a></div>
      </div>
      <iframe src={MAP.embed} title="Map showing the Ebee shop in Vavuniya" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
    </section>
  );
}
