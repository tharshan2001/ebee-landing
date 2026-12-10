import Image from "next/image";
import { CATALOGUE } from "@/data/site";
import Hero from "@/components/Hero";
import Categories from "@/components/Categories";
import Steps from "@/components/Steps";
import Contact from "@/components/Contact";
import Why from "@/components/Why";
import Who from "@/components/Who";
import Agent from "@/components/Agent";
import Menu from "@/components/Menu";

const LINKS: [string, string][] = [["#sell", "What we sell"], ["#work", "How we work"], ["#about", "About"]];

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <a className="logo" href="#top"><Image src="/mark.svg" alt="" width={44} height={36} />Ebee</a>
        <nav aria-label="Main">
          {LINKS.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <Menu links={LINKS} />
      </header>
      <main id="main">
        <Hero />
        <Categories />
        <Steps />
        <Who />
        <Why />
        <Contact />
        <Agent />
      </main>
      <footer>
        <b>Ebee</b>
        <nav aria-label="Footer"><a href="#about">Who we are</a><a href={CATALOGUE}>Catalogue</a><a href="#agent">Become an agent</a><a href="#contact">Contact</a></nav>
        <p className="legal">Ebee is operated by Kismet Plus (Private) Limited · Company No. PV 79205 · <a href="/kismet-plus-certificate.pdf" target="_blank" rel="noopener">View certificate</a></p>
      </footer>
    </>
  );
}
