import Image from "next/image";
import content, { SHOP } from "@/data/site";
import Points from "./Points";

export default function Shop() {
  return (
    <section className="dark duo" id="shop">
      <div>
        <h2>Order from your phone. No password to remember.</h2>
        <Points items={content.shop} />
        <a className="btn" href={SHOP}>Open buy.ebee.lk</a>
      </div>
      <div className="phones">
        <Image src="/app/shop.webp" alt="The Ebee shop on a phone, showing products and prices" width={600} height={1250} />
        <Image src="/app/product.webp" alt="A hot pot's page with its price and a Buy now button" width={600} height={1250} />
      </div>
    </section>
  );
}
