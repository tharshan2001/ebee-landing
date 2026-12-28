import Image from "next/image";
import { text } from "@/data/site";

export default function Who() {
  return (
    <section className="block who" id="about">
      <div className="head">
        <p className="eyebrow">About Ebee</p>
        <h2>{text("who_lead")}</h2>
      </div>
      <Image src="/mascot.png" alt="Buzz, the Ebee mascot, waving" width={473} height={720} className="buzz" />
    </section>
  );
}
