import { text } from "@/data/site";
import AgentForm from "./AgentForm";
import Reveal from "./Reveal";

export default function Agent() {
  return (
    <section className="block split" id="agent">
      <Reveal className="head">
        <p className="eyebrow">Become an agent</p>
        <h2>Take orders for Ebee in your own area.</h2>
        <p className="lead">{text("agents_intro")}</p>
      </Reveal>
      <Reveal><AgentForm /></Reveal>
    </section>
  );
}
