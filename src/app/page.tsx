import Image from "next/image";
import { AGENT_PORTAL, CONTACT, SHOP } from "@/data/site";
import Shop from "@/components/Shop";
import Showroom from "@/components/Showroom";
import Portal from "@/components/Portal";
import Hero from "@/components/Hero";
import Motion from "@/components/Motion";
import HeaderShop from "@/components/HeaderShop";
import Categories from "@/components/Categories";
import Steps from "@/components/Steps";
import Contact from "@/components/Contact";
import Why from "@/components/Why";
import Who from "@/components/Who";
import Agent from "@/components/Agent";
import Menu from "@/components/Menu";

const LINKS: [string, string][] = [["#sell", "What we sell"], ["#portal", "Agents"], ["#about", "About"]];

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <a className="logo" href="#top"><Image src="/mark.svg" alt="" width={44} height={36} />Ebee</a>
        <nav aria-label="Main">
          {LINKS.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <div className="top-end"><HeaderShop /><Menu links={[...LINKS, [AGENT_PORTAL, "Agent sign in"]]} /></div>
      </header>
      <main id="main">
        <Hero />
        <Categories />
        <Shop />
        <Steps />
        <Who />
        <Why />
        <Portal />
        <Agent />
        <Showroom />
        <Contact />
      </main>
      <footer>
        <b>Ebee</b>
        <nav aria-label="Footer"><a href={SHOP}>Shop online</a><a href={AGENT_PORTAL}>Agent sign in</a><a href="#agent">Become an agent</a><a href="#about">Who we are</a><a href="#contact">{CONTACT.length ? "Contact" : "Questions"}</a></nav>
        <p className="legal">Ebee is operated by Kismet Plus (Private) Limited · Company No. PV 79205 · <a href="/kismet-plus-certificate.pdf" target="_blank" rel="noopener">View certificate</a></p>
      </footer>
      <Motion />
    </>
  );
}
