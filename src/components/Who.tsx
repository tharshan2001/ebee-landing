import Image from "next/image";
import { text } from "@/data/site";
import Reveal from "./Reveal";

export default function Who() {
  return (
    <section className="block who" id="about">
      <Reveal className="head">
        <p className="eyebrow">Who we are</p>
        <h2>{text("who_lead")}</h2>
      </Reveal>
      <Image src="/mascot.png" alt="Buzz, the Ebee mascot, waving" width={473} height={720} className="buzz" />
    </section>
  );
}
