import { AGENT_PORTAL } from "@/data/site";
import Phones from "./Phones";

export default function Portal() {
  return (
    <section className="block duo flip" id="portal">
      <div className="head">
        <p className="eyebrow">For agents</p>
        <h2>For Ebee agents: orders, customers and payouts.</h2>
        <ul className="facts">
          <li><b>Order for your customers</b>Fill a cart and choose who it is for.</li>
          <li><b>Follow every order</b>Get a notification when its status changes.</li>
          <li><b>See what you earn</b>Commission and payouts in one place.</li>
        </ul>
        <div className="actions"><a className="btn" href={AGENT_PORTAL}>Agent sign in</a><a className="btn ghost" href="#agent">Become an agent</a></div>
      </div>
      <Phones shots={[["/app/agent-orders.webp", "An agent's list of customer orders and where each one is"], ["/app/agent-basket.webp", "An agent's cart with a button to choose the customer"]]} />
    </section>
  );
}
