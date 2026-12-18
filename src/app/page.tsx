import { AGENT_PORTAL, CONTACT, SHOP } from "@/data/site";
import Shop from "@/components/Shop";
import Showroom from "@/components/Showroom";
import Portal from "@/components/Portal";
import Hero from "@/components/Hero";
import Motion from "@/components/Motion";
import Header from "@/components/Header";
import Categories from "@/components/Categories";
import Steps from "@/components/Steps";
import Contact from "@/components/Contact";
import Why from "@/components/Why";
import Who from "@/components/Who";
import Agent from "@/components/Agent";

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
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
