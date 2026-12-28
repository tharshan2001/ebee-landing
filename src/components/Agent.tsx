import content from "@/data/site";
import AgentForm from "./AgentForm";
import Points from "./Points";

export default function Agent() {
  return (
    <section className="duo" id="agent">
      <div>
        <h2>Take orders for Ebee in your own area.</h2>
        <Points items={content.agents} />
      </div>
      <div className="card"><h3>Become an agent</h3><AgentForm /></div>
    </section>
  );
}
