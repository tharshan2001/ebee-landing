import { SHOP } from "@/data/site";
import Phones from "./Phones";

export default function Shop() {
  return (
    <section className="block duo" id="shop">
      <div className="head">
        <p className="eyebrow">Shop online</p>
        <h2>See the price and order on buy.ebee.lk.</h2>
        <ul className="facts">
          <li><b>Order with your phone number</b>We text you a code. There is no password to remember.</li>
          <li><b>Follow your order</b>See when it is being packed and when it is on the way.</li>
          <li><b>Send it to family</b>Share any product on WhatsApp.</li>
        </ul>
        <p className="lead">Add buy.ebee.lk to your home screen to use it like an app.</p>
        <div className="actions">
          <a className="btn" href={SHOP}>Shop now</a>
          <a className="btn ghost" href="#sell">Browse the range</a>
        </div>
      </div>
      <Phones shots={[["/app/shop.webp", "The Ebee shop on a phone, showing products and prices"], ["/app/product.webp", "A hot pot's page with its price and a Buy now button"]]} />
    </section>
  );
}
