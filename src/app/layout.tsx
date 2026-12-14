import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"], weight: ["600", "700", "800"] });
const body = Instrument_Sans({ variable: "--font-body", subsets: ["latin"] });

const DESCRIPTION = "Ebee sells kitchenware, appliances, furniture, tools and everyday home goods to families in Sri Lanka. Over 900 products, with prices in our online shop.";

// Business facts for search engines.
const BUSINESS = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Ebee",
  legalName: "Kismet Plus (Private) Limited",
  url: "https://ebee.lk/",
  logo: "https://ebee.lk/logo-512.png",
  description: DESCRIPTION,
  areaServed: "LK",
  telephone: ["+94768280335", "+94242228828"],
  email: "ebeekismet@gmail.com",
  address: { "@type": "PostalAddress", streetAddress: "503/7 Horowapoththana Road, Sinnaputhukulam", addressLocality: "Vavuniya", postalCode: "43000", addressCountry: "LK" },
  identifier: "PV 79205",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://ebee.lk"),
  title: "Ebee · Household goods and appliances in Sri Lanka",
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  icons: { icon: "/icon.svg", apple: "/apple-icon.png" },
  openGraph: { type: "website", url: "/", siteName: "Ebee", locale: "en_LK", title: "Ebee · Household retail in Sri Lanka", description: DESCRIPTION, images: ["/share.jpg"] },
};
export const viewport: Viewport = { themeColor: "#E0E3E8" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BUSINESS) }} />
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
