import content from "@/data/site";

export default function Steps() {
  return (
    <section id="work">
      <h2>How it works</h2>
      <p className="lead">The same four steps, whether you order online or through an Ebee agent.</p>
      <ol className="steps">
        {content.steps.map((s, i) => <li key={s.title}><i aria-hidden="true">{i + 1}</i><h3>{s.title}</h3><p>{s.text}</p></li>)}
      </ol>
    </section>
  );
}
