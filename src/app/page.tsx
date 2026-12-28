import { SHOP } from "@/data/site";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Products from "@/components/Products";
import Shop from "@/components/Shop";
import Steps from "@/components/Steps";
import Why from "@/components/Why";
import Agent from "@/components/Agent";
import Showroom from "@/components/Showroom";
import Contact from "@/components/Contact";
import Faq from "@/components/Faq";

export default function Home() {
  return (
    <div id="top">
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Hero />
        <Products />
        <Shop />
        <Steps />
        <Why />
        <Agent />
        <Showroom />
        <Contact />
        <Faq />
      </main>
      <footer>
        <div className="row">
          <a className="logo" href="#top">Ebee</a>
          <nav aria-label="Footer"><a href={SHOP}>Shop online</a><a href="#work">How it works</a><a href="#agent">Become an agent</a><a href="#showroom">Showroom</a><a href="#contact">Contact</a></nav>
        </div>
        <p>Ebee is operated by Kismet Plus (Private) Limited · Company No. PV 79205 · <a href="/kismet-plus-certificate.pdf" target="_blank" rel="noopener">View certificate</a></p>
      </footer>
    </div>
  );
}
