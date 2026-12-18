import { text } from "@/data/site";
import AgentForm from "./AgentForm";

export default function Agent() {
  return (
    <section className="block split" id="agent">
      <div className="head">
        <p className="eyebrow">Become an agent</p>
        <h2>Take orders for Ebee in your own area.</h2>
        <p className="lead">{text("agents_intro")}</p>
        <p className="note">{text("agent_form_note")}</p>
      </div>
      <div><AgentForm /></div>
    </section>
  );
}
